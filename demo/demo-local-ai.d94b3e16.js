/*
 * AgroCloud AI, built in: the chat's own engine. It runs in the page, needs no paid model and no key.
 *
 * Same contract as a model sampler: run(turns, { tools }) -> Promise<{ text }>. It reads the question,
 * picks what to look at (records, live index, weather, sensors, scouting, places), calls the page's own
 * tools (the same ones the screens use), shows the result as a table, and writes a short answer from
 * those results only: every number comes from a tool, nothing is made up.
 */
(function () {
  var AR = /[\u0600-\u06FF]/;
  var norm = function (s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[\s_\-·.]+/g, '');
  };
  var r2 = function (v, n) {
    if (typeof v !== 'number' || !isFinite(v)) return v;
    var p = Math.pow(10, n == null ? 2 : n);
    return Math.round(v * p) / p;
  };
  var sgn = function (v) {
    return (v > 0 ? '+' : '') + r2(v, 3);
  };
  var iso = function (d) {
    return d.toISOString().slice(0, 10);
  };

  // Talk (owner, 26 Dec 2026): greetings, thanks and small talk get a reply like a person's, not a card.
  var TALK = [
    [
      'hello',
      /^(hi+|hello|hey|hiya|yo|good (morning|afternoon|evening|day)|morning|salam|السلام عليكم|السلام|سلام|مرحبا|مرحباً|اهلا|أهلا|أهلين|هلا|هلا والله|صباح الخير|صباح النور|مساء الخير|مساء النور)(?=$|[\s,!.?؟،])/i,
    ],
    [
      'how',
      /(how are you|how're you|how is it going|how are things|what'?s up|كيف حالك|كيفك|شلونك|شخبارك|عامل ايه|كيف الحال|اخبارك|أخبارك)/i,
    ],
    ['thanks', /^(thanks|thank you|thx|ty|cheers|appreciated|شكرا|شكراً|مشكور|مشكورة|يعطيك العافية|تسلم|جزاك الله)/i],
    ['who', /(who are you|what are you|your name|من انت|من أنت|مين انت|وش انت|ايش انت|اسمك)/i],
    ['bye', /^(bye|goodbye|see you|good night|مع السلامة|الى اللقاء|إلى اللقاء|تصبح على خير|باي)/i],
    ['ok', /^(ok|okay|great|nice|cool|perfect|good|fine|got it|تمام|ممتاز|زين|حلو|طيب|اوكي|أوكي|تمام التمام)[\s!.]*$/i],
    ['help', /(what can you do|help me|how can you help|ماذا تستطيع|وش تقدر|ايش تقدر|ساعدني|كيف تساعدني)/i],
  ];
  var DATA_WORDS =
    /ndvi|ndmi|savi|harvest|water|irrigat|\bec\b|\bph\b|fertig|weather|spray|rain|sensor|pest|scout|field|site|حصاد|ري|ماء|سماد|طقس|رش|مطر|حساس|آف|حقل|موقع|بيت/i;
  function talkOf(q) {
    var s = String(q || '').trim();
    if (!s || s.split(/\s+/).length > 8 || DATA_WORDS.test(s)) return null;
    for (var i = 0; i < TALK.length; i++) if (TALK[i][1].test(s)) return TALK[i][0];
    return null;
  }

  var INTENTS = [
    [
      'weather',
      /weather|rain|spray|temperature|heat|wind|humid|forecast|طقس|مطر|أمطار|امطار|رش|حرار|رياح|جو|رطوبة الجو|توقع/i,
    ],
    ['water', /water|irrigat|thirst|dry|ndmi|moisture|ري|ماء|مياه|عطش|جفاف|رطوبة/i],
    ['ecph', /\bec\b|\bph\b|salin|ملوح|حموض/i],
    ['fertigation', /fertig|nutrient|fertili|سماد|تسميد|مغذي/i],
    ['harvest', /harvest|yield|\bkg\b|grade|production|حصاد|انتاج|إنتاج|محصول|كيلو/i],
    ['sensors', /sensor|iot|device|probe|حساس|مستشعر|جهاز/i],
    ['scouting', /pest|scout|insect|disease|whitefly|mite|thrips|آف|حشر|مرض|أمراض|استكشاف|ذباب/i],
    [
      'index',
      /ndvi|savi|vigou?r|health|stress|attention|weak|falling|growth|قوة|صحة|نمو|إجهاد|اجهاد|انتباه|ضعيف|تراجع|متابعة/i,
    ],
    ['places', /how many fields|list (the )?fields|which fields|sites|كم حقل|الحقول|المواقع|قائمة/i],
  ];

  function intentOf(q, strict) {
    for (var i = 0; i < INTENTS.length; i++) if (INTENTS[i][1].test(q)) return INTENTS[i][0];
    return strict ? null : 'index';
  }

  function periodOf(q) {
    var m = q.match(/(\d+)\s*(days?|يوم|أيام|ايام)/i);
    var days = m
      ? Math.min(365, Math.max(1, Number(m[1])))
      : /today|اليوم/i.test(q)
        ? 1
        : /week|أسبوع|اسبوع/i.test(q)
          ? 7
          : /season|موسم/i.test(q)
            ? 55
            : 30;
    var to = new Date();
    return { days: days, from: iso(new Date(to.getTime() - (days - 1) * 864e5)), to: iso(to) };
  }

  /** The map context the chat adds to its first turn: fields in view and the selected one. */
  function mapOf(sys) {
    var inView = (sys.match(/Fields in view: ([^\n]+?)(?:\. Selected field|\. "In view"|$)/) || [])[1];
    var sel = (sys.match(/Selected field: ([^\n.]+)/) || [])[1];
    return {
      fields: inView
        ? inView
            .split(',')
            .map(function (x) {
              return x.trim();
            })
            .filter(Boolean)
        : [],
      selected: sel ? sel.trim() : null,
    };
  }

  function talkReply(kind, ar, name, turns) {
    var h = new Date().getHours();
    var n = name ? (ar ? ' يا ' + name : ', ' + name) : '';
    var first =
      turns.slice(1).filter(function (x) {
        return x && x.role === 'user';
      }).length <= 1;
    var pick = function (list) {
      return list[(turns.length + String(name).length) % list.length];
    };
    var en = {
      hello:
        (h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening') +
        n +
        '. ' +
        pick([
          'What would you like to look at today?',
          'Nice to see you. I am here when you need me.',
          'How can I help with the farms today?',
        ]),
      how: pick(['All good here, thanks for asking' + n + '.', 'Doing well' + n + ', thank you.']),
      thanks: pick([
        'Anytime' + n + '. Just ask when you need the next one.',
        'You are welcome' + n + '. I am here if anything else comes up.',
      ]),
      who: "I am AgroCloud AI, your farm assistant. I read this farm's own records — harvest, water, EC / pH, sprays, sensors, scouting and the satellite index — and answer from them. Ask me anything about your fields.",
      bye: 'Take care' + n + '. I will be here when you need me.',
      ok: pick(['Great.', 'Good.']),
      help: 'Ask me the way you would ask a colleague: "which fields need water today?", "harvest at MH this week", "can we spray tomorrow?", or type @ to name a field. I answer from the farm\'s records and show the table behind it.',
    };
    var a = {
      hello:
        (h < 12 ? 'صباح الخير' : 'مساء الخير') +
        n +
        '، أهلاً بك. ' +
        pick(['وش تحب نشوف اليوم؟', 'كيف أقدر أساعدك في المزارع اليوم؟', 'أنا هنا متى ما احتجتني.']),
      how: pick(['بخير والحمد لله، شكراً على سؤالك' + n + '.', 'تمام والحمد لله' + n + '.']),
      thanks: pick(['العفو' + n + '، في الخدمة دائماً.', 'تسلم' + n + '، أنا هنا متى ما احتجت.']),
      who: 'أنا AgroCloud AI، مساعدك في المزرعة. أقرأ سجلات المزرعة نفسها: الحصاد والري وEC / pH والرش والحساسات والاستكشاف ومؤشر الأقمار الصناعية، وأجيبك منها. اسألني عن أي حقل.',
      bye: 'مع السلامة' + n + '، أنا هنا متى ما احتجتني.',
      ok: pick(['ممتاز.', 'تمام.']),
      help: 'اسألني مثل ما تسأل زميلك: «أي الحقول تحتاج ري اليوم؟»، «حصاد MH هذا الأسبوع»، «هل يصلح الرش بكرة؟»، أو اكتب @ لتسمي حقلاً. أجيبك من سجلات المزرعة وأعرض لك الجدول.',
    };
    var text = (ar ? a : en)[kind];
    if (!first && kind === 'hello')
      text = ar ? 'أهلاً من جديد' + n + '. وش نشوف الآن؟' : 'Hello again' + n + '. What shall we look at now?';
    return text;
  }

  function runEngine(turns, opts) {
    var tools = (opts && opts.tools) || [];
    var byName = {};
    tools.forEach(function (t) {
      byName[t.name] = t;
    });
    var call = function (name, input) {
      var t = byName[name];
      return t
        ? Promise.resolve(t.execute(input || {}))
        : Promise.reject(new Error('This agent has no ' + name + ' tool'));
    };
    var sys = String((turns[0] && turns[0].content) || '');
    var q = String((turns[turns.length - 1] && turns[turns.length - 1].content) || '').trim();
    var ar = AR.test(q);
    var t = function (en, a) {
      return ar ? a : en;
    };
    var map = mapOf(sys);
    var name = ((sys.match(/User: ([^,\n]+),/) || [])[1] || '').trim().split(/\s+/)[0];
    if (/^user$/i.test(name)) name = '';
    var talk = talkOf(q);
    if (talk)
      return Promise.resolve({
        text: talkReply(talk, ar, name, turns),
        truncated: false,
        modelTierApplied: 'AgroCloud AI (built in)',
      });
    // A short follow-up ("why?", "and last week?", "the other one") is read with the question before it.
    var users = turns.slice(1).filter(function (x) {
      return x && x.role === 'user';
    }); // turn 0 holds the rules
    var prev = users.length > 1 ? String(users[users.length - 2].content || '') : '';
    if (prev && !intentOf(q, true) && q.split(/\s+/).length <= 8) q = prev + ' ' + q;
    var per = periodOf(q);
    var kind = intentOf(q);
    var checked = [];

    var done = function (o) {
      var lines = ['## ' + o.title, '', o.body];
      lines.push(
        '',
        (ar ? '**ما تم فحصه:** ' : '**Checked:** ') +
          checked.concat(o.missing ? [o.missing] : []).join(ar ? '؛ ' : '; ') +
          '.',
      );
      // No suggested questions (owner, 26 Dec 2026).
      var table = o.table
        ? call('show_table', o.table).catch(function () {
            return null;
          })
        : Promise.resolve();
      return table.then(function () {
        return { text: lines.join('\n'), truncated: false, modelTierApplied: 'AgroCloud AI (built in)' };
      });
    };

    // Places first: a field or site named in the question narrows every look-up.
    return call('list_locations', {})
      .catch(function () {
        return { sites: [], fields: [] };
      })
      .then(function (pl) {
        var nq = norm(q);
        var field = null,
          site = null;
        (pl.fields || []).forEach(function (f) {
          var n = norm(f.field);
          if (n.length >= 3 && nq.indexOf(n) >= 0 && (!field || n.length > norm(field).length)) field = f.field;
        });
        if (!field && map.selected && /this field|هذا الحقل|selected|المحدد/i.test(q)) field = map.selected;
        // A whole site ("MH · Site 1") wins; else a zone word on its own ("MH") covers that zone's sites.
        (pl.sites || []).forEach(function (s) {
          if (!site && nq.indexOf(norm(s)) >= 0) site = s;
        });
        if (!site)
          (pl.sites || []).forEach(function (s) {
            var zone = String(s).split('·')[0].trim();
            var esc = zone.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            if (
              !site &&
              zone.length >= 2 &&
              zone !== s &&
              new RegExp('(^|[^A-Za-z0-9])' + esc + '([^A-Za-z0-9]|$)', 'i').test(q)
            )
              site = zone;
          });
        var inView = !field && map.fields.length && /view|here|map|الظاهر|هنا|الخريطة/i.test(q) ? map.fields : null;
        var where = field
          ? field
          : site
            ? site
            : inView
              ? t('the fields in view', 'الحقول الظاهرة')
              : t('all sites', 'كل المواقع');
        var keepView = function (rows) {
          if (!inView) return rows;
          var s = {};
          inView.forEach(function (n) {
            s[norm(n)] = 1;
          });
          return rows.filter(function (r) {
            return s[norm(r.field)];
          });
        };

        var indexAnswer = function (idx) {
          return call('live_index', { index: idx, site: site || undefined, field: field || undefined }).then(
            function (r) {
              var rows = keepView(r.rows || []);
              checked.push(
                t(
                  'live ' + idx + ' for ' + rows.length + ' fields (Sentinel-2, last 30 days vs the 30 before)',
                  idx + ' الحي لـ ' + rows.length + ' حقل (Sentinel-2، آخر 30 يوماً مقابل الثلاثين قبلها)',
                ),
              );
              var sample = r.demo_values
                ? t(' Index values here are sample values.', ' قيم المؤشر هنا قيم تجريبية.')
                : '';
              if (!rows.length)
                return done({
                  title: idx + ' · ' + where,
                  body: t('No field matches this scope.', 'لا يوجد حقل ضمن هذا النطاق.'),
                  followups: [],
                });
              if (field) {
                var f =
                  rows.filter(function (x) {
                    return norm(x.field) === norm(field);
                  })[0] || rows[0];
                var verdict =
                  f.change <= -0.1
                    ? t('Falling: check water and EC on this field first.', 'في تراجع: افحص الري وEC لهذا الحقل أولاً.')
                    : f.change < -0.03
                      ? t('Slight fall: watch it this week.', 'تراجع خفيف: تابعه هذا الأسبوع.')
                      : t('Stable or rising.', 'مستقر أو في تحسن.');
                return done({
                  title: idx + ' · ' + f.field,
                  body: t(
                    '**' +
                      idx +
                      ' ' +
                      f.now +
                      '** on ' +
                      f.field +
                      ' (' +
                      f.site +
                      '), ' +
                      sgn(f.change) +
                      ' vs the 30 days before; weakest 10% of the field ' +
                      f.p10 +
                      ', ' +
                      f.stressed_share_pct +
                      '% under stress. Last clear image ' +
                      f.last_clear_scene +
                      '. ' +
                      verdict +
                      sample,
                    '**' +
                      idx +
                      ' ' +
                      f.now +
                      '** في ' +
                      f.field +
                      ' (' +
                      f.site +
                      ')، ' +
                      sgn(f.change) +
                      ' مقارنة بالثلاثين يوماً قبلها؛ أضعف 10% من الحقل ' +
                      f.p10 +
                      '، و' +
                      f.stressed_share_pct +
                      '% تحت إجهاد. آخر صورة صافية ' +
                      f.last_clear_scene +
                      '. ' +
                      verdict +
                      sample,
                  ),
                  table: r.series
                    ? {
                        title: idx + ' · ' + f.field,
                        subtitle:
                          f.site +
                          ' · ' +
                          t('weekly, last 12 weeks · Sentinel-2', 'أسبوعياً، آخر 12 أسبوعاً · Sentinel-2'),
                        columns: ['week_of', 'value', 'clear_share_pct'],
                        rows: r.series,
                        units: { clear_share_pct: '%' },
                        chart: { type: 'line', x: 'week_of', y: ['value'] },
                      }
                    : null,
                  followups: ar
                    ? ['هل يحتاج ' + f.field + ' ري؟', 'EC / pH لـ ' + f.field, 'آفات ' + f.field]
                    : ['Does ' + f.field + ' need water?', 'EC / pH of ' + f.field, 'Pests on ' + f.field],
                });
              }
              var falling = rows.filter(function (x) {
                return x.change <= -0.1;
              });
              var worst = rows
                .filter(function (x) {
                  return x.change < 0;
                })
                .slice(0, 3);
              if (!worst.length) worst = rows.slice(0, 1);
              var avg = r2(
                rows.reduce(function (s, x) {
                  return s + x.now;
                }, 0) / rows.length,
                3,
              );
              return done({
                title: t('Fields to check · ', 'حقول تحتاج متابعة · ') + where,
                body: t(
                  '**' +
                    falling.length +
                    ' of ' +
                    rows.length +
                    ' fields** fell by 0.1 or more in ' +
                    idx +
                    ' (average now ' +
                    avg +
                    '). Weakest change: ' +
                    worst
                      .map(function (x) {
                        return x.field + ' ' + sgn(x.change);
                      })
                      .join(', ') +
                    '. Start with these: check their water given and EC.' +
                    sample,
                  '**' +
                    falling.length +
                    ' من ' +
                    rows.length +
                    ' حقل** تراجع فيها ' +
                    idx +
                    ' بمقدار 0.1 أو أكثر (المتوسط الآن ' +
                    avg +
                    '). أكبر تراجع: ' +
                    worst
                      .map(function (x) {
                        return x.field + ' ' + sgn(x.change);
                      })
                      .join('، ') +
                    '. ابدأ بها: افحص كمية الري وEC.' +
                    sample,
                ),
                table: {
                  title: idx + t(' by field', ' حسب الحقل'),
                  subtitle:
                    where +
                    ' · ' +
                    t('last 30 days vs the 30 before · Sentinel-2', 'آخر 30 يوماً مقابل الثلاثين قبلها · Sentinel-2'),
                  columns: ['field', 'site', 'now', 'change', 'p10', 'stressed_share_pct'],
                  rows: rows,
                  units: { stressed_share_pct: '%' },
                  highlight: 'change',
                  kpis: [
                    { label: t('Fields', 'الحقول'), value: rows.length, tone: 'neutral' },
                    {
                      label: t('Falling ≥ 0.1', 'تراجع ≥ 0.1'),
                      value: falling.length,
                      tone: falling.length ? 'risk' : 'good',
                    },
                    { label: t('Average ' + idx, 'متوسط ' + idx), value: avg, tone: 'neutral' },
                  ],
                },
                followups: ar
                  ? ['لماذا تراجع ' + (worst[0] || {}).field + '؟', 'ما الحقول التي تحتاج ري؟', 'NDMI للحقول نفسها']
                  : [
                      'Why is ' + (worst[0] || {}).field + ' falling?',
                      'Which fields need water?',
                      'NDMI for the same fields',
                    ],
              });
            },
          );
        };

        var MAIN = {
          harvest: ['totalQuantity', 'quantity'],
          ecph: ['ecOut', 'ec', 'ecIn', 'ec_out'],
          fertigation: ['dailyWater', 'fertigationWater', 'totalWater'],
          irrigation: ['dailyWater', 'totalWater', 'waterQty', 'qty'],
        };
        var NAME = {
          harvest: t('Harvest', 'الحصاد'),
          ecph: 'EC / pH',
          fertigation: t('Fertigation', 'التسميد'),
          irrigation: t('Irrigation', 'الري'),
        };
        var recordsAnswer = function (form) {
          var by = field ? 'date' : 'field';
          return call('summarise_records', {
            form: form,
            group_by: by,
            from: per.from,
            to: per.to,
            site: site || undefined,
            field: field || undefined,
          }).then(function (r) {
            checked.push(
              t(r.form + ': ' + r.records + ' records, ' + r.period, r.form + ': ' + r.records + ' سجل، ' + r.period),
            );
            var rows = by === 'field' ? keepView(r.rows || []) : r.rows || [];
            if (!r.records || !rows.length)
              return done({
                title: NAME[form] + ' · ' + where,
                body: t(
                  'No ' + r.form + ' records for ' + where + ' in ' + r.period + '.',
                  'لا توجد سجلات ' + r.form + ' لـ ' + where + ' في ' + r.period + '.',
                ),
                missing: t('try a longer period', 'جرّب مدة أطول'),
                followups: ar ? ['آخر 55 يوماً'] : ['Last 55 days'],
              });
            var first = rows[0] || {};
            var key =
              MAIN[form].filter(function (k) {
                return typeof first[k] === 'number';
              })[0] ||
              Object.keys(first).filter(function (k) {
                return typeof first[k] === 'number' && k !== 'records';
              })[0];
            var nums = Object.keys(first)
              .filter(function (k) {
                return typeof first[k] === 'number' && k !== 'records';
              })
              .slice(0, 5);
            var tot = r.totals || {};
            var keyCol = by === 'field' ? 'field' : 'date';
            var sorted = rows.slice().sort(function (a, b) {
              return (b[key] || 0) - (a[key] || 0);
            });
            var top = sorted[0] || {},
              low = sorted[sorted.length - 1] || {};
            var head =
              form === 'harvest'
                ? t(
                    '**' +
                      r2(tot.totalQuantity || 0, 0) +
                      ' kg** harvested (' +
                      r.records +
                      ' records)' +
                      (tot.gradeA_kg != null ? ', of which ' + r2(tot.gradeA_kg, 0) + ' kg grade A' : '') +
                      '.',
                    '**' +
                      r2(tot.totalQuantity || 0, 0) +
                      ' كغ** حصاد (' +
                      r.records +
                      ' سجل)' +
                      (tot.gradeA_kg != null ? '، منها ' + r2(tot.gradeA_kg, 0) + ' كغ درجة A' : '') +
                      '.',
                  )
                : t(
                    '**' +
                      key +
                      ' ' +
                      r2(tot[key], 2) +
                      '** ' +
                      (/water|qty/i.test(key) ? 'in total' : 'on average') +
                      ' over ' +
                      r.records +
                      ' records.',
                    '**' +
                      key +
                      ' ' +
                      r2(tot[key], 2) +
                      '** ' +
                      (/water|qty/i.test(key) ? 'إجمالاً' : 'في المتوسط') +
                      ' في ' +
                      r.records +
                      ' سجل.',
                  );
            var spread =
              rows.length > 1
                ? t(
                    ' Highest ' +
                      top[keyCol] +
                      ' (' +
                      r2(top[key]) +
                      '), lowest ' +
                      low[keyCol] +
                      ' (' +
                      r2(low[key]) +
                      ').',
                    ' الأعلى ' +
                      top[keyCol] +
                      ' (' +
                      r2(top[key]) +
                      ')، والأدنى ' +
                      low[keyCol] +
                      ' (' +
                      r2(low[key]) +
                      ').',
                  )
                : '';
            return done({
              title: NAME[form] + ' · ' + where,
              body:
                head +
                spread +
                t(' Source: ' + r.form + ', ' + r.period + '.', ' المصدر: ' + r.form + '، ' + r.period + '.'),
              table: {
                title: NAME[form] + (by === 'field' ? t(' by field', ' حسب الحقل') : t(' by date', ' حسب التاريخ')),
                subtitle: where + ' · ' + r.period + ' · ' + r.form,
                columns: [keyCol]
                  .concat(by === 'field' ? ['site'] : [])
                  .concat(['records'])
                  .concat(nums),
                rows: by === 'field' ? sorted : rows,
                highlight: key,
                chart: by === 'date' ? { type: 'line', x: 'date', y: [key] } : null,
                kpis: [
                  { label: t('Records', 'السجلات'), value: r.records, tone: 'neutral' },
                  { label: key, value: r2(tot[key], 2), unit: form === 'harvest' ? 'kg' : '', tone: 'neutral' },
                ],
              },
              followups: ar
                ? [NAME[form] + ' حسب الأسبوع', 'NDVI لـ ' + (top[keyCol] || where), 'آخر 7 أيام']
                : [NAME[form] + ' by week', 'NDVI of ' + (top[keyCol] || where), 'Last 7 days'],
            });
          });
        };

        var weatherAnswer = function () {
          return call('weather', { site: site || undefined }).then(function (w) {
            if (!w.now) {
              var m = (w.climate_normals || {}).this_month || {};
              checked.push(
                t(
                  'live weather not reachable; monthly climate normals used',
                  'الطقس الحي غير متاح؛ استُخدمت المعدلات الشهرية',
                ),
              );
              return done({
                title: t('Weather · ', 'الطقس · ') + w.site,
                body: t(
                  'Live weather is not reachable here. **Normal for ' +
                    m.month +
                    ': ' +
                    m.max_c +
                    ' °C by day, ' +
                    m.min_c +
                    ' °C at night**, ' +
                    m.rain_mm +
                    ' mm rain, ET₀ ' +
                    m.et0_mm_day +
                    ' mm/day (climate normals, not today).',
                  'الطقس الحي غير متاح هنا. **المعدل في ' +
                    m.month +
                    ': ' +
                    m.max_c +
                    ' °م نهاراً و' +
                    m.min_c +
                    ' °م ليلاً**، أمطار ' +
                    m.rain_mm +
                    ' مم، ET₀ ' +
                    m.et0_mm_day +
                    ' مم/يوم (معدلات مناخية، ليست طقس اليوم).',
                ),
                followups: [],
              });
            }
            var n = w.now,
              d0 = (w.days || [])[0] || {};
            checked.push(t('Open-Meteo forecast for ' + w.site, 'توقعات Open-Meteo لـ ' + w.site));
            var hot = (w.days || []).filter(function (x) {
              return x.max >= 38;
            }).length;
            var spray = w.spray_window
              ? t(
                  'Spray window: **' +
                    w.spray_window.start.replace('T', ' ') +
                    ' – ' +
                    w.spray_window.end.slice(11) +
                    '** (no rain, wind 3–15 km/h, 10–30 °C).',
                  'نافذة الرش: **' +
                    w.spray_window.start.replace('T', ' ') +
                    ' – ' +
                    w.spray_window.end.slice(11) +
                    '** (بلا مطر، رياح 3–15 كم/س، 10–30 °م).',
                )
              : t(
                  '**No safe spray window** in the next 30 hours (rain, wind or heat).',
                  '**لا توجد نافذة رش آمنة** في الثلاثين ساعة القادمة (مطر أو رياح أو حرارة).',
                );
            return done({
              title: t('Weather · ', 'الطقس · ') + w.site,
              body: t(
                'Now **' +
                  n.temp +
                  ' °C**, humidity ' +
                  n.humidity +
                  '%, wind ' +
                  n.wind +
                  ' km/h. Today ' +
                  d0.min +
                  '–' +
                  d0.max +
                  ' °C, ET₀ ' +
                  d0.et0 +
                  ' mm; rain in the next 3 days ' +
                  w.rain_next_3_days_mm +
                  ' mm. ' +
                  spray +
                  (hot ? ' ' + hot + ' day(s) at 38 °C or more this week: heat stress.' : ''),
                'الآن **' +
                  n.temp +
                  ' °م**، الرطوبة ' +
                  n.humidity +
                  '%، الرياح ' +
                  n.wind +
                  ' كم/س. اليوم ' +
                  d0.min +
                  '–' +
                  d0.max +
                  ' °م، ET₀ ' +
                  d0.et0 +
                  ' مم؛ أمطار 3 أيام قادمة ' +
                  w.rain_next_3_days_mm +
                  ' مم. ' +
                  spray +
                  (hot ? ' ' + hot + ' يوم بحرارة 38 °م أو أكثر هذا الأسبوع: إجهاد حراري.' : ''),
              ),
              table: {
                title: t('Next 7 days', 'الأيام السبعة القادمة'),
                subtitle: w.site + ' · Open-Meteo',
                columns: ['date', 'min', 'max', 'rain', 'et0'],
                rows: w.days || [],
                units: { min: '°C', max: '°C', rain: 'mm', et0: 'mm' },
                chart: { type: 'line', x: 'date', y: ['max', 'min'] },
              },
              followups: ar
                ? ['ما الحقول التي تحتاج ري اليوم؟', 'آفات هذا الأسبوع', 'NDVI للحقول']
                : ['Which fields need water today?', 'Pests this week', 'NDVI of the fields'],
            });
          });
        };

        var waterAnswer = function () {
          return Promise.all([
            call('live_index', { index: 'NDMI', site: site || undefined, field: field || undefined }).catch(
              function () {
                return { rows: [] };
              },
            ),
            call('summarise_records', {
              form: 'irrigation',
              group_by: 'field',
              from: iso(new Date(Date.now() - 6 * 864e5)),
              to: iso(new Date()),
              site: site || undefined,
              field: field || undefined,
            }).catch(function () {
              return { rows: [], records: 0 };
            }),
            call('weather', { site: site || undefined }).catch(function () {
              return {};
            }),
          ]).then(function (res) {
            var idx = res[0],
              irr = res[1],
              w = res[2];
            var given = {};
            (irr.rows || []).forEach(function (x) {
              given[norm(x.field)] = x.dailyWater != null ? x.dailyWater : x.totalWater;
            });
            var rows = keepView(idx.rows || []).map(function (x) {
              return {
                field: x.field,
                site: x.site,
                ndmi: x.now,
                change: x.change,
                water_7d: given[norm(x.field)] != null ? r2(given[norm(x.field)]) : null,
              };
            });
            rows.sort(function (a, b) {
              return a.change - b.change;
            });
            var need = rows.filter(function (x) {
              return x.change <= -0.05 || x.ndmi < 0;
            });
            var d0 = (w.days || [])[0] || {};
            checked.push(
              t('NDMI for ' + rows.length + ' fields', 'NDMI لـ ' + rows.length + ' حقل'),
              t(
                'irrigation records, last 7 days (' + (irr.records || 0) + ')',
                'سجلات الري آخر 7 أيام (' + (irr.records || 0) + ')',
              ),
              w.now ? t('weather (ET₀, rain)', 'الطقس (ET₀ والأمطار)') : t('weather not reachable', 'الطقس غير متاح'),
            );
            var et =
              d0.et0 != null
                ? t(
                    ' Today ET₀ ' + d0.et0 + ' mm, rain next 3 days ' + w.rain_next_3_days_mm + ' mm.',
                    ' ET₀ اليوم ' + d0.et0 + ' مم، وأمطار 3 أيام ' + w.rain_next_3_days_mm + ' مم.',
                  )
                : '';
            return done({
              title: t('Water need · ', 'حاجة الري · ') + where,
              body: t(
                '**' +
                  need.length +
                  ' of ' +
                  rows.length +
                  ' fields** show drying canopy (NDMI falling 0.05 or more, or below 0): ' +
                  (need
                    .slice(0, 4)
                    .map(function (x) {
                      return x.field;
                    })
                    .join(', ') || 'none') +
                  '.' +
                  et +
                  ' Check their valves and the water given first.' +
                  (idx.demo_values ? ' Index values here are sample values.' : ''),
                '**' +
                  need.length +
                  ' من ' +
                  rows.length +
                  ' حقل** يظهر فيها جفاف في المجموع الخضري (NDMI تراجع 0.05 أو أكثر، أو أقل من 0): ' +
                  (need
                    .slice(0, 4)
                    .map(function (x) {
                      return x.field;
                    })
                    .join('، ') || 'لا شيء') +
                  '.' +
                  et +
                  ' افحص المحابس وكمية الري لهذه الحقول أولاً.' +
                  (idx.demo_values ? ' قيم المؤشر هنا قيم تجريبية.' : ''),
              ),
              table: {
                title: t('Water need by field', 'حاجة الري حسب الحقل'),
                subtitle:
                  where +
                  ' · NDMI ' +
                  t('last 30 days', 'آخر 30 يوماً') +
                  ' · ' +
                  t('irrigation 7 days', 'الري 7 أيام'),
                columns: ['field', 'site', 'ndmi', 'change', 'water_7d'],
                rows: rows,
                units: { water_7d: 'm³/day' },
                highlight: 'change',
                kpis: [
                  { label: t('Need water', 'تحتاج ري'), value: need.length, tone: need.length ? 'watch' : 'good' },
                  { label: 'ET₀', value: d0.et0 != null ? d0.et0 : '–', unit: 'mm', tone: 'neutral' },
                ],
              },
              followups: ar
                ? ['سجلات الري هذا الأسبوع', 'هل يصلح الرش اليوم؟', 'NDVI للحقول نفسها']
                : ['Irrigation records this week', 'Can we spray today?', 'NDVI for the same fields'],
            });
          });
        };

        var sensorsAnswer = function () {
          return call('sensors').then(function (rows) {
            rows = rows || [];
            var now = Date.now(),
              stale = rows.filter(function (x) {
                return x.at && now - new Date(x.at).getTime() > 3600e3;
              });
            checked.push(t(rows.length + ' sensor channels', rows.length + ' قناة حساس'));
            return done({
              title: t('Sensors · latest', 'الحساسات · آخر قراءة'),
              body: t(
                '**' +
                  rows.length +
                  ' channels** reporting; **' +
                  stale.length +
                  '** silent for over an hour' +
                  (stale.length
                    ? ' (' +
                      stale
                        .slice(0, 3)
                        .map(function (x) {
                          return x.device;
                        })
                        .join(', ') +
                      ')'
                    : '') +
                  '.',
                '**' +
                  rows.length +
                  ' قناة** ترسل؛ و**' +
                  stale.length +
                  '** صامتة لأكثر من ساعة' +
                  (stale.length
                    ? ' (' +
                      stale
                        .slice(0, 3)
                        .map(function (x) {
                          return x.device;
                        })
                        .join('، ') +
                      ')'
                    : '') +
                  '.',
              ),
              table: {
                title: t('Latest sensor values', 'آخر قيم الحساسات'),
                subtitle: 'IoT',
                columns: ['device', 'field', 'channel', 'value', 'unit', 'at'],
                rows: rows.map(function (x) {
                  return Object.assign({}, x, { value: r2(x.value) });
                }),
              },
              followups: ar
                ? ['ما الحقول التي تحتاج ري؟', 'EC / pH هذا الأسبوع']
                : ['Which fields need water?', 'EC / pH this week'],
            });
          });
        };

        var scoutingAnswer = function () {
          return call('scouting').then(function (rows) {
            rows = (rows || []).filter(function (x) {
              return !field || norm(x.field_name) === norm(field);
            });
            var rank = { critical: 0, high: 1, medium: 2, low: 3 };
            rows.sort(function (a, b) {
              return (
                (rank[a.severity] == null ? 4 : rank[a.severity]) - (rank[b.severity] == null ? 4 : rank[b.severity])
              );
            });
            var bad = rows.filter(function (x) {
              return x.severity === 'critical' || x.severity === 'high';
            });
            checked.push(t(rows.length + ' scouting reports', rows.length + ' تقرير استكشاف'));
            return done({
              title: t('Pests and diseases · ', 'الآفات والأمراض · ') + where,
              body: t(
                '**' +
                  bad.length +
                  ' high or critical** of ' +
                  rows.length +
                  ' reports' +
                  (bad.length
                    ? ': ' +
                      bad
                        .slice(0, 3)
                        .map(function (x) {
                          return x.pest_disease_name + ' on ' + x.field_name + ' (' + x.infestation_pct + '%)';
                        })
                        .join(', ')
                    : '') +
                  '. Treat those first, in a spray window.',
                '**' +
                  bad.length +
                  ' بدرجة عالية أو حرجة** من ' +
                  rows.length +
                  ' تقرير' +
                  (bad.length
                    ? ': ' +
                      bad
                        .slice(0, 3)
                        .map(function (x) {
                          return x.pest_disease_name + ' في ' + x.field_name + ' (' + x.infestation_pct + '%)';
                        })
                        .join('، ')
                    : '') +
                  '. عالجها أولاً في نافذة رش.',
              ),
              table: {
                title: t('Scouting reports', 'تقارير الاستكشاف'),
                subtitle: t('newest 40', 'آخر 40'),
                columns: ['field_name', 'pest_disease_name', 'severity', 'infestation_pct', 'scouting_date', 'status'],
                rows: rows,
                units: { infestation_pct: '%' },
              },
              followups: ar
                ? ['هل يصلح الرش اليوم؟', 'NDVI لـ ' + ((bad[0] || rows[0] || {}).field_name || 'الحقول')]
                : ['Can we spray today?', 'NDVI of ' + ((bad[0] || rows[0] || {}).field_name || 'the fields')],
            });
          });
        };

        var placesAnswer = function () {
          var rows = (pl.fields || []).filter(function (f) {
            return !site || norm(f.site).indexOf(norm(site)) >= 0;
          });
          var types = {};
          rows.forEach(function (f) {
            types[f.type || '-'] = (types[f.type || '-'] || 0) + 1;
          });
          checked.push(t('sites and fields', 'المواقع والحقول'));
          return done({
            title: t('Fields · ', 'الحقول · ') + where,
            body:
              t(
                '**' + rows.length + ' fields** in ' + (pl.sites || []).length + ' sites: ',
                '**' + rows.length + ' حقل** في ' + (pl.sites || []).length + ' موقع: ',
              ) +
              Object.keys(types)
                .map(function (k) {
                  return k + ' ' + types[k];
                })
                .join(ar ? '، ' : ', ') +
              '.',
            table: { title: t('Fields', 'الحقول'), columns: ['field', 'type', 'site'], rows: rows },
            followups: ar ? ['ما الحقول التي تحتاج انتباه؟'] : ['Which fields need attention?'],
          });
        };

        if (kind === 'weather') return weatherAnswer();
        if (kind === 'water') return /ndmi/i.test(q) && !/need|تحتاج|ري/i.test(q) ? indexAnswer('NDMI') : waterAnswer();
        if (kind === 'ecph' || kind === 'fertigation' || kind === 'harvest') return recordsAnswer(kind);
        if (kind === 'sensors') return sensorsAnswer();
        if (kind === 'scouting') return scoutingAnswer();
        if (kind === 'places') return placesAnswer();
        return indexAnswer(/savi/i.test(q) ? 'SAVI' : 'NDVI');
      });
  }

  var run = function (turns, opts) {
    return runEngine(turns, opts);
  };
  run.limits = function () {
    return Promise.resolve({ tools: true });
  };
  run.builtIn = true;
  window.__agroLocalAI = run;
  if (typeof module !== 'undefined')
    module.exports = { run: run, talkOf: talkOf, intentOf: intentOf, periodOf: periodOf, mapOf: mapOf };
})();
