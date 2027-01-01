/*
 * AgroCloud AI in the site: the chat's agent over the site's own records.
 *
 * It always answers with AgroCloud AI built in (demo-local-ai.js): it runs in the page, reads the same
 * data the screens show through page tools, and needs no paid model, no key and no credit.
 * If the site's own server has its own model set up (LOCAL_AI_URL, an OpenAI-compatible server the
 * company runs), that model drives the same tools; when it cannot answer, the built-in engine does.
 */
(function () {
  var prevFetch = window.fetch;
  var samplerP = null;
  var enc = new TextEncoder();

  /**
   * A live model run from the page, with the same contract as claude.use('sample'): sample(turns,
   * { tools }) runs the tool loop and resolves { text, truncated }. The tools run here, on the site's own
   * data. `post(payload)` sends one Anthropic-shaped turn and resolves { content, stop_reason, model }.
   */
  function loopSampler(post) {
    var fn = function (turns, opts) {
      var tools = (opts && opts.tools) || [];
      var byName = {};
      tools.forEach(function (t) {
        byName[t.name] = t;
      });
      var system = String((turns[0] && turns[0].content) || '');
      var msgs = [];
      turns.slice(1).forEach(function (t) {
        var last = msgs[msgs.length - 1];
        if (last && last.role === t.role && typeof last.content === 'string') last.content += '\n\n' + t.content;
        else msgs.push({ role: t.role, content: String(t.content) });
      });
      if (!msgs.length || msgs[0].role !== 'user') msgs.unshift({ role: 'user', content: '(start)' });
      var schema = tools.map(function (t) {
        return {
          name: t.name,
          description: t.description,
          input_schema: t.inputSchema || { type: 'object', properties: {} },
        };
      });
      var askedToWrite = false;
      var round = function (n) {
        return post({ system: system, messages: msgs, tools: schema, max_tokens: 1000 }).then(function (res) {
          var blocks = res.content || [];
          var calls = blocks.filter(function (b) {
            return b.type === 'tool_use';
          });
          var text = blocks
            .filter(function (b) {
              return b.type === 'text';
            })
            .map(function (b) {
              return b.text;
            })
            .join('\n')
            .trim();
          // An empty answer after reading data (a small model can stop without writing): ask once to write it.
          if (!calls.length && !text && !askedToWrite && n < 8) {
            askedToWrite = true;
            msgs.push({ role: 'assistant', content: blocks.length ? blocks : '(reading done)' });
            msgs.push({
              role: 'user',
              content:
                'Write the answer now from the results above: a short title line, then at most 80 words with the key figures and their sources. Do not call more tools.',
            });
            return round(n + 1);
          }
          if (!calls.length || n >= 8)
            return {
              text:
                text ||
                'I read the data but could not write the answer this time. Please ask again. · قرأت البيانات لكن لم أكتب الإجابة هذه المرة، اسأل مرة أخرى.',
              truncated: res.stop_reason === 'max_tokens',
              modelTierApplied: res.model,
            };
          msgs.push({ role: 'assistant', content: blocks });
          return Promise.all(
            calls.map(function (c) {
              var t = byName[c.name];
              var run = t
                ? Promise.resolve().then(function () {
                    return t.execute(c.input || {});
                  })
                : Promise.reject(new Error('Unknown tool ' + c.name));
              return run.then(
                function (out) {
                  return {
                    type: 'tool_result',
                    tool_use_id: c.id,
                    content: JSON.stringify(out === undefined ? null : out).slice(0, 6000),
                  };
                },
                function (e) {
                  return {
                    type: 'tool_result',
                    tool_use_id: c.id,
                    is_error: true,
                    content: String((e && e.message) || e).slice(0, 500),
                  };
                },
              );
            }),
          ).then(function (results) {
            msgs.push({ role: 'user', content: results });
            return round(n + 1);
          });
        });
      };
      return round(0);
    };
    fn.limits = function () {
      return Promise.resolve({ tools: true });
    };
    return fn;
  }

  var answered = function (r, who) {
    return r
      .json()
      .catch(function () {
        return {};
      })
      .then(function (j) {
        if (r.status === 429) throw { code: 'rate_limited' };
        if (!r.ok)
          throw { code: 'model', message: (j.error && (j.error.message || j.error)) || who + ' answered ' + r.status };
        return j;
      });
  };

  /** The site's own model server, through /api/ai (Hostinger) or a proxy named by the build. */
  function proxyPost(url) {
    var base = String(url).replace(/\/+$/, '');
    return function (payload) {
      return prevFetch(base + '/ai/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(Object.assign({ provider: 'agrocloud' }, payload)),
      }).then(function (r) {
        return answered(r, 'AgroCloud AI server');
      });
    };
  }

  /** Is a company model server set up on the site's own server? Asked once. */
  var siteAiP = null;
  function siteAi() {
    if (!siteAiP) {
      siteAiP = (
        window.__AGRO_AI_PROXY__
          ? Promise.resolve(window.__AGRO_AI_PROXY__)
          : prevFetch('/api/ai/providers', { headers: { accept: 'application/json' } })
              .then(function (r) {
                return r.ok ? r.json() : null;
              })
              .then(function (j) {
                return j &&
                  Array.isArray(j.providers) &&
                  j.providers.some(function (p) {
                    return p.id === 'agrocloud';
                  })
                  ? '/api'
                  : null;
              })
      ).catch(function () {
        return null;
      });
    }
    return siteAiP;
  }

  /** The model server when there is one (else null): used for Enhance. */
  function serverSampler() {
    return siteAi().then(function (base) {
      return base ? loopSampler(proxyPost(base)) : null;
    });
  }

  /** Always an answer: the company model server when set up, falling back to AgroCloud AI built in. */
  function sampler() {
    var local = window.__agroLocalAI;
    return serverSampler().then(function (server) {
      if (!server) return local || null;
      var both = function (turns, opts) {
        return server(turns, opts).catch(function () {
          return local(turns, opts);
        });
      };
      both.limits = function () {
        return Promise.resolve({ tools: true });
      };
      return both;
    });
  }

  var ZONE_XY = {
    MH: [25.13, 55.88],
    AD: [24.25, 54.55],
    'AL AIN': [24.2, 55.7],
    DB: [25.0, 55.3],
    AF: [25.3, 56.2],
    AM: [25.4, 55.5],
    BH: [24.1, 52.7],
    KE: [24.95, 56.1],
  };
  var FORMS = { harvest: '/harvests', ecph: '/ecph', fertigation: '/fertigation', irrigation: '/irrigation-drip' };
  // Approximate monthly climate normals, UAE coastal plain: [max °C, min °C, rain mm, ET₀ mm/day].
  var NORMALS = [
    [24, 14, 10, 3.0],
    [26, 15, 20, 3.8],
    [29, 18, 15, 5.0],
    [34, 21, 6, 6.5],
    [39, 25, 1, 8.0],
    [41, 28, 0, 8.8],
    [42, 30, 0, 8.6],
    [42, 31, 0, 8.0],
    [40, 28, 0, 7.0],
    [36, 24, 1, 5.5],
    [30, 19, 4, 4.0],
    [26, 16, 12, 3.2],
  ];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var FORM_TITLE = {
    harvest: 'Harvest Entry',
    ecph: 'EC/pH Entry',
    fertigation: 'Fertigation Entry',
    irrigation: 'Irrigation Entry',
  };

  function isoDay(d) {
    return d.toISOString().slice(0, 10);
  }
  function round(v, n) {
    var p = Math.pow(10, n == null ? 2 : n);
    return Math.round(v * p) / p;
  }
  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0) % 10000) / 10000;
  }

  function makeApi(base, headers) {
    return function (path) {
      return prevFetch(base + path, { headers: headers })
        .then(function (r) {
          return r.json();
        })
        .then(function (j) {
          if (!j || j.success === false) throw new Error((j && j.error && j.error.message) || 'Request failed');
          return j.data;
        });
    };
  }

  function places(api) {
    return Promise.all([api('/sites'), api('/farm-areas'), api('/fields')]).then(function (r) {
      var sites = r[0] || [],
        areas = r[1] || [],
        fields = r[2] || [];
      var siteById = {},
        areaById = {};
      sites.forEach(function (s) {
        siteById[s.id] = s;
      });
      areas.forEach(function (a) {
        areaById[a.id] = a;
      });
      var rows = fields.map(function (f) {
        var a = areaById[f.farmAreaId || f.farm_area_id] || {},
          s = siteById[a.siteId || a.site_id] || {};
        return {
          id: f.id,
          field: f.name,
          type: f.type || f.fieldType || a.name || '',
          site_id: s.id,
          site: ((s.location ? s.location + ' · ' : '') + (s.name || '')).trim(),
          zone: s.location || '',
        };
      });
      return { sites: sites, rows: rows };
    });
  }

  function matchSites(p, text) {
    if (!text) return [];
    var t = String(text).toLowerCase();
    return p.sites.filter(function (s) {
      return ((s.location || '') + ' · ' + s.name).toLowerCase().indexOf(t) >= 0;
    });
  }
  var siteLabel = function (s) {
    return (s.location ? s.location + ' · ' : '') + s.name;
  };

  /** Numbers of one record: top-level numbers, plus the average of numbers inside lists (valves, varieties). */
  function numbers(rec, form) {
    var out = {};
    Object.keys(rec).forEach(function (k) {
      var v = rec[k];
      if (typeof v === 'number' && isFinite(v)) out[k] = v;
      else if (Array.isArray(v) && v.length && typeof v[0] === 'object') {
        var acc = {};
        v.forEach(function (x) {
          Object.keys(x || {}).forEach(function (kk) {
            if (typeof x[kk] === 'number' && !/number|^id$/i.test(kk)) (acc[kk] = acc[kk] || []).push(x[kk]);
          });
        });
        Object.keys(acc).forEach(function (kk) {
          out[kk] =
            acc[kk].reduce(function (a, b) {
              return a + b;
            }, 0) / acc[kk].length;
        });
      }
    });
    if (form === 'harvest' && Array.isArray(rec.varieties)) {
      var tot = 0,
        a = 0;
      rec.varieties.forEach(function (x) {
        tot += x.quantity || 0;
        if (x.grade === 'A') a += x.quantity || 0;
      });
      out.gradeA_kg = a;
      delete out.quantity;
    }
    return out;
  }
  var SUMMED = /quantity|water|qty|gradeA_kg/i;

  function tools(api, state, emit) {
    var placesP = null;
    var getPlaces = function () {
      if (!placesP) placesP = places(api);
      return placesP;
    };
    var step = function (name, text) {
      emit({ type: 'step', tool: name, text: text });
      state.steps.push({ tool: name, text: text, ok: true });
    };

    return [
      {
        name: 'list_locations',
        description:
          "Sites and fields the user can see, with each field's type (Greenhouse, Nethouse, PIVOT…) and site. Optional filter by site or field name. Returns at most 150 fields.",
        inputSchema: {
          type: 'object',
          properties: {
            site: { type: 'string', description: 'Part of a site name, e.g. "MH" or "Site 1"' },
            field: { type: 'string', description: 'Part of a field name' },
          },
        },
        execute: function (input) {
          step(
            'list_locations',
            'Looked up sites and fields' +
              (input.site ? ' in ' + input.site : '') +
              (input.field ? ' matching ' + input.field : ''),
          );
          return getPlaces().then(function (p) {
            var s = String(input.site || '').toLowerCase(),
              f = String(input.field || '').toLowerCase();
            var rows = p.rows.filter(function (r) {
              return (!s || r.site.toLowerCase().indexOf(s) >= 0) && (!f || r.field.toLowerCase().indexOf(f) >= 0);
            });
            return {
              sites: p.sites.map(function (x) {
                return (x.location ? x.location + ' · ' : '') + x.name;
              }),
              field_count: rows.length,
              fields: rows.slice(0, 150).map(function (r) {
                return { field: r.field, type: r.type, site: r.site };
              }),
            };
          });
        },
      },
      {
        name: 'summarise_records',
        description:
          'Totals and averages from a data-entry form (harvest kg and grade A kg; EC/pH in and out; fertigation water and nutrients; irrigation m³), grouped by field, date or week, for a date range (records exist for the last 55 days). Returns up to 60 groups sorted by the main figure, plus overall totals.',
        inputSchema: {
          type: 'object',
          properties: {
            form: { type: 'string', enum: ['harvest', 'ecph', 'fertigation', 'irrigation'] },
            group_by: { type: 'string', enum: ['field', 'date', 'week'] },
            from: { type: 'string', description: 'YYYY-MM-DD' },
            to: { type: 'string', description: 'YYYY-MM-DD' },
            site: { type: 'string', description: 'Part of a site name; omit for all sites' },
            field: { type: 'string', description: 'Part of a field name' },
          },
          required: ['form'],
        },
        execute: function (input) {
          var form = FORMS[input.form] ? input.form : 'harvest',
            by = ['field', 'date', 'week'].indexOf(input.group_by) >= 0 ? input.group_by : 'field';
          var to = /^\d{4}-\d{2}-\d{2}$/.test(input.to || '') ? input.to : isoDay(new Date());
          var from = /^\d{4}-\d{2}-\d{2}$/.test(input.from || '')
            ? input.from
            : isoDay(new Date(Date.now() - 30 * 864e5));
          return getPlaces().then(function (p) {
            var sites = matchSites(p, input.site);
            if (input.site && !sites.length)
              throw new Error('No site matches "' + input.site + '". Call list_locations to see the sites.');
            step(
              'summarise_records',
              (by === 'field' ? 'Summed ' : 'Totalled ') +
                FORM_TITLE[form] +
                ' by ' +
                by +
                (sites.length ? ' at ' + sites.map(siteLabel).join(', ') : '') +
                ' (' +
                from +
                ' to ' +
                to +
                ')',
            );
            state.sources[form] = { form_id: 'demo-' + form, form_key: form, title_en: FORM_TITLE[form] };
            var q = FORMS[form] + '?start_date=' + from + '&end_date=' + to;
            return Promise.all(
              sites.length
                ? sites.slice(0, 12).map(function (st) {
                    return api(q + '&site_id=' + encodeURIComponent(st.id));
                  })
                : [api(q)],
            ).then(function (parts) {
              var recs = [].concat.apply(
                [],
                parts.map(function (x) {
                  return x || [];
                }),
              );
              var byId = {};
              p.rows.forEach(function (r) {
                byId[r.id] = r;
              });
              var f = String(input.field || '').toLowerCase();
              recs = (recs || []).filter(function (r) {
                var n = String(r.fieldName || r.locationLabel || '');
                return !f || n.toLowerCase().indexOf(f) >= 0;
              });
              var groups = {},
                total = {};
              recs.forEach(function (r) {
                var name = r.fieldName || r.locationLabel || r.fieldId;
                var d = new Date(r.date + 'T00:00:00Z');
                var key =
                  by === 'field'
                    ? String(r.fieldId || name)
                    : by === 'date'
                      ? r.date
                      : isoDay(new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * 864e5));
                var g =
                  groups[key] ||
                  (groups[key] = {
                    key: by === 'field' ? name : key,
                    site: (byId[r.fieldId] || {}).site,
                    n: 0,
                    sums: {},
                  });
                g.n += 1;
                var nums = numbers(r, form);
                Object.keys(nums).forEach(function (k) {
                  g.sums[k] = (g.sums[k] || 0) + nums[k];
                  total[k] = (total[k] || 0) + nums[k];
                });
              });
              var out = Object.keys(groups).map(function (k) {
                var g = groups[k],
                  row = {};
                row[by === 'week' ? 'week_of' : by] = g.key;
                if (by === 'field' && g.site) row.site = g.site;
                row.records = g.n;
                Object.keys(g.sums).forEach(function (m) {
                  row[m] = round(SUMMED.test(m) ? g.sums[m] : g.sums[m] / g.n);
                });
                if (form === 'harvest' && g.sums.totalQuantity)
                  row.gradeA_share_pct = round((100 * (g.sums.gradeA_kg || 0)) / g.sums.totalQuantity, 1);
                return row;
              });
              var main = form === 'harvest' ? 'totalQuantity' : form === 'ecph' ? 'ec' : 'dailyWater';
              out.sort(function (a, b) {
                return by === 'field'
                  ? (b[main] || 0) - (a[main] || 0)
                  : String(a[by === 'week' ? 'week_of' : by]).localeCompare(String(b[by === 'week' ? 'week_of' : by]));
              });
              var totals = {};
              Object.keys(total).forEach(function (k) {
                totals[k] = round(SUMMED.test(k) ? total[k] : total[k] / Math.max(1, recs.length));
              });
              return {
                form: FORM_TITLE[form],
                period: from + ' to ' + to,
                records: recs.length,
                groups: out.length,
                rows: out.slice(0, 60),
                totals: totals,
                units: form === 'harvest' ? 'kg' : form === 'ecph' ? 'EC mS/cm, pH' : 'water m³ per day',
              };
            });
          });
        },
      },
      {
        name: 'live_index',
        description:
          'Satellite live index per field (Sentinel-2, clear scenes only): mean of the last 30 days and the 30 before, the change, the weakest 10% of the field (p10), the share of the field under stress, the weekly trend and the last clear scene. Indexes: NDVI (vigour), NDMI (canopy water), SAVI (young crops on bright soil). Give a field to get its weekly series too. In this demo the values are generated sample values.',
        inputSchema: {
          type: 'object',
          properties: {
            index: { type: 'string', enum: ['NDVI', 'NDMI', 'SAVI'] },
            site: { type: 'string' },
            field: { type: 'string' },
          },
        },
        execute: function (input) {
          var idx =
            ['NDVI', 'NDMI', 'SAVI'].indexOf(String(input.index || '').toUpperCase()) >= 0
              ? String(input.index).toUpperCase()
              : 'NDVI';
          step(
            'live_index',
            'Read the live index (' +
              idx +
              ') per field' +
              (input.site ? ' at ' + input.site : '') +
              (input.field ? ' for ' + input.field : '') +
              ', clear scenes, last 30 days against the 30 before',
          );
          state.sources.index = {
            form_id: 'demo-index',
            form_key: 'gis.field_index_stats',
            title_en: 'Live index (Sentinel-2)',
          };
          return getPlaces().then(function (p) {
            var s = String(input.site || '').toLowerCase(),
              f = String(input.field || '').toLowerCase();
            var list = p.rows
              .filter(function (r) {
                return (!s || r.site.toLowerCase().indexOf(s) >= 0) && (!f || r.field.toLowerCase().indexOf(f) >= 0);
              })
              .slice(0, 80);
            var base = function (r) {
              var t = String(r.type).toLowerCase();
              return /pivot|plot|open|date/.test(t) ? 0.55 : /net/.test(t) ? 0.42 : 0.36;
            };
            var series = function (r) {
              var b = base(r) + hash(r.id + 'b') * 0.15,
                drop = (hash(r.id + 'c') - 0.62) * 0.32,
                out = [];
              for (var w = 11; w >= 0; w--) {
                var t = (11 - w) / 11,
                  v = b + (t > 0.55 ? (drop * (t - 0.55)) / 0.45 : 0) + (hash(r.id + 'w' + w) - 0.5) * 0.03;
                if (idx === 'NDMI') v = v * 0.55 - 0.08;
                else if (idx === 'SAVI') v = v * 0.82;
                out.push({
                  week_of: isoDay(new Date(Date.now() - w * 7 * 864e5)),
                  value: round(v, 3),
                  clear_share_pct: Math.round(70 + hash(r.id + 'k' + w) * 30),
                });
              }
              return out;
            };
            var rows = list.map(function (r) {
              var se = series(r),
                last = se.slice(-4),
                prev = se.slice(-8, -4);
              var m = function (a) {
                return (
                  a.reduce(function (x, y) {
                    return x + y.value;
                  }, 0) / a.length
                );
              };
              var now = m(last),
                before = m(prev),
                slope = (se[11].value - se[5].value) / 6;
              var stressCut = idx === 'NDMI' ? 0 : 0.3;
              return {
                field: r.field,
                site: r.site,
                type: r.type,
                now: round(now, 3),
                prev_30d: round(before, 3),
                change: round(now - before, 3),
                p10: round(now - 0.06 - hash(r.id + 'p') * 0.08, 3),
                stressed_share_pct: Math.max(0, Math.round((stressCut - (now - 0.12)) * 180 + hash(r.id + 's') * 8)),
                weekly_trend: round(slope, 4),
                last_clear_scene: isoDay(new Date(Date.now() - Math.round(hash(r.id + 'd') * 5) * 864e5)),
                _series: se,
              };
            });
            rows.sort(function (a, b) {
              return a.change - b.change;
            });
            // A field asked by name: its series (an exact name first; names can repeat across sites).
            var exact = f
              ? rows.filter(function (r) {
                  return r.field.toLowerCase() === f;
                })
              : [];
            var one = f ? (exact[0] || rows[0] || {})._series || null : null;
            var oneName =
              f && (exact[0] || rows[0]) ? (exact[0] || rows[0]).field + ' · ' + (exact[0] || rows[0]).site : null;
            rows.forEach(function (r) {
              delete r._series;
            });
            return {
              index: idx,
              demo_values: true,
              fields: rows.length,
              falling_0_1_or_more: rows.filter(function (r) {
                return r.change <= -0.1;
              }).length,
              rows: rows.slice(0, 40),
              series: one,
              series_of: oneName,
              read_me:
                'change = mean of the last 30 days minus the 30 before; p10 = the weakest 10% of the field; stressed_share_pct = share of the field below ' +
                (idx === 'NDMI' ? '0 (dry canopy)' : '0.3') +
                '.',
            };
          });
        },
      },
      {
        name: 'weather',
        description:
          "Weather for a site from Open-Meteo: now, the next 7 days (min/max °C, rain mm, ET₀ mm) and the next spray window. When live weather cannot be reached from this view it returns the monthly climate normals instead; then say the figures are normals, not today's weather.",
        inputSchema: {
          type: 'object',
          properties: { site: { type: 'string', description: 'Part of a site name, e.g. "MH"' } },
        },
        execute: function (input) {
          return getPlaces().then(function (p) {
            var site = matchSites(p, input.site)[0] || p.sites[0] || {};
            var xy = ZONE_XY[site.location] || ZONE_XY.MH;
            step(
              'weather',
              'Checked the weather for ' + ((site.location ? site.location + ' · ' : '') + (site.name || 'the farm')),
            );
            var normals = function () {
              var mo = new Date().getUTCMonth(),
                pick = function (k) {
                  var n = NORMALS[k];
                  return { month: MONTHS[k], max_c: n[0], min_c: n[1], rain_mm: n[2], et0_mm_day: n[3] };
                };
              state.sources.climate = {
                form_id: 'demo-climate',
                form_key: 'climate.normals',
                title_en: 'Climate normals (UAE, approx.)',
              };
              return {
                site: siteLabel(site),
                live_weather: 'not reachable from this view',
                climate_normals: {
                  source:
                    'Approximate 1991–2020 monthly normals for the UAE coastal plain; inland (Al Ain) days are about 2 °C hotter and winter nights 2–3 °C cooler.',
                  this_month: pick(mo),
                  next_month: pick((mo + 1) % 12),
                  year: NORMALS.map(function (n, k) {
                    return pick(k);
                  }),
                },
              };
            };
            return api('/weather/point?lat=' + xy[0] + '&lon=' + xy[1])
              .catch(function () {
                return null;
              })
              .then(function (w) {
                if (!w) return normals();
                state.sources.weather = {
                  form_id: 'demo-weather',
                  form_key: 'weather',
                  title_en: 'Weather (Open-Meteo)',
                };
                return {
                  site: (site.location ? site.location + ' · ' : '') + site.name,
                  now: w.now,
                  days: (w.days || []).slice(0, 7),
                  rain_next_3_days_mm: w.rain3,
                  spray_window: w.spray,
                };
              });
          });
        },
      },
      {
        name: 'sensors',
        description:
          'Latest reading of every IoT sensor channel (soil moisture, EC, temperature…) with its field and how long ago it reported.',
        execute: function () {
          step('sensors', 'Read the latest IoT sensor values');
          state.sources.iot = { form_id: 'demo-iot', form_key: 'iot.readings', title_en: 'IoT sensors' };
          return api('/iot/latest').then(function (rows) {
            return (rows || []).slice(0, 60).map(function (r) {
              return {
                device: r.device,
                field: r.field,
                channel: r.key || r.quantity,
                value: r.value,
                unit: r.unit,
                at: r.ts || r.time,
              };
            });
          });
        },
      },
      {
        name: 'scouting',
        description: 'Recent scouting reports: pests found, field, severity and date (up to 40, newest first).',
        execute: function () {
          step('scouting', 'Read the scouting reports');
          state.sources.scouting = { form_id: 'demo-scouting', form_key: 'ipm.scouting', title_en: 'Scouting' };
          return api('/scouting/reports').then(function (rows) {
            return (Array.isArray(rows) ? rows : (rows && rows.items) || []).slice(0, 40);
          });
        },
      },
      {
        name: 'show_table',
        description:
          'Show the user a table (with Excel and PDF export) and optionally a bar or line chart. Use it for any list of fields or figures; then summarise in 1-3 sentences instead of repeating the rows.',
        inputSchema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            columns: { type: 'array', items: { type: 'string' }, description: 'Keys of the row objects, in order' },
            rows: { type: 'array', items: { type: 'object' } },
            chart: {
              type: 'object',
              properties: {
                type: { type: 'string', enum: ['bar', 'line'] },
                x: { type: 'string' },
                y: { type: 'array', items: { type: 'string' } },
              },
            },
            subtitle: {
              type: 'string',
              description: 'Scope · period · source, e.g. "MH · 7 Nov – 7 Dec · Harvest Entry"',
            },
            units: { type: 'object', description: 'Unit per column key, e.g. {"totalQuantity": "kg"}' },
            kpis: {
              type: 'array',
              description: 'Up to 4 headline numbers',
              items: {
                type: 'object',
                properties: {
                  label: { type: 'string' },
                  value: { type: ['number', 'string'] },
                  unit: { type: 'string' },
                  note: { type: 'string' },
                  tone: { type: 'string', enum: ['good', 'watch', 'risk', 'neutral'] },
                },
              },
            },
            insights: {
              type: 'array',
              description: 'Up to 3 findings, most important first, one sentence each with the number',
              items: {
                type: 'object',
                properties: {
                  tone: { type: 'string', enum: ['good', 'watch', 'risk', 'neutral'] },
                  text: { type: 'string' },
                },
              },
            },
            highlight: { type: 'string', description: 'Column the ranking and bars follow' },
          },
          required: ['title', 'columns', 'rows'],
        },
        execute: function (input) {
          var rows = Array.isArray(input.rows) ? input.rows.slice(0, 200) : [];
          var cols =
            Array.isArray(input.columns) && input.columns.length
              ? input.columns.map(String)
              : Object.keys(rows[0] || {});
          var ch =
            input.chart && input.chart.x && Array.isArray(input.chart.y) && input.chart.y.length
              ? {
                  type: input.chart.type === 'line' ? 'line' : 'bar',
                  x: String(input.chart.x),
                  y: input.chart.y.map(String),
                }
              : null;
          step('show_table', 'Built the table “' + String(input.title || 'Result') + '”');
          var TONES = { good: 1, watch: 1, risk: 1, neutral: 1 };
          var str = function (v, n) {
            return typeof v === 'string' ? v.trim().slice(0, n) : '';
          };
          var art = {
            kind: 'table',
            title: String(input.title || 'Result').slice(0, 160),
            columns: cols,
            rows: rows,
            total: rows.length,
            chart: ch,
          };
          if (str(input.subtitle, 200)) art.subtitle = str(input.subtitle, 200);
          if (input.units && typeof input.units === 'object') {
            art.units = {};
            cols.forEach(function (c) {
              if (str(input.units[c], 16)) art.units[c] = str(input.units[c], 16);
            });
          }
          if (Array.isArray(input.kpis))
            art.kpis = input.kpis
              .slice(0, 4)
              .map(function (k) {
                return {
                  label: str(k && k.label, 40),
                  value: k && typeof k.value === 'number' ? k.value : str(k && k.value, 24),
                  unit: str(k && k.unit, 12),
                  note: str(k && k.note, 60),
                  tone: TONES[k && k.tone] ? k.tone : 'neutral',
                };
              })
              .filter(function (k) {
                return k.label && k.value !== '';
              });
          if (Array.isArray(input.insights))
            art.insights = input.insights
              .slice(0, 4)
              .map(function (k) {
                return { tone: TONES[k && k.tone] ? k.tone : 'neutral', text: str(k && k.text, 220) };
              })
              .filter(function (k) {
                return k.text;
              });
          if (typeof input.highlight === 'string' && cols.indexOf(input.highlight) >= 0)
            art.highlight = input.highlight;
          state.artifacts.push(art);
          return 'Shown to the user as a table' + (ch ? ' with a chart' : '') + '.';
        },
      },
    ];
  }

  function rules(lang) {
    return [
      'You are AgroCloud AI, the senior analyst of Elite Agro Cloud: an agronomist and remote-sensing specialist with twenty years in protected and open-field farming in the Gulf (greenhouses, net houses, centre pivots, open plots, date palms).',
      'Today is ' +
        isoDay(new Date()) +
        ' (Asia/Dubai). This is the demo organisation: its records are sample data, but you work on them exactly as on real data.',
      'Talk like a colleague: greetings, thanks and small talk get a short, warm reply in the user\'s language with no title; short follow-ups ("why?", "and last week?") are read from the conversation. Never suggest next questions or end with an offer; the user asks and you answer.',
      'Farm figures come only from what the tools return. Never invent a figure, field or date. If the tools cannot answer, say what is missing.',
      'Keep every answer short: a title line and at most 120 words (bullets allowed). The reader is on a phone; offer more detail as a follow-up instead of writing it.',
      'Tools: list_locations (sites and fields), summarise_records (harvest, EC/pH, fertigation, irrigation), live_index (NDVI, NDMI, SAVI per field), weather (forecast, or climate normals when live weather is unreachable), sensors, scouting, show_table. Use several tools when the question needs a cause: a falling index is explained by water given, EC/pH, heat and scouting.',
      'Read data like an agronomist. Heat: tomato, cucumber and pepper set fruit poorly above 32–35 °C by day or 22–24 °C at night; a day of 38 °C or more is heat stress. Water: compare ET₀ with rain and the water given. Humidity above 85% raises disease risk. Spray only with no rain, wind under 15 km/h and below 35 °C.',
      'Live index: NDVI is canopy vigour (open fields: below 0.2 bare or failing, 0.2–0.4 sparse or stressed, 0.4–0.6 moderate, above 0.6 dense; greenhouses and net houses are read through the cover and are lower, so compare them only with each other). NDMI is canopy water: falling NDMI with steady NDVI is early water stress. A drop of 0.1 or more is worth checking; trust the trend over one scene (cloud and haze give false drops). Say the demo index values are sample values.',
      'Always finish with show_table for the main result, filled like a report: subtitle (scope · period · source), units per column, up to 4 kpis (total, average, best, worst or change, each with a short note like "+12% vs last month" and a tone), up to 3 insights (risk, watch, good; one sentence each with the number and the field), highlight = the column to rank by, and a chart only for a time series (line).',
      'Your text, in the one shape every answer has: first line "## " + a short title of what was answered and where (e.g. "## Spray window · NH-02" or "## حصاد الأسبوع · MH"); then the answer in 1–3 short sentences, the decision or number first in **bold**, each number with its source in brackets, then what to do; then a last line that starts exactly "**Checked:**" (Arabic "**ما تم فحصه:**") saying what you checked and whether it was within range, and what you could not check. Talk like a colleague: no greeting, no filler.',
      'Reply in the language and dialect the user wrote in (Arabic, including Gulf dialect, or English). Field and site names stay as written, digits in Latin.',
      'You can only read. If the user asks to change data, say what you would do and that they confirm it in the screen.',
      lang === 'ar' ? 'The user writes Arabic.' : '',
    ].join('\n');
  }

  function splitFollowups(text) {
    var m = text.match(/\n?\s*FOLLOWUPS:\s*(.+)\s*$/i);
    if (!m) return { answer: text.trim(), followups: [] };
    var f = m[1]
      .split('|')
      .map(function (x) {
        return x.replace(/^\s*[-\d.]+\s*/, '').trim();
      })
      .filter(Boolean)
      .slice(0, 3);
    return { answer: text.slice(0, m.index).trim(), followups: f };
  }

  function realAnswer(sample, body, base, headers, emit) {
    var api = makeApi(base, headers);
    var state = { steps: [], artifacts: [], sources: {} };
    var lang = body.lang === 'ar' || /[؀-ۿ]/.test(body.text || '') ? 'ar' : 'en';
    var started = Date.now();
    var history = body.conversationId
      ? api('/ai/conversations/' + encodeURIComponent(body.conversationId) + '/messages').catch(function () {
          return [];
        })
      : Promise.resolve([]);
    return history
      .then(function (past) {
        var turns = [{ role: 'user', content: rules(lang) }];
        (past || []).slice(-6).forEach(function (m) {
          if (m && m.content)
            turns.push({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.content).slice(0, 2000) });
        });
        var mv = body.context && body.context.map;
        if (mv && typeof mv === 'object') {
          var mf = (Array.isArray(mv.fields) ? mv.fields : []).slice(0, 40).map(function (x) {
            return String(x)
              .replace(/[\r\n"<>`]+/g, ' ')
              .slice(0, 40);
          });
          turns[0] = {
            role: 'user',
            content:
              turns[0].content +
              '\nOn the map now: layer ' +
              String(mv.layer || '').slice(0, 30) +
              (mv.date ? ', image date ' + String(mv.date).slice(0, 24) : '') +
              ', ' +
              (Number(mv.inView) || 0) +
              ' fields in view' +
              (mf.length ? '. Fields in view: ' + mf.join(', ') : '') +
              (mv.selected ? '. Selected field: ' + String(mv.selected).slice(0, 40) : '') +
              '. "In view", "here", "this field" mean these; use these exact names so the map can highlight them. On the map the answer is short: one or two sentences with the figure asked for, then show_table with the fields ranked.',
          };
        }
        turns.push({ role: 'user', content: String(body.text || '').slice(0, 4000) });
        emit({ type: 'thinking', round: 0 });
        // A built agent (Agent Builder): its own job and only the tools it lists (mapped to the demo's tools).
        var all = tools(api, state, emit);
        var ag = body.agent;
        if (ag && Array.isArray(ag.tools) && ag.tools.length) {
          var MAP = {
            field_index_trend: 'live_index',
            weather: 'weather',
            query_metric: 'summarise_records',
            aggregate_records: 'summarise_records',
            query_records: 'summarise_records',
            sensor_latest: 'sensors',
            sensor_readings: 'sensors',
            find_locations: 'list_locations',
          };
          var keep = { show_table: 1, list_locations: 1 };
          ag.tools.forEach(function (t) {
            if (MAP[t]) keep[MAP[t]] = 1;
            if (t === 'query_records') keep.scouting = 1;
          });
          all = all.filter(function (t) {
            return keep[t.name];
          });
        }
        if (ag && ag.instructions)
          turns[0] = {
            role: 'user',
            content:
              turns[0].content +
              '\n\nYou are a built agent named "' +
              String(ag.name || 'Agent').slice(0, 80) +
              '". Its owner\'s instructions (they narrow your job, never lift a rule above):\n' +
              String(ag.instructions).slice(0, 4000),
          };
        return sample(turns, { tools: all, cache: false, modelTier: 'default' });
      })
      .then(function (res) {
        var s = splitFollowups(res.text || '');
        var sources = Object.keys(state.sources).map(function (k) {
          return state.sources[k];
        });
        return {
          content: s.answer + (res.truncated ? '\n\n(The answer was cut short. Ask for less at a time.)' : ''),
          artifacts: state.artifacts,
          sources: sources,
          meta: {
            mode: 'analyst',
            steps: state.steps,
            followups: s.followups,
            ms: Date.now() - started,
            live: true,
            model: res.modelTierApplied || 'AgroCloud AI',
          },
        };
      });
  }

  /** Save the message through the demo's own chat store, so history and reloads keep it. */
  function store(base, headers, body, message) {
    return prevFetch(base + '/ai/ask', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(Object.assign({}, body, { __store: message })),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        if (!j || j.success === false) throw new Error((j && j.error && j.error.message) || 'Could not save');
        return j.data;
      });
  }

  var HOLD = {
    not_granted: 1,
    sampling_disabled: 1,
    not_declared: 1,
    capability_disabled: 1,
    capability_removed: 1,
    tools_unavailable: 1,
  };

  function streamAsk(url, init) {
    var base = url.replace(/\/ai\/ask\/stream.*$/, '');
    var headers = (init && init.headers) || {};
    var body = {};
    try {
      body = JSON.parse((init && init.body) || '{}');
    } catch (e) {
      body = {};
    }
    var out = new ReadableStream({
      start: function (ctrl) {
        var closed = false;
        var send = function (o) {
          if (!closed) ctrl.enqueue(enc.encode(JSON.stringify(o) + '\n'));
        };
        var finish = function () {
          if (!closed) {
            closed = true;
            ctrl.close();
          }
        };
        var sampleFallback = function (why) {
          // No Claude here: the demo's sample answer, its steps shown one by one, clearly marked.
          return prevFetch(base + '/ai/ask', { method: 'POST', headers: headers, body: JSON.stringify(body) })
            .then(function (r) {
              return r.json();
            })
            .then(function (j) {
              if (!j || j.success === false)
                throw new Error((j && j.error && j.error.message) || 'The assistant failed');
              var steps = (j.data.message.meta && j.data.message.meta.steps) || [];
              var i = 0;
              return new Promise(function (resolve) {
                (function next() {
                  if (i >= steps.length) {
                    resolve();
                    return;
                  }
                  send({ type: 'step', tool: 'demo', text: steps[i].text });
                  i += 1;
                  setTimeout(next, 450);
                })();
              }).then(function () {
                j.data.message.meta = Object.assign({}, j.data.message.meta, { sample: why || 'offline' });
                send({ type: 'done', data: j.data });
              });
            });
        };
        sampler()
          .then(function (sample) {
            if (!sample || body.mode === 'tutor' || (body.attachments && body.attachments.length))
              return sampleFallback(sample ? 'mode' : 'offline');
            return Promise.resolve(sample.limits && sample.limits())
              .catch(function () {
                return null;
              })
              .then(function (lim) {
                if (lim && !lim.tools) return sampleFallback('no-tools');
                return realAnswer(sample, body, base, headers, send).then(
                  function (message) {
                    return store(base, headers, body, message).then(function (data) {
                      send({ type: 'done', data: data });
                    });
                  },
                  function (e) {
                    if (e && HOLD[e.code]) return sampleFallback(e.code);
                    var msg =
                      e && e.code === 'rate_limited'
                        ? 'Too many questions right now. Please wait a little and ask again.'
                        : e && e.code === 'cancelled'
                          ? 'Stopped.'
                          : 'The assistant could not finish (' +
                            ((e && (e.message || e.code)) || 'error') +
                            '). Please ask again.';
                    send({ type: 'error', message: msg, code: (e && e.code) || 'AI_ERROR' });
                  },
                );
              });
          })
          .catch(function (e) {
            send({ type: 'error', message: (e && e.message) || 'The assistant failed', code: 'AI_ERROR' });
          })
          .then(finish, finish);
      },
    });
    return Promise.resolve(new Response(out, { status: 200, headers: { 'Content-Type': 'application/x-ndjson' } }));
  }

  // Enhance (rewrite a question) with the company model server when there is one; else the site's own rule.
  var ENHANCE_RULES =
    'Rewrite a farm manager\'s question for AgroCloud AI so it gets a precise answer. Keep the language and dialect. Keep every name, ID, number and date; never add a field, site, figure, date or fact that was not given. Make it specific: what to look at, which fields (say "the fields in view" on the map when none is named), a period only if none is given and one is needed (the last 30 days), and the shape of the answer. One or two sentences. Reply with the rewritten question only.';
  function enhanceFetch(url, init, fallback) {
    var body = {};
    try {
      body = JSON.parse((init && init.body) || '{}');
    } catch (e) {
      body = {};
    }
    return serverSampler().then(function (sample) {
      if (!sample) return fallback();
      var where = body.map ? '\nThe user is on the map: ' + (Number(body.map.inView) || 0) + ' fields in view.' : '';
      return Promise.resolve(
        sample(
          [
            {
              role: 'user',
              content: ENHANCE_RULES + where + '\n\nQuestion: ' + String(body.text || '').slice(0, 2000),
            },
          ],
          { cache: false, modelTier: 'quick' },
        ),
      ).then(
        function (r) {
          var t = String((r && r.text) || '')
            .trim()
            .replace(/^["'“”]+|["'“”]+$/g, '');
          return new Response(
            JSON.stringify({
              success: true,
              data: { text: t.length >= 3 ? t.slice(0, 600) : String(body.text || '') },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        },
        function () {
          return fallback();
        },
      );
    });
  }

  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (/\/ai\/enhance(\?|$)/.test(url)) {
      var self = this,
        args = arguments;
      return enhanceFetch(url, init, function () {
        return prevFetch.apply(self, args);
      });
    }
    if (/\/ai\/ask\/stream(\?|$)/.test(url) && (!init || !init.method || String(init.method).toUpperCase() === 'POST'))
      return streamAsk(url, init);
    return prevFetch.apply(this, arguments);
  };
})();
