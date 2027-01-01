(function () {
  /* No made-up shapes: the map shows the real Agro_Structures layer (live, or the copy shipped with the app). */
  var EMPTYFC = { type: 'FeatureCollection', features: [] };
  // The index catalogue is generated from the server definition into demo/demo-satcat.js (scripts/gen-demo-satcat.js).
  var SATCAT = window.__AGRO_SATCAT__ || [];
  try {
    // The demo's one owner account (admin@agrocloud.com): the only user with every permission.
    // Demo only: the real system's owner is made with backend/scripts/create-owner.js.
    var OWNER = {
      id: 'u0',
      name: 'Owner',
      email: 'admin@agrocloud.com',
      role: 'ceo',
      isOwner: true,
      organizationId: 'org1',
    };
    var U = OWNER;
    /* Demo operations manager: the role that imports old Excel sheets (ops@agrocloud.test / Admin12345). */
    var OPS = {
      id: 'u2',
      name: 'Demo Operations',
      email: 'ops@agrocloud.test',
      role: 'operation_manager',
      organizationId: 'org1',
    };
    var IMPORT_TARGETS = [
      {
        key: 'harvests',
        sameRecord: ['field_name', 'date', 'batch_number', 'segment_id', 'total_quantity', 'start_time'],
        label: 'Harvest record',
        description:
          'One row per harvest of a field (receipt or batch). The crop comes from the sheet, else from Crop Rotation.',
        needsField: true,
        fields: [
          {
            key: 'field_name',
            label: 'Field name',
            type: 'text',
            required: true,
            aliases: [
              'field',
              'field id',
              'field name',
              'field name/id',
              'location',
              'nh location',
              'house',
              'nethouse',
              'greenhouse',
              'block',
              'farm code',
              'plot',
              'الحقل',
              'الموقع',
              'البيت',
              'رقم البيت',
            ],
          },
          {
            key: 'date',
            label: 'Date of harvest',
            type: 'date',
            required: true,
            aliases: ['date', 'harvest date', 'date of harvest', 'التاريخ', 'تاريخ'],
          },
          {
            key: 'total_quantity',
            label: 'Total harvested quantity (kg)',
            type: 'number',
            required: true,
            aliases: [
              'quantity',
              'qty',
              'harvest qty',
              'total quantity',
              'weight',
              'kg',
              'الكمية',
              'الوزن',
              'الانتاج',
              'الإنتاج',
            ],
            min: 0,
            max: 99999999,
          },
          {
            key: 'crop_name',
            label: 'Crop',
            type: 'text',
            required: false,
            aliases: ['crop', 'product name', 'المحصول'],
          },
          {
            key: 'variety_name',
            label: 'Variety',
            type: 'text',
            required: false,
            aliases: ['variety', 'cultivar', 'الصنف'],
          },
          { key: 'start_time', label: 'Start time', type: 'time', required: false, aliases: ['start'] },
          { key: 'end_time', label: 'End time', type: 'time', required: false, aliases: ['end'] },
          { key: 'shift_number', label: 'Shift number', type: 'text', required: false, aliases: ['shift'] },
          {
            key: 'batch_number',
            label: 'Receipt or batch number',
            type: 'text',
            required: false,
            aliases: ['receipt no/batch number', 'batch number', 'batch', 'receipt', 'lot'],
          },
          {
            key: 'segment_id',
            label: 'Segment (valve, side, section)',
            type: 'text',
            required: false,
            aliases: ['segment id', 'segment', 'section', 'bay'],
          },
          {
            key: 'harvested_area_ha',
            label: 'Harvested area (ha)',
            type: 'number',
            required: false,
            aliases: ['total harvested area ha', 'harvested area', 'area ha'],
            min: 0,
            max: 999999,
          },
          {
            key: 'packhouse',
            label: 'Packhouse',
            type: 'text',
            required: false,
            aliases: ['transported into', 'tranposrted into packhouse name', 'packhouse name'],
          },
          {
            key: 'authorized_by',
            label: 'Authorized and verified by',
            type: 'text',
            required: false,
            aliases: ['authorized and verified by', 'authorized by', 'verified by'],
          },
          {
            key: 'week_number',
            label: 'Week number',
            type: 'int',
            required: false,
            aliases: ['week no', 'week', 'الاسبوع', 'الأسبوع'],
          },
          {
            key: 'notes',
            label: 'Notes',
            type: 'text',
            required: false,
            aliases: ['note', 'remarks', 'comments', 'ملاحظات'],
          },
        ],
      },
      {
        key: 'ecph_full',
        sameRecord: ['field_name', 'date', 'time', 'valve_number'],
        label: 'EC & pH record (valves)',
        description:
          'One row per valve. Rows of the same field, date and time make one reading; blank cells under merged dates are filled.',
        needsField: true,
        fields: [
          {
            key: 'field_name',
            label: 'Field (NH location)',
            type: 'text',
            required: true,
            aliases: [
              'field',
              'field id',
              'field name',
              'field name/id',
              'location',
              'nh location',
              'house',
              'nethouse',
              'greenhouse',
              'block',
              'farm code',
              'plot',
              'الحقل',
              'الموقع',
              'البيت',
              'رقم البيت',
            ],
          },
          { key: 'date', label: 'Date', type: 'date', required: true, aliases: ['date', 'التاريخ'] },
          {
            key: 'valve_number',
            label: 'Valve',
            type: 'int',
            required: true,
            aliases: ['valve', 'valve no', 'valve number', 'صمام'],
          },
          { key: 'time', label: 'Time', type: 'time', required: false, aliases: ['time', 'الوقت'] },
          {
            key: 'ec_in',
            label: 'EC in',
            type: 'number',
            required: false,
            aliases: ['ec drip', 'drip ec'],
            min: 0,
            max: 50,
          },
          {
            key: 'ec_out',
            label: 'EC out',
            type: 'number',
            required: false,
            aliases: ['ec drain', 'drain ec'],
            min: 0,
            max: 50,
          },
          {
            key: 'ph_in',
            label: 'pH in',
            type: 'number',
            required: false,
            aliases: ['ph drip', 'drip ph'],
            min: 0,
            max: 14,
          },
          {
            key: 'ph_out',
            label: 'pH out',
            type: 'number',
            required: false,
            aliases: ['ph drain', 'drain ph'],
            min: 0,
            max: 14,
          },
          {
            key: 'drip_volume',
            label: 'Drip volume',
            type: 'number',
            required: false,
            aliases: ['drip volume', 'drip'],
            min: 0,
            max: 999999,
          },
          {
            key: 'drain_volume',
            label: 'Drain volume',
            type: 'number',
            required: false,
            aliases: ['drain volume'],
            min: 0,
            max: 99999999,
          },
          {
            key: 'percent_drain',
            label: '% Drain',
            type: 'percent',
            required: false,
            aliases: ['drain %', '%drain', 'drain percent'],
            description: 'Fractions (0.53) are read as 53%',
            min: 0,
            max: 999.99,
          },
          {
            key: 'qty_of_water',
            label: 'Qty of water (m³)',
            type: 'number',
            required: false,
            aliases: ['qty of water m3', 'qty of water'],
          },
          { key: 'cycle', label: 'Cycle', type: 'int', required: false, aliases: ['cycles'] },
          {
            key: 'total_water_qty',
            label: 'Total water qty',
            type: 'number',
            required: false,
            aliases: ['total water qty'],
          },
          {
            key: 'total_water_drip',
            label: 'Total water qty based on drip volume',
            type: 'number',
            required: false,
            aliases: ['total water qty based on drip volume'],
          },
          {
            key: 'weather_condition',
            label: 'Weather',
            type: 'text',
            required: false,
            aliases: ['weather', 'weather condition'],
          },
          {
            key: 'irrigation_status',
            label: 'Irrigation or pipe status',
            type: 'text',
            required: false,
            aliases: ['irrigation status', 'pipe status'],
          },
          {
            key: 'crop_name',
            label: 'Crop',
            type: 'text',
            required: false,
            aliases: ['crop', 'product name', 'المحصول'],
          },
        ],
      },
      {
        key: 'fertigation',
        sameRecord: ['field_name', 'date', 'daily_water', 'total_fertilizer', 'fertilizer_columns'],
        label: 'Fertigation worksheet',
        description: 'One row per field and day. Fertilizer columns are kept per product and added up into the total.',
        needsField: true,
        fields: [
          {
            key: 'field_name',
            label: 'Field ID',
            type: 'text',
            required: true,
            aliases: [
              'field',
              'field id',
              'field name',
              'field name/id',
              'location',
              'nh location',
              'house',
              'nethouse',
              'greenhouse',
              'block',
              'farm code',
              'plot',
              'الحقل',
              'الموقع',
              'البيت',
              'رقم البيت',
            ],
          },
          { key: 'date', label: 'Date', type: 'date', required: true, aliases: ['date', 'التاريخ'] },
          { key: 'week_number', label: 'Week number', type: 'int', required: false, aliases: ['week no', 'week'] },
          {
            key: 'valves_count',
            label: 'Number of valves',
            type: 'int',
            required: false,
            aliases: ['number of valves', 'no of valves', 'valves'],
          },
          {
            key: 'flow_rate',
            label: 'Water qty per valve (m³)',
            type: 'number',
            required: false,
            aliases: ['water qty m3/valve', 'water qty'],
            min: 0,
            max: 99999999,
          },
          {
            key: 'frequency',
            label: 'Frequency (cycles a day)',
            type: 'int',
            required: false,
            aliases: ['frequency', 'cycles'],
          },
          {
            key: 'daily_water',
            label: 'Daily total (m³)',
            type: 'number',
            required: false,
            aliases: ['daily total m3', 'daily total', 'daily water'],
            min: 0,
            max: 99999999,
          },
          {
            key: 'total_fertilizer',
            label: 'Total fertilizer (kg)',
            type: 'number',
            required: false,
            aliases: ['total fertilizer', 'total fert'],
            min: 0,
            max: 99999999,
          },
          {
            key: 'fertilizer_columns',
            label: 'Fertilizer columns (kg)',
            type: 'columns',
            required: false,
            aliases: [],
            description: 'Each picked column is one fertilizer; its name is the column header',
          },
          {
            key: 'crop_name',
            label: 'Crop',
            type: 'text',
            required: false,
            aliases: ['crop', 'product name', 'المحصول'],
          },
          {
            key: 'variety_name',
            label: 'Variety',
            type: 'text',
            required: false,
            aliases: ['variety', 'cultivar', 'الصنف'],
          },
        ],
      },
      {
        key: 'irrigation',
        sameRecord: ['field_name', 'date', 'location_label'],
        label: 'Irrigation & fertigation record (drip)',
        description:
          'RC-108: one line per house and day. The day × house sheet is read house by house; empty cells are left out.',
        needsField: true,
        fields: [
          {
            key: 'field_name',
            label: 'Field ID',
            type: 'text',
            required: true,
            aliases: [
              'field',
              'field id',
              'field name',
              'field name/id',
              'location',
              'nh location',
              'house',
              'nethouse',
              'greenhouse',
              'block',
              'farm code',
              'plot',
              'الحقل',
              'الموقع',
              'البيت',
              'رقم البيت',
            ],
          },
          { key: 'date', label: 'Date', type: 'date', required: true, aliases: ['date', 'date dd/mm/yyyy', 'التاريخ'] },
          {
            key: 'location_label',
            label: 'Location ID',
            type: 'text',
            required: false,
            aliases: ['location id'],
            description: 'The house as written on the sheet, valves included (e.g. "BL 6 (V2-V5)")',
          },
          { key: 'valve_range', label: 'Valves', type: 'text', required: false, aliases: ['valves', 'valve range'] },
          { key: 'week_number', label: 'Week number', type: 'int', required: false, aliases: ['week no', 'week'] },
          {
            key: 'method',
            label: 'Method of application',
            type: 'text',
            required: false,
            aliases: ['method of application', 'method'],
          },
          {
            key: 'flow_rate',
            label: 'Flow rate (m³)',
            type: 'number',
            required: false,
            aliases: ['flow rate m3', 'flow rate'],
            min: 0,
            max: 99999999,
          },
          {
            key: 'operator_name',
            label: 'Operator',
            type: 'text',
            required: false,
            aliases: ['operator s name', 'operators name', 'operator'],
          },
          {
            key: 'authorized_by',
            label: 'Authorized and verified by',
            type: 'text',
            required: false,
            aliases: ['authorized and verified by', 'authorized', 'verified by'],
          },
          {
            key: 'water_qty',
            label: 'Water qty (m³)',
            type: 'number',
            required: false,
            aliases: ['water qty m3', 'water qty'],
            min: 0,
            max: 99999999,
          },
          {
            key: 'frequency',
            label: 'Frequency (cycles a day)',
            type: 'number',
            required: false,
            aliases: ['frequency', 'cycles'],
            min: 0,
            max: 999,
          },
          {
            key: 'daily_water',
            label: 'Daily total (m³)',
            type: 'number',
            required: false,
            aliases: ['daily total m3', 'daily total'],
            min: 0,
            max: 99999999,
          },
          {
            key: 'fertilizer_type',
            label: 'Fertilizer type',
            type: 'text',
            required: false,
            aliases: ['fertilizer type'],
          },
          {
            key: 'fertilizer_qty',
            label: 'Fertilizer qty',
            type: 'number',
            required: false,
            aliases: ['fertilizer qty'],
            min: 0,
            max: 99999999,
          },
        ],
      },
      {
        key: 'pesticide_applications',
        sameRecord: ['field_name', 'date', 'product_name', 'start_time'],
        label: 'PPP application record',
        description:
          'Past sprays, approved as recorded. The clear-to-harvest date comes from the sheet, else from the PHI.',
        needsField: true,
        options: [
          {
            key: 'createMissingProducts',
            label: 'Add products that are not in the catalog',
            description:
              'A product name the catalog does not have is added with the active ingredient and PHI from the row',
          },
        ],
        fields: [
          {
            key: 'field_name',
            label: 'Field ID (pivot, NH, GH)',
            type: 'text',
            required: true,
            aliases: [
              'field',
              'field id',
              'field name',
              'field name/id',
              'location',
              'nh location',
              'house',
              'nethouse',
              'greenhouse',
              'block',
              'farm code',
              'plot',
              'الحقل',
              'الموقع',
              'البيت',
              'رقم البيت',
            ],
          },
          {
            key: 'date',
            label: 'PPP application date',
            type: 'date',
            required: true,
            aliases: ['ppp application date', 'application date', 'date'],
          },
          {
            key: 'product_name',
            label: 'Name of PPP',
            type: 'text',
            required: true,
            aliases: ['name of ppp', 'product', 'product name', 'trade name'],
          },
          { key: 'crop_name', label: 'Crop', type: 'text', required: false, aliases: ['crop'] },
          {
            key: 'variety',
            label: 'Variety',
            type: 'text',
            required: false,
            aliases: ['variety', 'cultivar', 'الصنف'],
          },
          {
            key: 'segment_id',
            label: 'Segment (bay, section)',
            type: 'text',
            required: false,
            aliases: ['segment id', 'segment', 'bay'],
          },
          { key: 'scouting_date', label: 'Scouting date', type: 'date', required: false, aliases: ['scouting date'] },
          {
            key: 'justification',
            label: 'Justification (pest, disease or preventive)',
            type: 'text',
            required: false,
            aliases: ['justification', 'target pest', 'pest'],
          },
          {
            key: 'percent_seen',
            label: '% seen / expected problem',
            type: 'text',
            required: false,
            aliases: ['%seen', 'percent seen'],
          },
          {
            key: 'start_time',
            label: 'Start time',
            type: 'time',
            required: false,
            aliases: ['application start time', 'start time'],
          },
          {
            key: 'end_time',
            label: 'End time',
            type: 'time',
            required: false,
            aliases: ['application end time', 'end time'],
          },
          {
            key: 'active_ingredient',
            label: 'Active ingredient',
            type: 'text',
            required: false,
            aliases: ['active ingredient'],
          },
          {
            key: 'dosage',
            label: 'Dose per litre of water',
            type: 'number',
            required: false,
            aliases: ['dose of ppp/l of water', 'dose'],
            min: 0,
            max: 9999999,
          },
          {
            key: 'rate_per_ha',
            label: 'Rate of application per ha',
            type: 'number',
            required: false,
            aliases: ['rate of application/ha', 'rate'],
            min: 0,
            max: 999999999,
          },
          {
            key: 'unit_price',
            label: 'Unit price',
            type: 'number',
            required: false,
            aliases: ['price'],
            min: 0,
            max: 9999999999,
          },
          { key: 'cost', label: 'Cost', type: 'number', required: false, aliases: [], min: 0, max: 9999999999 },
          { key: 'uom', label: 'Unit', type: 'text', required: false, aliases: ['uom', 'unit'] },
          {
            key: 'total_quantity_applied',
            label: 'Total quantity applied (L)',
            type: 'number',
            required: false,
            aliases: ['total quatity applied ltr', 'total quantity applied', 'water volume'],
            min: 0,
            max: 9999999999,
          },
          { key: 'machinery', label: 'Machinery used', type: 'text', required: false, aliases: ['machinery'] },
          {
            key: 'phi_days',
            label: 'PHI (days)',
            type: 'int',
            required: false,
            aliases: ['pre-harvest interval phi days', 'phi days', 'phi'],
          },
          {
            key: 'clear_date',
            label: 'Clear to harvest date',
            type: 'date',
            required: false,
            aliases: ['clear to harvest date', 'clear date'],
          },
          {
            key: 'weather',
            label: 'Weather during application',
            type: 'text',
            required: false,
            aliases: ['weather during application', 'weather'],
          },
          {
            key: 'operator_name',
            label: 'Sprayer operator',
            type: 'text',
            required: false,
            aliases: ['equipment eg: sprayer operator', 'operator', 'sprayer operator'],
          },
          {
            key: 'verified_by',
            label: 'Authorized and verified by',
            type: 'text',
            required: false,
            aliases: ['application-*authorized and **verified by', 'authorized', 'verified by'],
          },
        ],
      },
      {
        key: 'pesticide_products',
        sameRecord: ['name'],
        label: 'PPP data sheet (product catalog)',
        description:
          'Plant protection products with active ingredient, PHI and intervals. Products already in the catalog are kept as they are.',
        needsField: false,
        fields: [
          {
            key: 'name',
            label: 'Product trade name',
            type: 'text',
            required: true,
            aliases: ['product trade name', 'trade name', 'product name', 'name of ppp', 'product'],
          },
          {
            key: 'active_ingredient',
            label: 'Active ingredient',
            type: 'text',
            required: false,
            aliases: ['active ingredient s', 'active ingredients', 'a i'],
          },
          {
            key: 'target_crops',
            label: 'Target crops',
            type: 'text',
            required: false,
            aliases: ['target crop s', 'target crops'],
          },
          {
            key: 'target_pests',
            label: 'Target diseases and pests',
            type: 'text',
            required: false,
            aliases: ['traget disease/pests', 'target disease/pests', 'target pests'],
          },
          { key: 'max_individual_dose', label: 'Maximum individual dose', type: 'text', required: false, aliases: [] },
          { key: 'max_total_dose', label: 'Maximum total dose', type: 'text', required: false, aliases: [] },
          {
            key: 'max_applications',
            label: 'Maximum number of applications',
            type: 'text',
            required: false,
            aliases: [],
          },
          {
            key: 'growth_stage',
            label: 'Time of application (growth stage)',
            type: 'text',
            required: false,
            aliases: ['growth stage'],
          },
          { key: 'spray_interval', label: 'Spray interval', type: 'text', required: false, aliases: [] },
          {
            key: 'phi',
            label: 'PHI',
            type: 'text',
            required: false,
            aliases: ['pre-harvest interval', 'phi days'],
            description: 'Text such as "3 days"; the number of days is kept for PHI checks',
          },
          {
            key: 're_entry_interval',
            label: 'Re-entry interval',
            type: 'text',
            required: false,
            aliases: ['re entry interval', 'rei'],
          },
          {
            key: 'bumble_bee_interval',
            label: 'Interval for bumble bees',
            type: 'text',
            required: false,
            aliases: ['bumble bees'],
          },
          {
            key: 'chemical_category',
            label: 'Chemical category',
            type: 'text',
            required: false,
            aliases: ['category', 'irac', 'frac'],
          },
          {
            key: 'has_label_msds',
            label: 'Label and MSDS available',
            type: 'flag',
            required: false,
            aliases: ['availability of label & msds', 'label msds'],
          },
        ],
      },
      {
        key: 'ecph',
        sameRecord: ['field_name', 'date', 'time'],
        label: 'EC & pH water only',
        description: 'Water per reading without valve values. Use the EC & pH record for valve readings.',
        needsField: true,
        fields: [
          {
            key: 'field_name',
            label: 'Field',
            type: 'text',
            required: true,
            aliases: [
              'field',
              'field id',
              'field name',
              'field name/id',
              'location',
              'nh location',
              'house',
              'nethouse',
              'greenhouse',
              'block',
              'farm code',
              'plot',
              'الحقل',
              'الموقع',
              'البيت',
              'رقم البيت',
            ],
          },
          { key: 'date', label: 'Date', type: 'date', required: true, aliases: ['date', 'التاريخ'] },
          { key: 'time', label: 'Time', type: 'time', required: false, aliases: ['time'] },
          {
            key: 'qty_of_water',
            label: 'Qty of water (m³)',
            type: 'number',
            required: false,
            aliases: ['qty of water m3', 'qty of water'],
          },
          { key: 'cycle', label: 'Cycle', type: 'int', required: false, aliases: ['cycles'] },
          {
            key: 'total_water_qty',
            label: 'Total water qty',
            type: 'number',
            required: false,
            aliases: ['total water qty'],
          },
          {
            key: 'crop_name',
            label: 'Crop',
            type: 'text',
            required: false,
            aliases: ['crop', 'product name', 'المحصول'],
          },
        ],
      },
    ];
    /* Roles as data (migration 229): one sample account per role, demo only, labelled Demo, never real people
       (<role>@demo.agrocloud.test / Demo12345). Their permissions follow the system role templates. */
    var ROLE_PERMS = {
      group_ceo: [
        'dashboard.executive',
        'dashboard.operations',
        'org.manage',
        'rbac.manage',
        'projects.manage',
        'users.invite',
        'assignments.manage',
        'audit.read',
        'records.read',
        'tasks.assign',
        'gis.read',
        'satellite.read',
        'reports.management',
      ],
      operations_manager: [
        'dashboard.operations',
        'assignments.manage',
        'audit.read',
        'records.read',
        'records.review',
        'tasks.assign',
        'tasks.review',
        'gis.read',
        'satellite.read',
        'reports.management',
      ],
      farm_administrator: [
        'dashboard.farm',
        'assignments.manage',
        'records.read',
        'records.submit',
        'records.review',
        'forms.irrigation',
        'forms.fertigation',
        'forms.harvest',
        'forms.crop_protection',
        'forms.planting',
        'tasks.assign',
        'tasks.review',
        'gis.read',
        'satellite.read',
        'reports.management',
      ],
      field_worker: [
        'dashboard.worker',
        'tasks.own',
        'records.submit',
        'forms.irrigation',
        'forms.fertigation',
        'forms.harvest',
        'forms.crop_protection',
        'forms.planting',
        'gis.read',
      ],
      irrigation_worker: ['dashboard.worker', 'tasks.own', 'records.submit', 'forms.irrigation'],
      harvest_worker: ['dashboard.worker', 'tasks.own', 'records.submit', 'forms.harvest'],
      fertigation_worker: ['dashboard.worker', 'tasks.own', 'records.submit', 'forms.fertigation'],
      gis_specialist: [
        'dashboard.gis',
        'gis.read',
        'gis.edit',
        'gis.validate',
        'gis.analysis',
        'satellite.read',
        'records.read',
        'reports.management',
      ],
    };
    var ROLE_META = {
      group_ceo: ['Group CEO', 'ceo', 'executive'],
      operations_manager: ['Operations Manager', 'operation_manager', 'operations'],
      farm_administrator: ['Farm Administrator', 'farm_manager', 'farm'],
      irrigation_worker: ['Irrigation Worker', 'worker', 'worker'],
      harvest_worker: ['Harvest Worker', 'worker', 'worker'],
      fertigation_worker: ['Fertigation Worker', 'worker', 'worker'],
      gis_specialist: ['GIS Specialist', 'gis_specialist', 'gis'],
    };
    var DEMO_ROLE_LOGIN = {
      gceo: 'group_ceo',
      operations: 'operations_manager',
      farm: 'farm_administrator',
      irrigation: 'irrigation_worker',
      harvest: 'harvest_worker',
      fertigation: 'fertigation_worker',
      gis: 'gis_specialist',
    };
    function roleUser(key) {
      var m = ROLE_META[key];
      return {
        id: 'u-role-' + key,
        name: 'Demo · ' + m[0],
        email: key.split('_')[0] + '@demo.agrocloud.test',
        role: m[1],
        organizationId: 'org1',
        demoRole: key,
      };
    }
    window.__AGRO_DEMO__ = true;
    var who = null;
    try {
      who = localStorage.getItem('agro_demo_user');
    } catch (e) {}
    if (who === 'ops') U = OPS;
    else if (who && ROLE_META[who]) U = roleUser(who);
    else if (who && who !== 'owner') {
      // an old demo@ session: signed out, the owner signs in with the password
      who = null;
      ['agro_demo_user', 'almaha_user', 'almaha_access_token', 'almaha_refresh_token'].forEach(function (k) {
        try {
          localStorage.removeItem(k);
        } catch (e) {}
      });
    }
    // First visit opens the landing page; after "Open the demo" or a sign-in the session is kept.
    if (who && (!localStorage.getItem('almaha_user') || localStorage.getItem('almaha_access_token') === 'demo-token')) {
      localStorage.setItem('almaha_user', JSON.stringify(U));
      localStorage.setItem('almaha_access_token', 'demo-token');
      localStorage.setItem('almaha_refresh_token', 'demo-refresh');
    }
  } catch (e) {}
  var ZONES = [
    ['AD', ['Default Site', 'Site 1', 'Site 2']],
    ['AF', ['Default Site', 'Site 2']],
    ['AL AIN', ['AL Ain']],
    ['AM', ['Default Site', 'Site 3']],
    ['BH', ['Site 3']],
    ['DB', ['Default Site', 'Site 3']],
    ['KE', ['Site 3']],
    ['MH', ['Default Site', 'Site 1']],
  ];
  /* The sample fields of MH · Site 1 carry their real Agro_Structures Farm_Code, so they link to their drawn shapes. */
  var REAL_CODES = {
    'GH-01': 'MH116',
    'GH-02': 'MH117',
    'NH-01': 'UOMAHNH001',
    'NH-02': 'UOMAHNH002',
    'NH-03': 'UOMAHNH003',
  };
  /* Their real Location_ID in the layer (read 21 Dec 2026). */
  var REAL_LOC = {
    MH116: 'AEMAHGH00383',
    MH117: 'AEMAHGH00384',
    UOMAHNH001: 'AEMAHNH00385',
    UOMAHNH002: 'AEMAHNH00389',
    UOMAHNH003: 'AEMAHNH00393',
  };
  /* Zone names given by the owner (ZONE_ID → name); the others keep their code until named in Zones & Sites. */
  // Names the owner gave (edited and approved): Al Adlah, Al Fou'ah, Al Maha for MAH01 (27 Dec 2026, was "Al Layyan")
  // and Bab Al Shams for BAS01 (30 Dec 2026, was "Al Selal/Madinat Latifa").
  var ZONE_NAMES = { AD: 'Al Adlah', AF: "Al Fou'ah", MH: 'Al Maha', MAH01: 'Al Maha', BAS01: 'Bab Al Shams' };
  var countries = [],
    sites = [],
    areas = [],
    fields = [];
  /* Field staff (demo sample people) for User Field Assignment. */
  var DEMO_STAFF = [
    { id: 'u-w1', name: 'Demo worker A', role: 'worker', email: 'worker.a@demo.test' },
    { id: 'u-w2', name: 'Demo scout B', role: 'scouter', email: 'scout.b@demo.test' },
    { id: 'u-w3', name: 'Demo agronomist C', role: 'agronomist', email: 'agronomist.c@demo.test' },
  ];
  /* People in User Management (demo samples): the field staff plus one farm (area) manager and one operations manager. */
  var DEMO_USERS = [
    { id: 'u-m1', name: 'Demo area manager', role: 'farm_manager', email: 'area.manager@demo.test' },
    { id: 'u-m2', name: 'Demo operations manager', role: 'operation_manager', email: 'ops.manager@demo.test' },
  ]
    .concat(DEMO_STAFF)
    .map(function (u) {
      return Object.assign({ isActive: true, lastLogin: null }, u);
    });
  /* AL AIN and BH were sample zones only; they are not in the Agro_Structures layer, so the demo no longer shows them
     (their index stays reserved so the other sample ids do not move). */
  var NOT_IN_LAYER = { 'AL AIN': 1, BH: 1 };
  /* Old ZONE_ID → the layer's Zone_Code (the zone key since migration 215). */
  var ZONE_CODE_OF = {
    MH: 'MAH01',
    AD: 'ADL01',
    AF: 'FOH01',
    AM: 'MSH01',
    DB: 'DCT01',
    KE: 'U4901',
    SBY: 'SBY01',
    UG: 'UGF01',
    SRB: 'ZBC01',
  };
  var ISO_COUNTRY = {
    ARE: 'UAE',
    SRB: 'Serbia',
    MAR: 'Morocco',
    MRT: 'Mauritania',
    ETH: 'Ethiopia',
    SAU: 'Saudi Arabia',
    TZA: 'Tanzania',
    SLE: 'Sierra Leone',
  };
  ZONES.forEach(function (z, zi) {
    if (NOT_IN_LAYER[z[0]]) return;
    var cid = 'c' + zi;
    countries.push({
      id: cid,
      name: ZONE_NAMES[z[0]] || z[0],
      code: z[0],
      zoneCode: ZONE_CODE_OF[z[0]] || null,
      country: 'UAE',
    });
    z[1].forEach(function (sn, si) {
      var sid = cid + 's' + si;
      sites.push({ id: sid, name: sn, countryId: cid, country_id: cid, location: z[0] });
      ['Greenhouse', 'Nethouse'].forEach(function (an, ai) {
        var aid = sid + 'a' + ai;
        areas.push({ id: aid, name: an, siteId: sid, site_id: sid, subtypeCode: ai ? 1001 : 1000 });
        for (var k = 1; k <= 3; k++) {
          var fid = aid + 'f' + k,
            nm = (ai ? 'NH-0' : 'GH-0') + k,
            code = z[0] + '-' + (si === z[1].length - 1 ? '' : 'S' + si + '-') + (ai ? 'NH' : 'GH') + '-0' + k;
          if (z[0] === 'MH' && sn === 'Site 1' && REAL_CODES[nm]) code = REAL_CODES[nm];
          fields.push({
            id: fid,
            name: nm,
            farmAreaId: aid,
            farm_area_id: aid,
            type: an,
            fieldType: an,
            subtypeCode: ai ? 1001 : 1000,
            area: 1.2,
            gis_zone_id: z[0],
            gis_farm_code: code,
            location_id: REAL_LOC[code] || null,
          });
        }
      });
    });
  });
  /* The country of a zone (demo): the layer's country zones by code, the UAE zones by name; else none (shown under "Other"). */
  function zoneCountry(code) {
    var m = {
      'UAE-NA': 'UAE',
      RS: 'Serbia',
      MA: 'Morocco',
      MR: 'Mauritania',
      ET: 'Ethiopia',
      SA: 'Saudi Arabia',
      TZ: 'Tanzania',
      SL: 'Sierra Leone',
    };
    if (m[code]) return m[code];
    return ZONES.some(function (z) {
      return z[0] === code;
    })
      ? 'UAE'
      : undefined;
  }
  /* Zones, sites, farm areas and fields created by "Import from ArcGIS" on this device. */
  var IMP_KEY = 'agro_demo_import_v6';
  (function () {
    var im = null;
    try {
      im = JSON.parse(localStorage.getItem(IMP_KEY) || 'null');
    } catch (e) {}
    if (!im) return;
    (im.countries || []).forEach(function (x) {
      if (!x.country) x.country = zoneCountry(x.code);
      if (ZONE_NAMES[x.code] && x.name === x.code) x.name = ZONE_NAMES[x.code];
      countries.push(x);
    });
    (im.sites || []).forEach(function (x) {
      sites.push(x);
    });
    (im.areas || []).forEach(function (x) {
      areas.push(x);
    });
    (im.fields || []).forEach(function (x) {
      fields.push(x);
    });
    var mv = im.moves || {},
      lc = im.loc || {},
      cd = im.cd || {};
    fields.forEach(function (f) {
      if (mv[f.id]) {
        f.farmAreaId = mv[f.id];
        f.farm_area_id = mv[f.id];
      }
      if (lc[f.id]) f.location_id = lc[f.id];
      if (cd[f.id] && !f.location_created_at) f.location_created_at = cd[f.id];
    });
    /* Sample rows the layer does not have (old "Default Site" fields and their sites) are dropped, as in the live system. */
    var hd = {};
    (im.hide || []).forEach(function (id) {
      hd[id] = 1;
    });
    [countries, sites, areas, fields].forEach(function (list) {
      for (var i = list.length - 1; i >= 0; i--) if (hd[list[i].id]) list.splice(i, 1);
    });
  })();
  var CROPS = ['Tomato', 'Cucumber', 'Pepper', 'Lettuce', 'Strawberry', 'Eggplant', 'Zucchini', 'Melon'];
  /* Owner, 31 Dec 2026: vegetables only under cover. UAE open fields (pivots, farm plots) grow Rhodes grass and
     alfalfa; date farms, date palms; open fields elsewhere carry no sample crop. */
  var OPEN_CROPS = ['Rhodes grass', 'Alfalfa'];
  function fieldTypeCode(f) {
    var loc = String((f && (f.location_id || f.locationId || f.gis_farm_code)) || '').toUpperCase();
    var m = /^[A-Z]{2}[A-Z0-9]{3}([A-Z]{2})\d/.exec(loc);
    return m ? m[1] : '';
  }
  function cropOf(f, i) {
    var t = fieldTypeCode(f),
      loc = String((f && (f.location_id || f.locationId)) || '').toUpperCase();
    if (t === 'PV' || t === 'FP') return loc.indexOf('AE') === 0 ? OPEN_CROPS[i % 2] : '';
    if (t === 'DF') return 'Date palm';
    return CROPS[i % CROPS.length];
  }
  var NAMES = ['GH-01', 'GH-02', 'GH-03', 'NH-01', 'NH-02', 'NH-03', 'GH-01', 'GH-02'];
  var ST = ['approved', 'pending', 'approved', 'rejected', 'approved', 'pending', 'approved', 'approved'];
  var ROWS = NAMES.map(function (n, i) {
    return {
      id: 'r' + (i + 1),
      name: n,
      code: 'C-' + (100 + i),
      title: 'Record ' + (i + 1),
      date: '2026-10-' + (20 + i),
      application_date: '2026-10-' + (20 + i),
      scouting_date: '2026-10-' + (18 + i),
      report_date: '2026-10-' + (18 + i),
      phi_end_date: '2026-10-' + (23 + i),
      created_at: '2026-10-' + (20 + i) + 'T08:00:00Z',
      updated_at: '2026-10-' + (20 + i) + 'T09:00:00Z',
      site_id: 'c7s1',
      siteId: 'c7s1',
      site_name: 'Site 1',
      field_id: 'c7s1a0f1',
      fieldId: 'c7s1a0f1',
      field_name: n,
      crop: CROPS[i],
      crop_name: CROPS[i],
      variety: 'Standard',
      quantity: 120 + i * 13,
      amount: 40 + i * 3,
      value: 12 + i,
      total: 300 + i * 20,
      product_name: ['Movento 150 OD', 'Actara 25 WG', 'Confidor'][i % 3],
      active_ingredient: 'Spirotetramat',
      total_quantity_applied: 7.5,
      cost: 1350 + i * 40,
      dosage: 0.5,
      rate_per_ha: 750,
      uom: 'L',
      phi_days: 3,
      operator_name: 'Ahmed Ali',
      approval_status: ST[i],
      status: ST[i],
      application_start_time: '06:30',
      application_end_time: '08:00',
      machinery_used: 'Sprayer 2000L',
      role: 'worker',
      email: 'user' + i + '@farm.test',
      ec_in: 2.1,
      ph_in: 6.1,
      ec_out: 2.6,
      ph_out: 6.4,
      drain: 28 + i,
      temperature: 30 + i,
      humidity: 50 + i,
      notes: 'Routine check',
      unit: 'kg',
      category: 'Fertilizer',
      is_active: true,
      count: i + 2,
      harvest_qty: 120 + i * 13,
      total_quantity: 120 + i * 13,
    };
  });
  /* The current season is 2026-2027 (from 1 Sep 2026); 2025-2026 is closed. */
  var SEASONS = [
    {
      id: 'season2',
      name: '2026-2027',
      status: 'open',
      start_date: '2026-09-01',
      end_date: '2027-08-31',
      startDate: '2026-09-01',
      endDate: '2027-08-31',
    },
    {
      id: 'season1',
      name: '2025-2026',
      status: 'closed',
      start_date: '2025-09-01',
      end_date: '2026-08-31',
      startDate: '2025-09-01',
      endDate: '2026-08-31',
    },
  ];
  var REPORT = {
    url: '',
    layer: {
      name: 'Agro_Structures',
      featureCount: 412,
      geometryType: 'esriGeometryPolygon',
      globalIdField: 'GlobalID',
      editable: false,
      fields: [
        'OBJECTID',
        'Location_ID',
        'ProjectCode',
        'Country',
        'ZONE_ID',
        'SITE',
        'Site_Code',
        'Farm_Code',
        'Farm_Name',
        'Structure_Type',
        'Category',
        'Status',
        'Area_ha',
        'Creation_Date',
        'Modified_Date',
        'GlobalID',
      ].map(function (n) {
        return {
          name: n,
          alias: n,
          type: n === 'OBJECTID' ? 'OID' : /_Date$/.test(n) ? 'Date' : n === 'GlobalID' ? 'GlobalID' : 'String',
        };
      }),
      types: [],
    },
    mapping: {
      locationId: 'Location_ID',
      globalId: 'GlobalID',
      zoneId: 'ZONE_ID',
      farmCode: 'Farm_Code',
      farmName: 'Farm_Name',
      site: 'SITE',
      siteCode: 'Site_Code',
      structureType: 'Structure_Type',
      creationDate: 'Creation_Date',
      editDate: 'Modified_Date',
    },
    keyRoles: [
      { role: 'locationId', label: 'Location ID (the land, never reused)', required: true },
      { role: 'globalId', label: 'Global ID (stable feature id)', required: true },
      { role: 'zoneId', label: 'Zone', required: true },
      { role: 'farmCode', label: 'Farm code', required: true },
      { role: 'farmName', label: 'Farm / structure name', required: false },
      { role: 'site', label: 'Site', required: false },
      { role: 'siteCode', label: 'Site code', required: false },
      { role: 'structureType', label: 'Structure type', required: false },
      { role: 'creationDate', label: 'Creation date', required: false },
      { role: 'editDate', label: 'Modified date', required: false },
    ],
    keys: {
      duplicates: [{ zone: 'DB', farmCode: 'DB-GH-07', count: 2 }],
      duplicateCount: 1,
      uniqueKeys: 409,
      uniqueLocations: 412,
      locationDuplicates: [],
      locationDuplicateCount: 0,
      missingLocation: 0,
      missingZone: 0,
      missingFarmCode: 0,
      notApplicableSiteCode: '3',
      zones: ZONES.map(function (z, i) {
        return { value: z[0], count: 60 - i * 5 };
      }),
      sites: [
        { value: '1 · Site 1', count: 220 },
        { value: '2 · Site 2', count: 120 },
        { value: '3 · Not Applicable', count: 72 },
      ],
      structureTypes: [
        { value: 'Greenhouse', count: 180 },
        { value: 'Nethouse', count: 120 },
        { value: 'Farm Plots', count: 70 },
        { value: 'PIVOT', count: 42 },
      ],
    },
    agroCloud: {
      matchedByGlobalId: 371,
      matchedByKey: 0,
      unmatched: 41,
      zonesOnlyInLayer: [],
      zonesOnlyInAgroCloud: [],
    },
    checks: [],
    ok: true,
    inspectedAt: new Date().toISOString(),
  };
  var CONN = [];
  var AICONV = [];
  var AIMSG = {};
  /* GIS configuration survives a reload: the connection, its last check, the plantation keys and codes. */
  var GIS_KEY = 'agro_demo_gis_v1';
  function gisSave() {
    try {
      localStorage.setItem(
        GIS_KEY,
        JSON.stringify({
          conn: CONN,
          url: REPORT.url,
          mapping: REPORT.mapping,
          plantKeys: window.__demoPlantKeys || null,
          plant: window.__demoPlant || null,
          profile: window.__demoPlantProfile || null,
          replaceOverlap: window.__demoReplaceOverlap || null,
        }),
      );
    } catch (e) {}
  }
  try {
    var gs = JSON.parse(localStorage.getItem(GIS_KEY) || 'null');
    if (gs) {
      if (Array.isArray(gs.conn)) CONN = gs.conn;
      if (gs.url) REPORT.url = gs.url;
      if (gs.mapping) REPORT.mapping = gs.mapping;
      if (gs.plantKeys) window.__demoPlantKeys = gs.plantKeys;
      if (Array.isArray(gs.plant)) window.__demoPlant = gs.plant;
      if (gs.profile) window.__demoPlantProfile = gs.profile;
      if (gs.replaceOverlap) window.__demoReplaceOverlap = gs.replaceOverlap;
    }
  } catch (e) {}
  // Demo chats survive a page reload (the chat id stays in the address).
  try {
    var aiSaved = JSON.parse(localStorage.getItem('agro_demo_ai') || 'null');
    if (aiSaved && Array.isArray(aiSaved.c) && aiSaved.m && typeof aiSaved.m === 'object') {
      AICONV = aiSaved.c;
      AIMSG = aiSaved.m;
    }
  } catch (e) {}
  function saveAi() {
    try {
      localStorage.setItem('agro_demo_ai', JSON.stringify({ c: AICONV.slice(0, 30), m: AIMSG }));
    } catch (e) {}
  }
  function ok(data, extra) {
    var o = { success: true, data: data };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }

  /* Map editor (/geo): shapes, KeyIDs, subtypes and history kept in this browser.
     MH · Site 1 starts with drawn greenhouse and nethouse fields; the rest is empty,
     ready to draw. Same rules as the server: valid, inside the parent, no overlap. */
  var GEO_KEY = 'agro_demo_geo_v2';
  try {
    localStorage.removeItem('agro_demo_geo_v1');
    localStorage.removeItem('agro_demo_import_v1');
  } catch (e) {}
  var GEO_SUB = [
    ['zone', 1, 'Region', 'منطقة', '#e8f2ec', '#165c3a'],
    ['site', 1, 'Farm site', 'موقع مزرعة', '#e8f2ec', '#1f7a4d'],
    ['site', 2, 'Nursery site', 'موقع مشتل', '#f1f7e8', '#4d7c0f'],
    ['site', 9, 'Default site', 'الموقع الافتراضي', '#f3f5f2', '#6b746e'],
    ['farm_area', 1000, 'Greenhouse', 'بيت محمي', '#ffffff', '#267300'],
    ['farm_area', 1001, 'Nethouse', 'بيت شبكي', '#e6f4ff', '#005ce6'],
    ['farm_area', 1002, 'Glasshouse', 'بيت زجاجي', '#eef6f6', '#2f7f7f'],
    ['farm_area', 1003, 'Retractable Roof Houses', 'بيت بسقف متحرك', '#f3ecff', '#6a3fb5'],
    ['farm_area', 1004, 'Cravo', 'كرافو', '#fdeee6', '#b5532a'],
    ['farm_area', 1005, 'Dates Farm', 'مزرعة نخيل', '#f6efdc', '#8a6d1d'],
    ['farm_area', 1006, 'PIVOT', 'محوري', '#e6ffd9', '#38a800'],
    ['farm_area', 1007, 'Farm Plots', 'قطع زراعية', '#fff4d6', '#a87000'],
    ['field', 1000, 'Greenhouse', 'بيت محمي', '#ffffff', '#267300'],
    ['field', 1001, 'Nethouse', 'بيت شبكي', '#e6f4ff', '#005ce6'],
    ['field', 1002, 'Glasshouse', 'بيت زجاجي', '#eef6f6', '#2f7f7f'],
    ['field', 1003, 'Retractable Roof Houses', 'بيت بسقف متحرك', '#f3ecff', '#6a3fb5'],
    ['field', 1004, 'Cravo', 'كرافو', '#fdeee6', '#b5532a'],
    ['field', 1005, 'Dates Farm', 'مزرعة نخيل', '#f6efdc', '#8a6d1d'],
    ['field', 1006, 'PIVOT', 'محوري', '#e6ffd9', '#38a800'],
    ['field', 1007, 'Farm Plots', 'قطع زراعية', '#fff4d6', '#a87000'],
  ].map(function (a, i) {
    return {
      class_key: a[0],
      code: a[1],
      name_en: a[2],
      name_ar: a[3],
      fill_color: a[4],
      line_color: a[5],
      sort_order: i,
    };
  });
  var GEO_DOM = [
    {
      key: 'irrigation_system',
      name_en: 'Irrigation system',
      name_ar: 'نظام الري',
      kind: 'coded',
      values: [
        ['drip', 'Drip', 'تنقيط'],
        ['sprinkler', 'Sprinkler', 'رش'],
        ['pivot', 'Centre pivot', 'محوري'],
        ['flood', 'Flood', 'غمر'],
        ['hydro', 'Hydroponic', 'زراعة مائية'],
      ],
    },
    {
      key: 'soil_type',
      name_en: 'Soil type',
      name_ar: 'نوع التربة',
      kind: 'coded',
      values: [
        ['sand', 'Sand', 'رملية'],
        ['loamy_sand', 'Loamy sand', 'رملية طميية'],
        ['loam', 'Loam', 'طميية'],
        ['clay', 'Clay', 'طينية'],
        ['substrate', 'Substrate', 'وسط زراعي'],
      ],
    },
    {
      key: 'status',
      name_en: 'Status',
      name_ar: 'الحالة',
      kind: 'coded',
      values: [
        ['active', 'Active', 'نشط'],
        ['fallow', 'Fallow', 'بور'],
        ['planned', 'Planned', 'مخطط'],
        ['retired', 'Retired', 'متوقف'],
      ],
    },
  ].map(function (d) {
    return {
      key: d.key,
      name_en: d.name_en,
      name_ar: d.name_ar,
      kind: d.kind,
      values: d.values.map(function (v, i) {
        return { domain_key: d.key, code: v[0], name_en: v[1], name_ar: v[2], sort_order: i };
      }),
    };
  });
  function geoRect(x, y, w, h) {
    return {
      type: 'MultiPolygon',
      coordinates: [
        [
          [
            [x, y],
            [x + w, y],
            [x + w, y + h],
            [x, y + h],
            [x, y],
          ],
        ],
      ],
    };
  }
  function geoStore() {
    var st = null;
    try {
      st = JSON.parse(localStorage.getItem(GEO_KEY) || 'null');
    } catch (e) {}
    if (st) return st;
    /* Starts empty: shapes come from drawing or from "Import from ArcGIS" (the real layer). */
    st = {};
    try {
      localStorage.setItem(GEO_KEY, JSON.stringify(st));
    } catch (e) {}
    return st;
  }

  function demoReport(p) {
    var ar = p.lang === 'ar',
      T = function (en, a) {
        return ar ? a : en;
      };
    var D = function (x) {
        return new Date(x + 'T00:00:00Z');
      },
      S = function (d) {
        return d.toISOString().slice(0, 10);
      },
      add = function (x, n) {
        var d = D(x);
        d.setUTCDate(d.getUTCDate() + n);
        return S(d);
      };
    var today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai' }).format(new Date()),
      per = ['day', 'week', 'month', 'season', 'year'].indexOf(p.period) >= 0 ? p.period : 'week',
      a = /^\d{4}-\d{2}-\d{2}$/.test(p.date || '') ? p.date : today,
      d = D(a),
      from,
      to;
    var MO = ar
      ? ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var dm = function (x) {
        var t = D(x);
        return t.getUTCDate() + ' ' + MO[t.getUTCMonth()];
      },
      rl = function (x, y) {
        return x === y ? dm(x) + ' ' + x.slice(0, 4) : dm(x) + ' – ' + dm(y) + ' ' + y.slice(0, 4);
      };
    if (per === 'day') {
      from = to = a;
    } else if (per === 'week') {
      from = add(a, -((d.getUTCDay() + 6) % 7));
      to = add(from, 6);
    } else if (per === 'month') {
      from = a.slice(0, 8) + '01';
      to = S(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)));
    } else if (per === 'season') {
      var y = d.getUTCMonth() >= 8 ? d.getUTCFullYear() : d.getUTCFullYear() - 1;
      from = y + '-09-01';
      to = y + 1 + '-08-31';
    } else {
      from = a.slice(0, 4) + '-01-01';
      to = a.slice(0, 4) + '-12-31';
    }
    var partial = to > today;
    if (partial) to = today;
    var days = Math.round((D(to) - D(from)) / 864e5) + 1;
    var cf =
        per === 'day' || per === 'week'
          ? add(from, -7)
          : per === 'month'
            ? S(new Date(Date.UTC(D(from).getUTCFullYear(), D(from).getUTCMonth() - 1, 1)))
            : S(new Date(Date.UTC(D(from).getUTCFullYear() - 1, D(from).getUTCMonth(), D(from).getUTCDate()))),
      ct = add(cf, days - 1);
    var plab =
        (per === 'month'
          ? MO[d.getUTCMonth()] + ' ' + d.getUTCFullYear()
          : per === 'season'
            ? T('Season ', 'موسم ') + from.slice(0, 4) + '–' + (+from.slice(0, 4) + 1)
            : per === 'year'
              ? from.slice(0, 4)
              : rl(from, to)) + (partial ? T(' (to date)', ' (حتى اليوم)') : ''),
      clab = rl(cf, ct);
    var rows =
      (
        body('/api/v1/harvests?site_id=' + (p.site_id || '') + '&start_date=' + cf + '&end_date=' + to, 'GET', null) ||
        {}
      ).data || [];
    var byF = {},
      daily = {},
      gr = { A: [0, 0], B: [0, 0] },
      nCur = 0;
    rows.forEach(function (h) {
      var cur = h.date >= from && h.date <= to,
        prv = h.date >= cf && h.date <= ct;
      if (!cur && !prv) return;
      var f = (byF[h.fieldId] = byF[h.fieldId] || {
        id: h.fieldId,
        field: h.fieldName,
        cur: 0,
        prev: 0,
        days: {},
        last: '',
      });
      if (cur) {
        f.cur += h.totalQuantity;
        f.days[h.date] = 1;
        if (h.date > f.last) f.last = h.date;
        daily[h.date] = (daily[h.date] || 0) + h.totalQuantity;
        nCur++;
      } else f.prev += h.totalQuantity;
      (h.varieties || []).forEach(function (v) {
        var g = v.grade === 'A' ? 'A' : 'B';
        gr[g][cur ? 0 : 1] += v.quantity;
      });
    });
    var fl = Object.keys(byF)
      .map(function (k) {
        var f = byF[k],
          fo =
            fields.filter(function (x) {
              return x.id === k;
            })[0] || {};
        f.crop = cropOf(fo, fields.indexOf(fo)) || '';
        f.ndays = Object.keys(f.days).length;
        return f;
      })
      .sort(function (x, y) {
        return y.cur - x.cur;
      });
    var pc = function (c, pv) {
        return pv ? Math.round(((c - pv) / pv) * 1000) / 10 : null;
      },
      fmt = function (n) {
        return Math.round(n).toLocaleString('en-US');
      },
      sg = function (n) {
        return n == null ? '' : (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(n) + '%';
      };
    var cur = fl.reduce(function (s, f) {
        return s + f.cur;
      }, 0),
      prev = fl.reduce(function (s, f) {
        return s + f.prev;
      }, 0),
      fc = fl.filter(function (f) {
        return f.cur > 0;
      }).length,
      fp = fl.filter(function (f) {
        return f.prev > 0;
      }).length,
      dn = Object.keys(daily).length;
    var gc = gr.A[0] + gr.B[0],
      gp = gr.A[1] + gr.B[1],
      as = gc ? (gr.A[0] / gc) * 100 : null,
      ap = gp ? (gr.A[1] / gp) * 100 : null;
    var F = [];
    fl.filter(function (f) {
      return f.prev >= 100 && f.cur > 0 && f.cur < f.prev * 0.8;
    })
      .sort(function (x, y) {
        return y.prev - y.cur - (x.prev - x.cur);
      })
      .slice(0, 4)
      .forEach(function (f) {
        var c = pc(f.cur, f.prev);
        F.push({
          level: f.cur < f.prev * 0.5 ? 'act' : 'watch',
          title: T(
            f.field + ' harvest down ' + sg(c).replace('−', ''),
            'انخفاض حصاد ' + f.field + ' بنسبة ' + sg(c).replace('−', ''),
          ),
          where: f.field + (f.crop ? ' · ' + f.crop : ''),
          evidence: T(
            fmt(f.cur) + ' kg against ' + fmt(f.prev) + ' kg in the previous period.',
            fmt(f.cur) + ' كغ مقابل ' + fmt(f.prev) + ' كغ في الفترة السابقة.',
          ),
          action: T(
            'Check scouting, sprays and irrigation on this field for the same days, and whether all picking was entered.',
            'راجع الرصد والرش والري لهذا الحقل في نفس الأيام، وتأكد أن كل القطف مُدخل.',
          ),
        });
      });
    var stop = fl.filter(function (f) {
      return f.prev >= 100 && f.cur === 0;
    });
    if (stop.length)
      F.push({
        level: 'watch',
        title: T(stop.length + ' field(s) with no harvest entered this period', stop.length + ' حقل بدون حصاد مُدخل'),
        where: stop
          .slice(0, 6)
          .map(function (f) {
            return f.field;
          })
          .join(', '),
        evidence: T(
          'They gave ' +
            fmt(
              stop.reduce(function (s, f) {
                return s + f.prev;
              }, 0),
            ) +
            ' kg in the previous period.',
          'أعطت ' +
            fmt(
              stop.reduce(function (s, f) {
                return s + f.prev;
              }, 0),
            ) +
            ' كغ في الفترة السابقة.',
        ),
        action: T(
          'Confirm whether these fields were harvested and not entered, or have finished their crop.',
          'تأكد هل حُصدت ولم تُدخل أم انتهى محصولها.',
        ),
      });
    if (as != null && ap != null && ap - as >= 10)
      F.push({
        level: 'watch',
        title: T(
          'Grade A share fell from ' + Math.round(ap) + '% to ' + Math.round(as) + '%',
          'انخفضت نسبة الدرجة A من ' + Math.round(ap) + '% إلى ' + Math.round(as) + '%',
        ),
        action: T('Look at picking stage and handling.', 'راجع مرحلة القطف والتداول.'),
      });
    var ch = pc(cur, prev);
    if (ch != null && ch >= 10)
      F.push({
        level: 'good',
        title: T('Harvest up ' + sg(ch) + ' on the previous period', 'الحصاد أعلى بـ ' + sg(ch)),
        evidence: T(fmt(cur) + ' kg against ' + fmt(prev) + ' kg.', fmt(cur) + ' كغ مقابل ' + fmt(prev) + ' كغ.'),
      });
    else if (ch != null && ch <= -10)
      F.push({
        level: 'watch',
        title: T(
          'Harvest down ' + sg(ch).replace('−', '') + ' on the previous period',
          'الحصاد أقل بـ ' + sg(ch).replace('−', ''),
        ),
        evidence: T(fmt(cur) + ' kg against ' + fmt(prev) + ' kg.', fmt(cur) + ' كغ مقابل ' + fmt(prev) + ' كغ.'),
      });
    if (!nCur)
      F.push({ level: 'info', title: T('No harvest entries in this period', 'لا توجد إدخالات حصاد في هذه الفترة') });
    var ord = { act: 0, watch: 1, info: 2, good: 3 };
    F.sort(function (x, y) {
      return ord[x.level] - ord[y.level];
    });
    var secs = [];
    var dl = Object.keys(daily)
      .sort()
      .map(function (k) {
        return { date: k, kg: daily[k] };
      });
    if (dl.length > 1)
      secs.push({
        kind: 'chart',
        title: T('Harvest per day', 'الحصاد لكل يوم'),
        type: 'bar',
        x: 'date',
        unit: 'kg',
        series: [{ key: 'kg', label: 'kg' }],
        rows: dl,
      });
    var st = geoStore(),
      feats = [],
      pv = {},
      cv = {},
      chg = {},
      vals = [];
    fields.forEach(function (f) {
      var g = (st[f.id] || {}).geometry;
      var ar0 = areas.filter(function (x) {
        return x.id === f.farmAreaId;
      })[0];
      if (!g || (p.site_id && (!ar0 || ar0.siteId !== p.site_id))) return;
      var nm = String(f.name || '');
      feats.push({
        id: f.id,
        name: nm,
        type: /^GH/i.test(nm)
          ? 'Greenhouse'
          : /^NH/i.test(nm)
            ? 'Nethouse'
            : /PIVOT/i.test(nm)
              ? 'PIVOT'
              : 'Farm Plots',
        geometry: g,
      });
      var ha = Math.max(0.05, geoArea(g) || 0.5),
        r = byF[f.id];
      pv[f.id] = r && r.prev ? Math.round((r.prev / 1000 / ha) * 100) / 100 : null;
      cv[f.id] = r && r.cur ? Math.round((r.cur / 1000 / ha) * 100) / 100 : null;
      chg[f.id] = r ? pc(r.cur, r.prev) : null;
      if (pv[f.id]) vals.push(pv[f.id]);
      if (cv[f.id]) vals.push(cv[f.id]);
    });
    if (feats.length) {
      var mx = Math.max.apply(null, vals.concat([0])),
        raw = mx / 7 || 1,
        pw = Math.pow(10, Math.floor(Math.log10(raw))),
        stp = [1, 2, 2.5, 5, 10]
          .map(function (m) {
            return m * pw;
          })
          .filter(function (x) {
            return x >= raw;
          })[0];
      secs.push({
        kind: 'map',
        title: T('Yield by field', 'الإنتاجية حسب الحقل'),
        metric: T('Yield', 'الإنتاجية'),
        unit: 't/ha',
        features: feats,
        periods: [
          { label: clab, values: pv },
          { label: plab, values: cv },
        ],
        breaks: [1, 2, 3, 4, 5, 6].map(function (i) {
          return Math.round(stp * i * 1000) / 1000;
        }),
        change: chg,
      });
    }
    secs.push({
      kind: 'table',
      title: T('By field', 'حسب الحقل'),
      columns: [
        { key: 'field', label: T('Field', 'الحقل') },
        { key: 'crop', label: T('Crop', 'المحصول') },
        { key: 'cur', label: T('Harvest (kg)', 'الحصاد (كغ)'), type: 'number' },
        { key: 'prev', label: T('Previous (kg)', 'السابقة (كغ)'), type: 'number' },
        { key: 'change', label: T('Change', 'التغيّر'), type: 'percent' },
        { key: 'days', label: T('Days', 'أيام'), type: 'number' },
        { key: 'last_date', label: T('Last harvest', 'آخر حصاد'), type: 'date' },
      ],
      rows: fl.map(function (f) {
        return {
          field: f.field,
          crop: f.crop,
          cur: f.cur,
          prev: f.prev,
          change: pc(f.cur, f.prev),
          days: f.ndays,
          last_date: f.last,
        };
      }),
      total: { field: T('Total', 'الإجمالي'), cur: cur, prev: prev, change: ch, days: dn },
    });
    var byC = {};
    fl.forEach(function (f) {
      var c = (byC[f.crop] = byC[f.crop] || { crop: f.crop, cur: 0, prev: 0, fields: 0 });
      c.cur += f.cur;
      c.prev += f.prev;
      if (f.cur) c.fields++;
    });
    secs.push({
      kind: 'table',
      title: T('By crop', 'حسب المحصول'),
      columns: [
        { key: 'crop', label: T('Crop', 'المحصول') },
        { key: 'fields', label: T('Fields', 'الحقول'), type: 'number' },
        { key: 'cur', label: T('Harvest (kg)', 'الحصاد (كغ)'), type: 'number' },
        { key: 'prev', label: T('Previous (kg)', 'السابقة (كغ)'), type: 'number' },
        { key: 'change', label: T('Change', 'التغيّر'), type: 'percent' },
        { key: 'share', label: T('Share', 'الحصة'), type: 'percent', digits: 1 },
      ],
      rows: Object.keys(byC)
        .map(function (k) {
          var c = byC[k];
          return {
            crop: c.crop,
            fields: c.fields,
            cur: c.cur,
            prev: c.prev,
            change: pc(c.cur, c.prev),
            share: cur ? (c.cur / cur) * 100 : null,
          };
        })
        .sort(function (x, y) {
          return y.cur - x.cur;
        }),
      total: { crop: T('Total', 'الإجمالي'), fields: fc, cur: cur, prev: prev, change: ch, share: 100 },
    });
    var titles = {
      day: ['Daily harvest report', 'تقرير الحصاد اليومي'],
      week: ['Weekly harvest report', 'تقرير الحصاد الأسبوعي'],
      month: ['Monthly harvest report', 'تقرير الحصاد الشهري'],
      season: ['Season harvest report', 'تقرير حصاد الموسم'],
      year: ['Annual harvest report', 'تقرير الحصاد السنوي'],
    };
    var site = sites.filter(function (x) {
        return x.id === p.site_id;
      })[0],
      zone =
        site &&
        countries.filter(function (c) {
          return c.id === site.countryId;
        })[0];
    var top = fl[0];
    return {
      kind: 'report',
      report: 'harvest',
      lang: ar ? 'ar' : 'en',
      title: T(titles[per][0], titles[per][1]),
      scope: site ? (zone && zone.code ? zone.code + ' · ' : '') + site.name : T('All your sites', 'كل مواقعك'),
      period: { kind: per, from: from, to: to, label: plab, partial: partial, days: days },
      compare: { kind: per, from: cf, to: ct, label: clab, partial: false, days: days },
      generated_at: new Date().toISOString(),
      generated_by: 'Demo Manager',
      summary: nCur
        ? [
            T(
              fmt(cur) +
                ' kg harvested from ' +
                fc +
                ' fields on ' +
                dn +
                ' days' +
                (ch != null ? ', ' + sg(ch) + ' on ' + clab : '') +
                '.',
              'حُصد ' +
                fmt(cur) +
                ' كغ من ' +
                fc +
                ' حقل في ' +
                dn +
                ' يوم' +
                (ch != null ? '، ' + sg(ch) + ' مقارنة بـ ' + clab : '') +
                '.',
            ),
          ]
            .concat(
              top
                ? [
                    T(
                      top.field + ' gave the most: ' + fmt(top.cur) + ' kg.',
                      'أعلى حقل ' + top.field + ': ' + fmt(top.cur) + ' كغ.',
                    ),
                  ]
                : [],
            )
            .concat([
              T(
                F.filter(function (f) {
                  return f.level === 'act';
                }).length +
                  ' to act on, ' +
                  F.filter(function (f) {
                    return f.level === 'watch';
                  }).length +
                  ' to watch.',
                F.filter(function (f) {
                  return f.level === 'act';
                }).length +
                  ' تحتاج إجراء، و' +
                  F.filter(function (f) {
                    return f.level === 'watch';
                  }).length +
                  ' للمتابعة.',
              ),
            ])
        : [T('No harvest was entered for ' + plab + '.', 'لم يُدخل أي حصاد في ' + plab + '.')],
      kpis: [
        { label: T('Harvest', 'الحصاد'), value: cur, unit: 'kg', prev: prev, change: ch, better: 'up' },
        { label: T('Fields harvested', 'حقول محصودة'), value: fc, prev: fp, change: pc(fc, fp), better: 'up' },
        {
          label: T('Average per harvest day', 'المتوسط لكل يوم حصاد'),
          value: dn ? cur / dn : null,
          unit: 'kg',
          better: 'up',
        },
        {
          label: T('Grade A share', 'نسبة الدرجة A'),
          value: as,
          unit: '%',
          prev: ap,
          change: as != null && ap != null ? Math.round((as - ap) * 10) / 10 : null,
          better: 'up',
          digits: 1,
        },
      ],
      findings: F,
      sections: secs,
      notes: [T('Compared with ' + clab + ', the same number of days.', 'المقارنة مع ' + clab + ' بنفس عدد الأيام.')]
        .concat(
          partial
            ? [T('The period is still running; figures are to date.', 'الفترة ما زالت جارية؛ الأرقام حتى اليوم.')]
            : [],
        )
        .concat([
          T(
            'Demo: harvest figures are samples; field shapes are the real Agro_Structures layer.',
            'تجريبي: أرقام الحصاد عينات، وأشكال الحقول من طبقة Agro_Structures الحقيقية.',
          ),
        ]),
      sources: [
        {
          form_id: '7c774b7b-8363-5887-b013-736ed63651b8',
          form_key: 'harvest.entry',
          title_en: 'Harvest Entry',
          title_ar: 'إدخال الحصاد',
        },
      ],
    };
  }
  function geoSave(st) {
    try {
      localStorage.setItem(GEO_KEY, JSON.stringify(st));
    } catch (e) {}
  }
  function geoFieldKey(z, fc) {
    z = String(z).trim().toUpperCase().replace(/\s+/g, '-');
    fc = String(fc).trim().toUpperCase().replace(/\s+/g, '-');
    return (fc.indexOf(z + '-') === 0 ? fc : z + '-' + fc).slice(0, 40);
  }
  function geoKeys() {
    var k = {};
    countries.forEach(function (c) {
      k[c.id] = String(c.zoneCode || c.code).replace(/\s+/g, '');
    });
    countries.forEach(function (c) {
      sites
        .filter(function (x) {
          return x.countryId === c.id;
        })
        .forEach(function (x, i) {
          k[x.id] = k[c.id] + '-S' + ('0' + (i + 1)).slice(-2);
          var fn = 0;
          areas
            .filter(function (a) {
              return a.siteId === x.id;
            })
            .forEach(function (a, ai) {
              k[a.id] = k[x.id] + '-A' + ('0' + (ai + 1)).slice(-2);
              fields
                .filter(function (f) {
                  return f.farmAreaId === a.id;
                })
                .forEach(function (f) {
                  fn++;
                  k[f.id] =
                    f.gis_zone_id && f.gis_farm_code
                      ? geoFieldKey(f.gis_zone_id, f.gis_farm_code)
                      : k[x.id] + '-F' + ('00' + fn).slice(-3);
                });
            });
        });
    });
    return k;
  }
  function geoArea(g) {
    if (!g) return null;
    var R = 6378137,
      tot = 0;
    (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).forEach(function (poly) {
      poly.forEach(function (ring, ri) {
        var a = 0;
        for (var i = 0; i < ring.length - 1; i++) {
          var p1 = ring[i],
            p2 = ring[i + 1];
          a +=
            (((p2[0] - p1[0]) * Math.PI) / 180) *
            (2 + Math.sin((p1[1] * Math.PI) / 180) + Math.sin((p2[1] * Math.PI) / 180));
        }
        a = Math.abs((a * R * R) / 2);
        tot += ri ? -a : a;
      });
    });
    return Math.round((tot / 10000) * 10000) / 10000;
  }
  function geoBBox(g) {
    var b = [180, 90, -180, -90];
    (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).forEach(function (p) {
      p[0].forEach(function (c) {
        b[0] = Math.min(b[0], c[0]);
        b[1] = Math.min(b[1], c[1]);
        b[2] = Math.max(b[2], c[0]);
        b[3] = Math.max(b[3], c[1]);
      });
    });
    return b;
  }
  function geoItems() {
    var st = geoStore(),
      k = geoKeys();
    function item(r, parent) {
      var e = st[r.id] || {};
      return {
        id: r.id,
        name: r.name,
        key_id: k[r.id],
        subtype_code: e.subtype || null,
        parent_id: parent,
        geometry: e.geometry || null,
        area_ha: geoArea(e.geometry),
        geom_updated_at: e.at || null,
        geom_source: e.src || null,
      };
    }
    return {
      zones: countries.map(function (c) {
        return item(c, null);
      }),
      sites: sites.map(function (x) {
        return item(x, x.countryId);
      }),
      farm_areas: areas.map(function (a) {
        return item(a, a.siteId);
      }),
      fields: fields.map(function (f) {
        return item(f, f.farmAreaId);
      }),
    };
  }
  function geoValidate(cls, id, g) {
    var L = geoItems(),
      issues = [],
      area = geoArea(g);
    var list = cls === 'zone' ? L.zones : cls === 'site' ? L.sites : cls === 'farm_area' ? L.farm_areas : L.fields;
    var me = list.filter(function (x) {
      return x.id === id;
    })[0];
    if (!me) return { ok: false, issues: [{ code: 'invalid', message: 'Not found' }], area_ha: null };
    if (!area || area <= 0) issues.push({ code: 'too_small', message: 'The shape has no area.' });
    var plist = cls === 'site' ? L.zones : cls === 'farm_area' ? L.sites : cls === 'field' ? L.farm_areas : [];
    var par = plist.filter(function (x) {
      return x.id === me.parent_id;
    })[0];
    var b = geoBBox(g),
      eps = 0.00005;
    if (par && par.geometry) {
      var pb = geoBBox(par.geometry);
      if (b[0] < pb[0] - eps || b[1] < pb[1] - eps || b[2] > pb[2] + eps || b[3] > pb[3] + eps)
        issues.push({
          code: 'outside_parent',
          message: 'Part of the shape lies outside ' + par.key_id + '.',
          keys: [par.key_id],
        });
    }
    var sib = list.filter(function (x) {
      return (
        x.id !== id &&
        x.geometry &&
        (cls === 'field'
          ? (function () {
              var a1 = L.farm_areas.filter(function (a) {
                  return a.id === x.parent_id;
                })[0],
                a2 = L.farm_areas.filter(function (a) {
                  return a.id === me.parent_id;
                })[0];
              return a1 && a2 && a1.parent_id === a2.parent_id;
            })()
          : x.parent_id === me.parent_id)
      );
    });
    var hits = sib.filter(function (x) {
      var ob = geoBBox(x.geometry);
      var w = Math.min(b[2], ob[2]) - Math.max(b[0], ob[0]),
        h = Math.min(b[3], ob[3]) - Math.max(b[1], ob[1]);
      return w > eps && h > eps;
    });
    if (hits.length)
      issues.push({
        code: 'overlap',
        message:
          'Overlaps ' +
          hits
            .map(function (x) {
              return x.key_id;
            })
            .join(', ') +
          '.',
        keys: hits.map(function (x) {
          return x.key_id;
        }),
      });
    return { ok: !issues.length, issues: issues, area_ha: area };
  }
  /* Demo plantation codes (sample data, labelled DEMO-) on demo locations (on their real Location_ID). */
  function demoPlantSave() {
    try {
      localStorage.setItem('agro_demo_plant_v2', JSON.stringify(window.__demoPlant));
    } catch (e) {}
  }
  /* Cell edits of the structures layer (migration 212 in the real system), kept in this browser. */
  function demoFeatEdits() {
    try {
      return JSON.parse(localStorage.getItem('agro_demo_feat_edits_v1') || '{}') || {};
    } catch (e) {
      return {};
    }
  }
  function demoApplyEdits(attrs, ext) {
    var e = demoFeatEdits()[String(ext)];
    if (!e) return attrs;
    var a = Object.assign({}, attrs);
    for (var k in e) a[k] = e[k].value;
    return a;
  }
  var DEMO_LOCKED =
    /^(objectid|fid|oid|globalid|shape(__|_)?(area|length|len)|shape|created_user|created_date|last_edited_user|last_edited_date|creationdate|creator|editdate|editor|location_id)$/i;
  function demoPlantList() {
    if (!window.__demoPlant) {
      try {
        window.__demoPlant = JSON.parse(localStorage.getItem('agro_demo_plant_v2') || 'null');
      } catch (e) {
        window.__demoPlant = null;
      }
    }
    if (!window.__demoPlant)
      window.__demoPlant = [
        {
          id: 'dp1',
          plantation_code: 'DEMO-2425-0112',
          location_id: 'AEMAHNH00397',
          season: '2024-25',
          status: 'closed',
          opened_on: '2024-09-01',
          closed_on: '2025-05-30',
          source: 'sage',
          crop_id: 'crop0',
          crop_name: 'Tomato',
          variety_name: 'Plum',
        },
        {
          id: 'dp2',
          plantation_code: 'DEMO-2526-0087',
          location_id: 'AEMAHNH00397',
          season: '2025-26',
          status: 'closed',
          opened_on: '2025-09-01',
          closed_on: '2026-01-15',
          source: 'sage',
          crop_id: 'crop1',
          crop_name: 'Cucumber',
          variety_name: 'Mini',
        },
        {
          id: 'dp3',
          plantation_code: 'DEMO-2526-0143',
          location_id: 'AEMAHNH00397',
          season: '2025-26',
          status: 'open',
          opened_on: '2026-01-16',
          closed_on: null,
          source: 'sage',
          crop_id: 'crop0',
          crop_name: 'Tomato',
          variety_name: 'Cherry',
        },
      ];
    return window.__demoPlant.concat(demoSeasonPlant());
  }
  /* Demo samples: every other field with a Location_ID has one open 2026-27 plantation (DEMO-2627-…), so the
     forms, records and review show a plantation everywhere in a presentation. */
  var demoSeasonCache = { n: -1, list: [] };
  function demoSeasonPlant() {
    if (demoSeasonCache.n === fields.length) return demoSeasonCache.list;
    var own = {};
    (window.__demoPlant || []).forEach(function (p) {
      own[String(p.location_id || '').toUpperCase()] = 1;
    });
    var list = [];
    fields.forEach(function (f, i) {
      var loc = f.location_id || f.locationId || f.gis_farm_code;
      if (!loc || own[String(loc).toUpperCase()]) return;
      var cn = cropOf(f, i);
      list.push({
        id: 'dps' + i,
        plantation_code: 'DEMO-2627-' + String(1000 + i).slice(-4),
        location_id: loc,
        season: '2026-27',
        status: 'open',
        opened_on: '2026-09-01',
        closed_on: null,
        source: 'demo',
        crop_id: cn ? 'crop-' + cn.toLowerCase().replace(/\s+/g, '-') : null,
        crop_name: cn || null,
        variety_name: cn ? 'Standard' : null,
      });
    });
    demoSeasonCache = { n: fields.length, list: list };
    return list;
  }
  var demoPlantIdx = { n: -1, by: {} };
  function demoPlantOn(loc, day) {
    if (!loc) return null;
    var all = demoPlantList();
    if (demoPlantIdx.n !== all.length) {
      var by = {};
      all.forEach(function (p) {
        var k = String(p.location_id || '').toUpperCase();
        (by[k] = by[k] || []).push(p);
      });
      demoPlantIdx = { n: all.length, by: by };
    }
    var o = (demoPlantIdx.by[String(loc).toUpperCase()] || []).filter(function (p) {
      return (!p.opened_on || p.opened_on <= day) && (!p.closed_on || p.closed_on >= day);
    });
    return o.length === 1 ? o[0].plantation_code : null;
  }
  function demoLocations(fc, url) {
    var q = {};
    (url.split('?')[1] || '').split('&').forEach(function (p) {
      var kv = p.split('=');
      if (kv[0]) q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
    });
    var PL = demoPlantList(),
      by = {},
      seen = {},
      path = url
        .replace(/^https?:\/\/[^/]+/, '')
        .replace(/^.*\/api\/v1/, '')
        .split('?')[0];
    PL.forEach(function (p) {
      var k = String(p.location_id || '').toUpperCase();
      if (!by[k]) by[k] = [];
      by[k].push(p);
    });
    var all = [];
    ((fc && fc.features) || []).forEach(function (f) {
      var pr = f.properties || {},
        id = pr.Location_ID || pr.Farm_Code;
      if (!id || seen[String(id).toUpperCase()]) return;
      seen[String(id).toUpperCase()] = 1;
      var ps = by[String(id).toUpperCase()] || [],
        open = ps.filter(function (p) {
          return p.status === 'open';
        });
      all.push({
        location_id: String(id),
        field_name: pr.Farm_Name || null,
        structure: STRUCT_NAME[pr.Structure_Type] || null,
        area_ha: pr.Area_ha != null ? Number(pr.Area_ha) : null,
        plantations: ps.length,
        open_code: open[0] ? open[0].plantation_code : null,
        open_count: open.length,
        status: open.length ? 'open' : ps.length ? 'closed' : 'none',
        _g: f.geometry,
      });
    });
    all.sort(function (a, b) {
      return a.location_id < b.location_id ? -1 : 1;
    });
    if (path === '/plantations/locations/rollout' || path === '/plantations/locations/link-all') {
      var fs = (fc && fc.features) || [],
        noId = fs.filter(function (f) {
          var pr = f.properties || {};
          return !(pr.Location_ID || pr.Farm_Code);
        }),
        sm = {
          fields: fs.length,
          withLocation: fs.length - noId.length,
          withoutLocation: noId.slice(0, 50).map(function (f) {
            return (f.properties || {}).Farm_Name || 'OID' + ((f.properties || {}).OBJECTID || '');
          }),
          shared: [],
          locations: all.length,
          oneOpen: all.filter(function (x) {
            return x.open_count === 1;
          }).length,
          severalOpen: all.filter(function (x) {
            return x.open_count > 1;
          }).length,
          noPlantation: all.filter(function (x) {
            return !x.open_count;
          }).length,
        };
      return path === '/plantations/locations/rollout'
        ? sm
        : {
            layers: [
              {
                layerId: 'demo-struct',
                name: 'Agro_Structures',
                linked: sm.withLocation,
                created: 0,
                unmatched: noId.length,
                stamped: sm.withLocation,
                conflicts: [],
              },
            ],
            records: [],
            summary: sm,
          };
    }
    var ck = path.match(/^\/plantations\/locations\/([^/]+)\/check$/);
    if (ck) {
      var cid = decodeURIComponent(ck[1]).toUpperCase(),
        hit = all.filter(function (x) {
          return x.location_id.toUpperCase() === cid;
        }),
        c0 = CONN.filter(function (c) {
          return c.id !== 'layer77';
        })[0],
        lk = !!(c0 && c0.linked_features),
        ps = by[cid] || [],
        op = ps.filter(function (p) {
          return p.status === 'open';
        });
      var st = [
        {
          key: 'feature',
          label: 'Feature in the structures layer',
          status: hit.length === 1 ? 'ok' : 'error',
          detail:
            hit.length === 1
              ? 'Agro_Structures (copy)'
              : hit.length
                ? hit.length + ' features share it'
                : 'not in the layer',
        },
        {
          key: 'field',
          label: 'Field with this Location_ID',
          status: lk && hit.length ? 'ok' : 'error',
          detail:
            lk && hit.length ? (hit[0].field_name || 'field') + ' · linked to the feature' : 'no field yet: run Sync',
        },
        { key: 'versions', label: 'Shape history', status: 'warn', detail: 'kept on the server (not in this demo)' },
        {
          key: 'plantation',
          label: 'Plantation codes',
          status: op.length === 1 ? 'ok' : 'warn',
          detail: ps.length
            ? ps.length +
              ' codes · open: ' +
              (op
                .map(function (p) {
                  return p.plantation_code;
                })
                .join(', ') || 'none')
            : 'no code yet',
        },
        { key: 'records', label: 'Form records', status: 'ok', detail: '0 records (demo)' },
      ];
      return {
        locationId: ck[1],
        status: st.some(function (x) {
          return x.status === 'error';
        })
          ? 'error'
          : st.some(function (x) {
                return x.status === 'warn';
              })
            ? 'warn'
            : 'ok',
        steps: st,
        forms: [],
      };
    }
    var m = path.match(/^\/plantations\/locations\/([^/]+)$/);
    if (m && m[1] !== 'shapes') {
      var id = decodeURIComponent(m[1]).toUpperCase(),
        h = all.filter(function (x) {
          return x.location_id.toUpperCase() === id;
        })[0] || { location_id: decodeURIComponent(m[1]) };
      var hh = {};
      for (var k in h) if (k !== '_g') hh[k] = h[k];
      return {
        location: hh,
        plantations: (by[id] || []).slice().sort(function (a, b) {
          return String(a.opened_on).localeCompare(String(b.opened_on));
        }),
        records: [],
        versions: [],
        lineage: [],
      };
    }
    var qq = (q.q || '').toUpperCase(),
      rows = all.filter(function (x) {
        return (
          (!qq ||
            x.location_id.toUpperCase().indexOf(qq) >= 0 ||
            String(x.field_name || '')
              .toUpperCase()
              .indexOf(qq) >= 0) &&
          (q.filter === 'open' ? x.status === 'open' : q.filter === 'empty' ? x.status === 'none' : true)
        );
      });
    if (path === '/plantations/locations/shapes')
      return {
        type: 'FeatureCollection',
        features: rows
          .filter(function (x) {
            return x._g;
          })
          .map(function (x) {
            return {
              type: 'Feature',
              geometry: x._g,
              properties: { id: x.location_id, status: x.status, open_code: x.open_code },
            };
          }),
      };
    var lim = Number(q.limit) || 50,
      off = Number(q.offset) || 0;
    return {
      rows: rows.slice(off, off + lim).map(function (x) {
        var o = {};
        for (var k in x) if (k !== '_g') o[k] = x[k];
        return o;
      }),
      total: rows.length,
      all: all.length,
      open: all.filter(function (x) {
        return x.status === 'open';
      }).length,
      limit: lim,
      offset: off,
    };
  }
  var STRUCT_NAME = {
    1000: 'Greenhouse',
    1001: 'Nethouse',
    1002: 'Glasshouse',
    1003: 'Retractable Roof Houses',
    1004: 'Cravo',
    1005: 'Dates Farm',
    1006: 'PIVOT',
    1007: 'Farm Plots',
  };
  function body(url, method, reqBody) {
    var path = url
      .replace(/^https?:\/\/[^/]+/, '')
      .replace(/^.*\/api\/v1/, '')
      .split('?')[0];
    var q = {};
    (url.split('?')[1] || '').split('&').forEach(function (p) {
      var kv = p.split('=');
      if (kv[0]) q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
    });
    /* Fields whose linked ArcGIS feature (GlobalID) is gone from the layer: none in the demo, links follow Farm_Code. */
    var prm = path.match(/^\/pump-room\/(electricity|water|fogger)(?:\/([^/]+))?$/);
    if (prm) {
      window.__demoPump = window.__demoPump || {};
      var PK = prm[1],
        PS = window.__demoPump[PK];
      if (!PS) {
        PS = [];
        var base = { electricity: [18100, 9600], water: [4100, 2600], fogger: [820, 410] }[PK],
          step = { electricity: [62, 48], water: [22, 15], fogger: [9, 6] }[PK];
        for (var pd = 12; pd >= 1; pd--) {
          var dd = new Date(Date.now() - pd * 86400000).toISOString().slice(0, 10),
            k = 12 - pd;
          PS.push({
            id: 'pr-' + PK + '-' + pd,
            record_date: dd,
            meter_id: 'MTR-' + PK.slice(0, 3).toUpperCase() + '-01',
            usage_area: 'All areas',
            pumps: [
              { reading: base[0] + step[0] * k, usage: null },
              { reading: base[1] + step[1] * k, usage: null },
            ],
          });
        }
        window.__demoPump[PK] = PS;
      }
      if (method === 'GET' && !prm[2]) return ok(PS);
      if (method === 'POST' && !prm[2]) {
        var nb = reqBody || {};
        var nr = {
          id: 'pr-' + PK + '-n' + Date.now(),
          record_date: nb.recordDate,
          meter_id: nb.meterId,
          usage_area: nb.usageArea,
          pumps: nb.pumps || [],
        };
        PS.push(nr);
        return ok(nr);
      }
      if (method === 'PUT' && prm[2]) {
        var ur = PS.filter(function (r) {
            return r.id === prm[2];
          })[0],
          ub = reqBody || {};
        if (ur && ub.pumpIndex != null) {
          while (ur.pumps.length <= ub.pumpIndex) ur.pumps.push({ reading: null, usage: null });
          ur.pumps[ub.pumpIndex].reading = ub.reading;
        }
        return ok(ur || {});
      }
    }
    /* The organisation's own attributes on its fields (migration 233): kept on this device. */
    /* Data design (migration 234) on this device: domains and per-layer field and subtype rules, like ArcGIS Pro.
       Demo samples (1 Jan 2027): a few domains and attributes are added the first time, marked "sample". */
    if (/^\/data-design(\/|$)/.test(path)) {
      var DDK = 'agro_demo_data_design_v1',
        dd = null,
        ddp = path.split('?')[0],
        ddb = reqBody;
      try {
        dd = JSON.parse(localStorage.getItem(DDK) || 'null');
      } catch (e) {}
      try {
        if (typeof ddb === 'string') ddb = JSON.parse(ddb);
      } catch (e) {
        ddb = {};
      }
      ddb = ddb || {};
      var ddSave = function () {
        try {
          localStorage.setItem(DDK, JSON.stringify(dd));
        } catch (e) {}
      };
      if (!dd) {
        var cd = function (c, d, ar) {
          return { code: c, description: d, descriptionAr: ar, active: true };
        };
        dd = {
          domains: {
            domains: [
              {
                name: 'Soil_Type',
                description: 'Main soil or growing medium (sample)',
                fieldType: 'text',
                type: 'coded',
                split: 'duplicate',
                merge: 'default',
                min: null,
                max: null,
                codes: [
                  cd('SAND', 'Sand', 'رملية'),
                  cd('SLOAM', 'Sandy loam', 'طميية رملية'),
                  cd('LOAM', 'Loam', 'طميية'),
                  cd('CLAY', 'Clay', 'طينية'),
                  cd('COCO', 'Cocopeat', 'بيتموس جوز الهند'),
                  cd('ROCK', 'Rockwool', 'صوف صخري'),
                ],
              },
              {
                name: 'Irrigation_Method',
                description: 'How water reaches the plants (sample)',
                fieldType: 'text',
                type: 'coded',
                split: 'duplicate',
                merge: 'default',
                min: null,
                max: null,
                codes: [
                  cd('DRIP', 'Drip', 'تنقيط'),
                  cd('HYDRO', 'Hydroponic', 'مائي'),
                  cd('PIVOT', 'Centre pivot', 'محوري'),
                  cd('SPRINK', 'Sprinkler', 'رشاش'),
                ],
              },
              {
                name: 'Crop_Stage',
                description: 'Growth stage of the current crop (sample)',
                fieldType: 'text',
                type: 'coded',
                split: 'duplicate',
                merge: 'default',
                min: null,
                max: null,
                codes: [
                  cd('SEED', 'Seeding', 'بذر'),
                  cd('VEG', 'Vegetative', 'خضري'),
                  cd('FLW', 'Flowering', 'إزهار'),
                  cd('FRT', 'Fruiting', 'إثمار'),
                  cd('HRV', 'Harvest', 'حصاد'),
                ],
              },
              {
                name: 'Percent',
                description: 'Whole percent 0 to 100 (sample)',
                fieldType: 'short',
                type: 'range',
                split: 'duplicate',
                merge: 'default',
                min: 0,
                max: 100,
                codes: [],
              },
            ],
          },
          layers: {},
          versions: { domains: 1 },
        };
        var MAK0 = 'agro_demo_master_attrs_v1',
          ma0 = null;
        try {
          ma0 = JSON.parse(localStorage.getItem(MAK0) || 'null');
        } catch (e) {}
        ma0 = ma0 || { defs: [], values: {} };
        var addDef = function (key, label, type) {
          if (
            ma0.defs.some(function (d) {
              return d.key === key;
            })
          )
            return;
          ma0.defs.push({
            id: 'ma_' + key,
            layer: 'field',
            key: key,
            label: label,
            type: type,
            options: [],
            required: false,
            defaultValue: null,
            min: null,
            max: null,
            sort: ma0.defs.length,
            active: true,
          });
        };
        addDef('soil', 'Soil', 'text');
        addDef('irrigation', 'Irrigation method', 'text');
        addDef('crop_stage', 'Crop stage', 'text');
        addDef('shade_net', 'Shade net %', 'number');
        try {
          localStorage.setItem(MAK0, JSON.stringify(ma0));
        } catch (e) {}
        dd.layers.field = {
          fields: {
            soil: { domain: 'Soil_Type', default: 'SLOAM', popup: true, visible: true },
            irrigation: { domain: 'Irrigation_Method', default: 'DRIP', popup: true, visible: true },
            crop_stage: { domain: 'Crop_Stage', default: null, popup: true, visible: true },
            shade_net: { domain: 'Percent', default: null, popup: true, visible: true },
          },
          subtypes: {
            default: 1007,
            rules: {
              1000: { soil: { domain: 'Soil_Type', default: 'COCO' }, shade_net: { domain: 'Percent', default: '30' } },
              1001: { shade_net: { domain: 'Percent', default: '40' } },
              1002: {
                soil: { domain: 'Soil_Type', default: 'ROCK' },
                irrigation: { domain: 'Irrigation_Method', default: 'HYDRO' },
              },
              1006: {
                soil: { domain: 'Soil_Type', default: 'SAND' },
                irrigation: { domain: 'Irrigation_Method', default: 'PIVOT' },
              },
            },
          },
        };
        dd.versions.field = 1;
        ddSave();
      }
      var ddEmpty = { fields: {}, subtypes: { default: null, rules: {} } };
      var ddAll = function () {
        var L = {};
        ['zone', 'site', 'farm_area', 'field'].forEach(function (l) {
          L[l] = dd.layers[l] || ddEmpty;
        });
        return { domains: dd.domains, layers: L, versions: dd.versions };
      };
      if (ddp === '/data-design' && method === 'GET') return ok(ddAll());
      if (ddp === '/data-design/domains' && method === 'PUT') {
        dd.domains = (ddb && ddb.doc) || { domains: [] };
        dd.versions.domains = (dd.versions.domains || 0) + 1;
        ddSave();
        return ok({ doc: dd.domains, version: dd.versions.domains });
      }
      var ddl = /^\/data-design\/layer\/(zone|site|farm_area|field)$/.exec(ddp);
      if (ddl && method === 'PUT') {
        dd.layers[ddl[1]] = (ddb && ddb.doc) || ddEmpty;
        dd.versions[ddl[1]] = (dd.versions[ddl[1]] || 0) + 1;
        ddSave();
        return ok({ doc: dd.layers[ddl[1]], version: dd.versions[ddl[1]] });
      }
      var ddu = /^\/data-design\/usage\/([^/]+)$/.exec(ddp);
      if (ddu) {
        var use = [];
        Object.keys(dd.layers).forEach(function (l) {
          var doc = dd.layers[l] || ddEmpty;
          Object.keys(doc.fields || {}).forEach(function (k) {
            if (doc.fields[k].domain === ddu[1]) use.push({ layer: l, field: k, subtype: null });
          });
          Object.keys((doc.subtypes || {}).rules || {}).forEach(function (c) {
            Object.keys(doc.subtypes.rules[c]).forEach(function (k) {
              if (doc.subtypes.rules[c][k].domain === ddu[1]) use.push({ layer: l, field: k, subtype: Number(c) });
            });
          });
        });
        return ok(use);
      }
    }
    /* A new field drawn from a Create features template (Places viewer): kept on this device like imported ones. */
    var nfd = method === 'DELETE' && path.match(/^\/fields\/(fnew[^/]+)$/);
    if (nfd) {
      for (var nfi = fields.length - 1; nfi >= 0; nfi--) if (fields[nfi].id === nfd[1]) fields.splice(nfi, 1);
      var nim2 = null;
      try {
        nim2 = JSON.parse(localStorage.getItem(IMP_KEY) || 'null');
      } catch (e) {}
      if (nim2 && nim2.fields) {
        nim2.fields = nim2.fields.filter(function (x) {
          return x.id !== nfd[1];
        });
        try {
          localStorage.setItem(IMP_KEY, JSON.stringify(nim2));
        } catch (e) {}
      }
      return ok({ id: nfd[1] });
    }
    if (path === '/fields' && method === 'POST') {
      var nfb = reqBody;
      try {
        if (typeof nfb === 'string') nfb = JSON.parse(nfb);
      } catch (e) {
        nfb = {};
      }
      nfb = nfb || {};
      var nfa = areas.filter(function (a) {
        return a.id === nfb.farmAreaId;
      })[0];
      if (!nfa) return { success: false, error: { code: 'NOT_FOUND', message: 'Farm area not found' } };
      var nf = {
        id: 'fnew' + Date.now().toString(36),
        name: String(nfb.name || 'New field').slice(0, 60),
        farmAreaId: nfa.id,
        farm_area_id: nfa.id,
        area: nfb.area || null,
        created_in_demo: true,
      };
      fields.push(nf);
      var nim = null;
      try {
        nim = JSON.parse(localStorage.getItem(IMP_KEY) || 'null');
      } catch (e) {}
      nim = nim || { countries: [], sites: [], areas: [], fields: [] };
      nim.fields = nim.fields || [];
      nim.fields.push(nf);
      try {
        localStorage.setItem(IMP_KEY, JSON.stringify(nim));
      } catch (e) {}
      return ok(nf);
    }
    if (/^\/master-attributes\//.test(path)) {
      var MAK = 'agro_demo_master_attrs_v1',
        ma = { defs: [], values: {} },
        mp = path.split('?')[0],
        mbody = reqBody;
      try {
        ma = JSON.parse(localStorage.getItem(MAK) || 'null') || ma;
      } catch (e) {}
      try {
        if (typeof mbody === 'string') mbody = JSON.parse(mbody);
      } catch (e) {
        mbody = {};
      }
      mbody = mbody || {};
      var msave = function () {
        try {
          localStorage.setItem(MAK, JSON.stringify(ma));
        } catch (e) {}
      };
      if (mp === '/master-attributes/defs' && method === 'GET')
        return ok(
          ma.defs.filter(function (d) {
            return d.active !== false || /all=/.test(path);
          }),
        );
      if (mp === '/master-attributes/defs' && method === 'POST') {
        var mkey = String(mbody.key || mbody.label || '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '')
          .slice(0, 40);
        if (
          ma.defs.some(function (d) {
            return d.key === mkey;
          })
        )
          return { success: false, error: { code: 'CONFLICT', message: 'An attribute "' + mkey + '" already exists' } };
        var nd = {
          id: 'ma' + Date.now(),
          layer: 'field',
          key: mkey,
          label: mbody.label,
          type: mbody.type,
          options: mbody.type === 'list' ? mbody.options || [] : [],
          required: !!mbody.required,
          defaultValue: mbody.defaultValue || null,
          min: mbody.min == null ? null : mbody.min,
          max: mbody.max == null ? null : mbody.max,
          sort: ma.defs.length,
          active: true,
        };
        ma.defs.push(nd);
        msave();
        return ok(nd);
      }
      var mdm = /^\/master-attributes\/defs\/([^/]+)$/.exec(mp);
      if (mdm && method === 'PUT') {
        var md = ma.defs.filter(function (d) {
          return d.id === mdm[1];
        })[0];
        if (!md) return { success: false, error: { code: 'NOT_FOUND', message: 'Attribute not found' } };
        ['label', 'options', 'required', 'defaultValue', 'min', 'max', 'sort', 'active'].forEach(function (k) {
          if (mbody[k] !== undefined) md[k] = mbody[k];
        });
        msave();
        return ok(md);
      }
      if (mp === '/master-attributes/values' && method === 'GET') {
        var mv = [];
        Object.keys(ma.values).forEach(function (k) {
          var parts = k.split('|');
          mv.push({ fieldId: parts[1], defId: parts[0], value: ma.values[k] });
        });
        return ok(mv);
      }
      if (mp === '/master-attributes/values' && method === 'PUT') {
        (mbody.rows || []).forEach(function (r) {
          var k = r.defId + '|' + r.fieldId;
          if (r.value == null || String(r.value).trim() === '') delete ma.values[k];
          else ma.values[k] = String(r.value).trim();
        });
        msave();
        return ok({ saved: (mbody.rows || []).length });
      }
    }
    /* Open-field forms (board 148 A): kept on this device. */
    if (path === '/open-field-records') {
      var OFK = 'agro_demo_open_field_v1',
        ofr = [];
      try {
        ofr = JSON.parse(localStorage.getItem(OFK) || '[]') || [];
      } catch (e) {
        ofr = [];
      }
      if (method === 'POST') {
        var ob = reqBody;
        try {
          if (typeof ob === 'string') ob = JSON.parse(ob);
        } catch (e) {
          ob = {};
        }
        ob = ob || {};
        var orow = {
          id: 'of' + Date.now(),
          kind: ob.kind,
          date: ob.date,
          siteId: ob.siteId,
          fieldId: ob.fieldId || null,
          values: ob.values || {},
          createdAt: new Date().toISOString(),
        };
        ofr.unshift(orow);
        try {
          localStorage.setItem(OFK, JSON.stringify(ofr.slice(0, 2000)));
        } catch (e) {}
        return ok(orow);
      }
      var oq = new URLSearchParams(String(url || '').split('?')[1] || '');
      return ok(
        ofr.filter(function (r) {
          return (
            (!oq.get('kind') || r.kind === oq.get('kind')) &&
            (!oq.get('site_id') || r.siteId === oq.get('site_id')) &&
            (!oq.get('field_id') || r.fieldId === oq.get('field_id')) &&
            (!oq.get('from') || r.date >= oq.get('from')) &&
            (!oq.get('to') || r.date <= oq.get('to'))
          );
        }),
      );
    }
    if (path === '/fields/gis-orphans') return ok([]);
    // Data paths of the forms (no server in the demo: paths show [your-server], ArcGIS writes need the real server).
    var FEEDS = [
      ['ecph', 'EC/PH Entry', '/ecph-entry', 'field'],
      ['fertigation', 'Fertigation Entry', '/fertigation/entry', 'field'],
      ['irrigation', 'Irrigation Entry', '/irrigation/entry', 'field'],
      ['harvest', 'Harvest Entry', '/harvest/entry', 'field'],
      ['crop-rotation', 'Crop Rotation', '/admin/crop-history', 'field'],
      ['pump-room', 'Pump Room', '/pump-room', 'site'],
    ];
    var fdSt = function () {
      try {
        return JSON.parse(localStorage.getItem('agro_demo_feeds_v1') || '{}');
      } catch (e) {
        return {};
      }
    };
    var fdSave = function (x) {
      try {
        localStorage.setItem('agro_demo_feeds_v1', JSON.stringify(x));
      } catch (e) {}
    };
    if (path === '/feeds') {
      var fs0 = fdSt();
      return ok(
        FEEDS.map(function (f) {
          var c = fs0[f[0]] || {};
          return {
            form: f[0],
            label: f[1],
            page: f[2],
            relation: '1:N',
            linkBy: f[3],
            key: f[3] === 'field' ? 'GlobalID → STRUCT_GLOBALID' : 'Site KeyID → SITE_KEYID',
            records: 0,
            arcgisTableUrl: c.url || null,
            syncMode: c.mode || 'off',
            includeNames: false,
            lastSyncedAt: null,
            lastSyncCount: null,
            lastError: null,
            keys: c.keys || [],
            demo: true,
          };
        }),
      );
    }
    var fdm = path.match(/^\/feeds\/([a-z-]+)(?:\/(keys|sync|arcgis-table))?$/),
      fdk = path.match(/^\/feeds\/keys\/([^/]+)$/);
    if (fdk && method === 'DELETE') {
      var fs1 = fdSt();
      Object.keys(fs1).forEach(function (k) {
        fs1[k].keys = (fs1[k].keys || []).filter(function (x) {
          return x.id !== fdk[1];
        });
      });
      fdSave(fs1);
      return ok(null);
    }
    if (fdm && method !== 'GET') {
      var fs2 = fdSt(),
        fc = (fs2[fdm[1]] = fs2[fdm[1]] || {});
      if (fdm[2] === 'keys') {
        var hex = '';
        for (var hi = 0; hi < 48; hi++) hex += '0123456789abcdef'[Math.floor(Math.random() * 16)];
        var raw = 'feed_' + fdm[1].replace(/-/g, '') + '_' + hex;
        var kk = {
          id: 'k' + Date.now(),
          form: fdm[1],
          key_prefix: raw.slice(0, raw.indexOf('_', 5) + 5),
          created_at: new Date().toISOString(),
          last_used: null,
        };
        fc.keys = [kk].concat(fc.keys || []);
        fdSave(fs2);
        return ok(Object.assign({ key: raw }, kk));
      }
      if (fdm[2])
        return {
          success: false,
          error: {
            code: 'DEMO',
            message:
              'The demo has no server. Creating and syncing ArcGIS tables runs on the AgroCloud server with an ArcGIS owner token.',
          },
        };
      if (reqBody && reqBody.syncMode) fc.mode = reqBody.syncMode;
      if (reqBody && reqBody.arcgisTableUrl !== undefined) fc.url = reqBody.arcgisTableUrl || null;
      fdSave(fs2);
      return ok(null);
    }
    /* Field moves (board 63 and zone boundaries, migration 222), kept on this device: applied before the map reads the layers. */
    var FEK0 = 'agro_demo_fieldedits_v1',
      fed0 = {};
    try {
      fed0 = JSON.parse(localStorage.getItem(FEK0) || '{}') || {};
    } catch (e) {
      fed0 = {};
    }
    fed0.fields = fed0.fields || {};
    fields.forEach(function (f) {
      var e3 = fed0.fields[f.id];
      if (
        e3 &&
        e3.farmAreaId &&
        areas.some(function (x) {
          return x.id === e3.farmAreaId;
        })
      ) {
        f.farmAreaId = e3.farmAreaId;
        f.farm_area_id = e3.farmAreaId;
      }
    });
    /* Zone boundaries drawn in the system: what a boundary changes, save with confirmed moves, draft, split, merge. */
    var gzb = path.match(/^\/geo\/zone\/([^/]+)\/(boundary-impact|boundary|draft-outline|split|merge)$/);
    if (gzb) {
      var zid = gzb[1],
        zop = gzb[2],
        zst = geoStore(),
        K = geoKeys(),
        zb0 = reqBody;
      try {
        if (typeof zb0 === 'string') zb0 = JSON.parse(zb0);
      } catch (e) {
        zb0 = {};
      }
      zb0 = zb0 || {};
      var zoneOfF = function (f) {
        var a = areas.filter(function (x) {
            return x.id === f.farmAreaId;
          })[0],
          s0 =
            a &&
            sites.filter(function (x) {
              return x.id === a.siteId;
            })[0];
        return s0 ? s0.countryId : null;
      };
      var ptOf = function (f) {
        var g = (zst[f.id] || {}).geometry;
        if (g) {
          var b = geoBBox(g);
          return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
        }
        return f.longitude != null && f.latitude != null ? [+f.longitude, +f.latitude] : null;
      };
      var inRing = function (pt, r) {
        var c = false;
        for (var i = 0, j = r.length - 1; i < r.length; j = i++) {
          var xi = r[i][0],
            yi = r[i][1],
            xj = r[j][0],
            yj = r[j][1];
          if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
        }
        return c;
      };
      var inG = function (pt, g) {
        if (!g || !pt) return false;
        return (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).some(function (poly) {
          return (
            inRing(pt, poly[0]) &&
            !poly.slice(1).some(function (h) {
              return inRing(pt, h);
            })
          );
        });
      };
      var zfail = function (m) {
        return { success: false, error: { code: 'VALIDATION_ERROR', message: m } };
      };
      if (
        !countries.some(function (c) {
          return c.id === zid;
        })
      )
        return zfail('Zone not found');
      var impact = function (g, excl) {
        var inc = [],
          out = [];
        fields.forEach(function (f) {
          var z = zoneOfF(f),
            pt = ptOf(f);
          if (!z || !pt) return;
          var row = {
            fieldId: f.id,
            keyId: K[f.id] || null,
            locationId: f.location_id || null,
            name: f.name,
            fromZoneId: z,
            fromZone: K[z] || '',
            toZoneId: null,
            toZone: null,
          };
          if (z !== zid && inG(pt, g)) {
            row.toZoneId = zid;
            row.toZone = K[zid];
            inc.push(row);
          } else if (z === zid && !inG(pt, g)) {
            var t = countries.filter(function (c) {
              return c.id !== zid && (excl || []).indexOf(c.id) < 0 && inG(pt, (zst[c.id] || {}).geometry);
            })[0];
            if (t) {
              row.toZoneId = t.id;
              row.toZone = K[t.id];
            }
            out.push(row);
          }
        });
        return { incoming: inc, outgoing: out };
      };
      var moveF = function (rows, ids) {
        var n = 0,
          sk = [];
        rows.forEach(function (m) {
          if (!m.toZoneId || (ids || []).indexOf(m.fieldId) < 0) return;
          var s1 = sites.filter(function (x) {
              return x.countryId === m.toZoneId;
            })[0],
            a1 =
              s1 &&
              areas.filter(function (x) {
                return x.siteId === s1.id;
              })[0];
          if (!a1) {
            sk.push({ keyId: m.keyId, reason: 'the demo zone ' + m.toZone + ' has no site yet' });
            return;
          }
          var f = fields.filter(function (x) {
            return x.id === m.fieldId;
          })[0];
          f.farmAreaId = a1.id;
          f.farm_area_id = a1.id;
          var e4 = (fed0.fields[f.id] = fed0.fields[f.id] || {});
          e4.farmAreaId = a1.id;
          n++;
        });
        try {
          localStorage.setItem(FEK0, JSON.stringify(fed0));
        } catch (e) {}
        return { moved: n, skipped: sk };
      };
      var putShape = function (id, g, op) {
        var now = new Date().toISOString();
        zst[id] = zst[id] || { history: [] };
        zst[id].history = zst[id].history || [];
        zst[id].history.push({
          id: Date.now() + Math.random(),
          operation: op || 'edit',
          edited_at: now,
          edited_by_name: 'Demo Manager',
          area_ha: g ? geoArea(g) : null,
        });
        zst[id].geometry = g
          ? g.type === 'Polygon'
            ? { type: 'MultiPolygon', coordinates: [g.coordinates] }
            : g
          : null;
        zst[id].at = now;
        zst[id].src = g ? 'agrocloud' : null;
      };
      var outlineOf = function () {
        var b = null;
        fields.forEach(function (f) {
          if (zoneOfF(f) !== zid) return;
          var pt = ptOf(f);
          if (!pt) return;
          var g = (zst[f.id] || {}).geometry,
            bb = g ? geoBBox(g) : [pt[0], pt[1], pt[0], pt[1]];
          b = b ? [Math.min(b[0], bb[0]), Math.min(b[1], bb[1]), Math.max(b[2], bb[2]), Math.max(b[3], bb[3])] : bb;
        });
        if (!b) return null;
        var m = 0.0003;
        return geoRect(b[0] - m, b[1] - m, b[2] - b[0] + 2 * m, b[3] - b[1] + 2 * m);
      };
      if (zop === 'boundary-impact') return ok(impact(zb0.geometry));
      if (zop === 'draft-outline') {
        var dg = outlineOf();
        return dg ? ok({ geometry: dg }) : zfail('This zone has no field with a shape or a point to outline.');
      }
      if (zop === 'boundary') {
        var chk = geoValidate('zone', zid, zb0.geometry);
        if (!chk.ok)
          return {
            success: false,
            error: {
              code: 'GEOMETRY_RULE',
              message: chk.issues
                .map(function (i) {
                  return i.message;
                })
                .join(' '),
              details: { issues: chk.issues },
            },
          };
        putShape(zid, zb0.geometry, zb0.operation);
        geoSave(zst);
        var im = impact(zst[zid].geometry),
          mv = moveF(im.incoming.concat(im.outgoing), zb0.moveFieldIds);
        return ok({ zone: null, moved: mv.moved, skipped: mv.skipped });
      }
      if (zop === 'merge') {
        var oid = zb0.otherZoneId,
          og = (zst[oid] || {}).geometry,
          mg = (zst[zid] || {}).geometry;
        if (!oid || oid === zid) return zfail('Pick another zone.');
        if (!og) return zfail((K[oid] || 'That zone') + ' has no boundary to merge.');
        var un = { type: 'MultiPolygon', coordinates: (mg ? mg.coordinates : []).concat(og.coordinates) },
          mi = impact(un, [oid]);
        if (!zb0.apply) return ok({ geometry: un, incoming: mi.incoming, outgoing: mi.outgoing });
        putShape(oid, null, 'merge');
        putShape(zid, un, 'merge');
        geoSave(zst);
        var mm = moveF(mi.incoming, zb0.moveFieldIds);
        return ok({ zone: null, moved: mm.moved, skipped: mm.skipped });
      }
      if (zop === 'split')
        return zfail(
          'Splitting a zone by a line runs on the AgroCloud server (PostGIS). In the demo, use Vertices to reshape the boundary.',
        );
    }
    if (path === '/geo/model') return ok({ subtypes: GEO_SUB, domains: GEO_DOM });
    if (path === '/geo/structure-types') {
      var GRP = {
        1000: 'greenhouse',
        1001: 'nethouse',
        1002: 'greenhouse',
        1003: 'greenhouse',
        1004: 'greenhouse',
        1005: 'openfield',
        1006: 'pivot',
        1007: 'openfield',
      };
      return ok({
        types: GEO_SUB.filter(function (r) {
          return r[0] === 'field';
        }).map(function (r) {
          return {
            code: r[1],
            name: r[2],
            nameAr: r[3],
            group: GRP[r[1]] || null,
            fill: r[4],
            outline: r[5],
            order: r[1],
            fieldCount: 0,
            area: 0,
          };
        }),
        untyped: 0,
      });
    }
    if (path === '/geo/layers') return ok(geoItems());
    var gfm = path.match(/^\/geo\/(zone|site|farm_area|field)\/([^/]+)\/forms$/);
    if (gfm) {
      var fc0 =
        gfm[1] === 'field'
          ? 1
          : fields.filter(function (f) {
              if (gfm[1] === 'farm_area') return f.farmAreaId === gfm[2];
              var a = areas.filter(function (x) {
                return x.id === f.farmAreaId;
              })[0];
              if (!a) return false;
              if (gfm[1] === 'site') return a.siteId === gfm[2];
              var s0 = sites.filter(function (x) {
                return x.id === a.siteId;
              })[0];
              return s0 && s0.countryId === gfm[2];
            }).length;
      return ok({ field_count: fc0, forms: [] });
    }
    var gm = path.match(/^\/geo\/(zone|site|farm_area|field)\/([^/]+)\/(validate|geometry|subtype|history)$/);
    if (gm) {
      var gcls = gm[1],
        gid = gm[2],
        gop = gm[3],
        gst = geoStore(),
        now = new Date().toISOString();
      var gfind = function () {
        var L = geoItems();
        var lst =
          gcls === 'zone' ? L.zones : gcls === 'site' ? L.sites : gcls === 'farm_area' ? L.farm_areas : L.fields;
        return lst.filter(function (x) {
          return x.id === gid;
        })[0];
      };
      if (gop === 'validate') return ok(geoValidate(gcls, gid, reqBody && reqBody.geometry));
      if (gop === 'history') return ok(((gst[gid] || {}).history || []).slice().reverse());
      gst[gid] = gst[gid] || { history: [] };
      if (gop === 'subtype') {
        gst[gid].subtype = reqBody ? reqBody.subtypeCode : null;
        gst[gid].history.push({
          id: Date.now(),
          operation: 'subtype',
          edited_at: now,
          edited_by_name: 'Demo Manager',
          area_ha: geoArea(gst[gid].geometry),
        });
        geoSave(gst);
        return ok(gfind());
      }
      if (method === 'DELETE') {
        gst[gid].history.push({
          id: Date.now(),
          operation: 'delete',
          edited_at: now,
          edited_by_name: 'Demo Manager',
          area_ha: null,
        });
        gst[gid].geometry = null;
        geoSave(gst);
        return ok(gfind());
      }
      var gchk = geoValidate(gcls, gid, reqBody && reqBody.geometry);
      if (!gchk.ok)
        return {
          success: false,
          error: {
            code: 'GEOMETRY_RULE',
            message: gchk.issues
              .map(function (i) {
                return i.message;
              })
              .join(' '),
            details: { issues: gchk.issues },
          },
        };
      var g0 = reqBody.geometry;
      gst[gid].history.push({
        id: Date.now(),
        operation: reqBody.operation || (gst[gid].geometry ? 'edit' : 'draw'),
        edited_at: now,
        edited_by_name: 'Demo Manager',
        area_ha: geoArea(g0),
      });
      gst[gid].geometry = g0.type === 'Polygon' ? { type: 'MultiPolygon', coordinates: [g0.coordinates] } : g0;
      gst[gid].at = now;
      gst[gid].src = 'agrocloud';
      if (reqBody.subtypeCode !== undefined) gst[gid].subtype = reqBody.subtypeCode;
      geoSave(gst);
      return ok(gfind());
    }
    // Demo inventory: real-looking inputs with stock, minimum level and cost.
    if (path === '/inventory' || path === '/inventory/low-stock') {
      var INV = [
        ['NPK 20-20-20', 'fertilizer', 'kg', 420, 200, 6.5, 'Yara'],
        ['Calcium nitrate', 'fertilizer', 'kg', 150, 250, 4.2, 'Yara'],
        ['Potassium sulphate', 'fertilizer', 'kg', 90, 120, 5.8, 'SQM'],
        ['Magnesium sulphate', 'fertilizer', 'kg', 310, 100, 3.1, 'K+S'],
        ['Movento 150 OD', 'pesticide', 'L', 12, 10, 310, 'Bayer'],
        ['Actara 25 WG', 'pesticide', 'kg', 2.5, 4, 420, 'Syngenta'],
        ['Confidor 200 SL', 'pesticide', 'L', 6, 5, 185, 'Bayer'],
        ['Swirski-Mite', 'biological', 'unit', 18, 20, 95, 'Koppert'],
        ['Phytoseiulus-System', 'biological', 'unit', 9, 10, 120, 'Koppert'],
        ['Drip tape 16 mm', 'other', 'm', 2400, 1000, 0.35, 'Netafim'],
      ].map(function (a, i) {
        var lq = [-60, -40, -30, 120, -2, -0.5, -1.5, -4, -2, -180][i],
          ld = new Date(Date.now() - ((i % 5) + 1) * 86400000).toISOString().slice(0, 10);
        return {
          id: 'inv' + (i + 1),
          name: a[0],
          category: a[1],
          unit: a[2],
          current_stock: a[3],
          min_stock_level: a[4],
          cost_per_unit: a[5],
          currency: 'AED',
          supplier: a[6],
          is_active: true,
          last_tx_type: lq < 0 ? 'usage' : 'purchase',
          last_tx_quantity: lq,
          last_tx_date: ld,
          used_this_month: Math.round(Math.abs(lq) * 6 * 10) / 10,
        };
      });
      var cat = q.category || '',
        srch = (q.search || '').toLowerCase();
      var list = INV.filter(function (r) {
        return (
          (!cat || r.category === cat) &&
          (!srch || r.name.toLowerCase().indexOf(srch) >= 0 || r.supplier.toLowerCase().indexOf(srch) >= 0) &&
          ((path !== '/inventory/low-stock' && q.low_stock !== 'true') || r.current_stock < r.min_stock_level)
        );
      });
      return { success: true, data: list, meta: { total: list.length } };
    }
    // Demo stock movements of one item (sample, labelled by its notes).
    var ivt = method === 'GET' && path.match(/^\/inventory\/(inv\d+)\/transactions$/);
    if (ivt) {
      var n = +ivt[1].slice(3),
        day = function (k) {
          return new Date(Date.now() - k * 86400000).toISOString().slice(0, 10);
        };
      var fx = ['GH-02 fertigation', 'NH-01 fertigation', 'GH-05 fertigation', 'NH-03 spraying'];
      var rows = [
        [1, -((n % 4) + 2) * 10, fx[n % 4]],
        [4, -((n % 3) + 3) * 10, fx[(n + 1) % 4]],
        [9, 200, 'Supplier delivery'],
        [15, -((n % 2) + 2) * 10, fx[(n + 2) % 4]],
      ].map(function (a, k) {
        return {
          id: 'ivt' + n + '-' + k,
          item_id: ivt[1],
          type: a[1] < 0 ? 'usage' : 'purchase',
          quantity: a[1],
          balance_after: null,
          reference_type: a[1] < 0 ? 'fertigation' : 'manual',
          date: day(a[0]),
          notes: a[2],
          created_by_name: 'Demo Manager',
        };
      });
      return ok(rows);
    }
    // Demo sign-in: the owner admin@agrocloud.com, or ops@agrocloud.test (operations manager, limited).
    // The old demo@agrocloud.test account and the 1234 PIN are gone: no one else has full access.
    if (path === '/auth/login' || path === '/auth/pin-login') {
      var cred = {};
      try {
        cred = typeof reqBody === 'string' ? JSON.parse(reqBody) : reqBody || {};
      } catch (e) {}
      var em = String(cred.email || '')
        .trim()
        .toLowerCase();
      var isOwner =
        path === '/auth/login' && em === 'admin@agrocloud.com' && String(cred.password || '') === 'P@ssw0rd';
      var isOps = path === '/auth/login' && em === 'ops@agrocloud.test' && String(cred.password || '') === 'Admin12345';
      var rm = /^([a-z]+)@demo\.agrocloud\.test$/.exec(em),
        roleKey = rm && String(cred.password || '') === 'Demo12345' ? DEMO_ROLE_LOGIN[rm[1]] : null;
      var okLogin = isOwner || isOps || !!roleKey;
      if (!okLogin) return { success: false, error: { message: 'Wrong email or password' } };
      U = isOwner ? OWNER : roleKey ? roleUser(roleKey) : OPS;
      try {
        localStorage.setItem('agro_demo_user', isOwner ? 'owner' : roleKey || 'ops');
      } catch (e) {}
      return { success: true, data: { user: U, accessToken: 'demo-token', refreshToken: 'demo-refresh' } };
    }
    // As on the server (formWriteGuard): a demo role writes only its own families of forms.
    if (U.demoRole && method !== 'GET') {
      var fam = null,
        pth = path.split('?')[0];
      if (/^\/harvests/.test(pth)) fam = 'harvest';
      else if (/^\/(fertigation|ecph|fertilizer-applications)/.test(pth)) fam = 'fertigation';
      else if (/^\/irrigation(\/|-drip|$)/.test(pth)) fam = 'irrigation';
      else if (/^\/(scouting|bio-records)/.test(pth)) fam = 'crop_protection';
      else if (/^\/(planting-records|nursery-sowing-records|open-field-planting|germination)/.test(pth))
        fam = 'planting';
      else if (/^\/open-field-records/.test(pth)) {
        var ob = {};
        try {
          ob = typeof reqBody === 'string' ? JSON.parse(reqBody) : reqBody || {};
        } catch (e) {}
        var kd = String(ob.kind || '');
        fam = /^(pivot|irrigation)$/.test(kd)
          ? 'irrigation'
          : /^fertiliser/.test(kd)
            ? 'fertigation'
            : /^(fodder|crop|dates)$/.test(kd)
              ? 'harvest'
              : kd
                ? 'planting'
                : null;
      }
      if (fam && ROLE_PERMS[U.demoRole].indexOf('forms.' + fam) < 0)
        return {
          success: false,
          error: { code: 'FORBIDDEN', message: 'Your role does not include ' + fam.replace('_', ' ') + ' forms' },
        };
    }
    // Roles plan phase 4: the organisation structure, roles and projects in the demo (kept in this browser).
    if (/^\/org-structure\/(units|memberships|roles|permissions|projects|users)/.test(path)) {
      var OK_ = 'agro_demo_org_v1',
        st0 = null;
      try {
        st0 = JSON.parse(localStorage.getItem(OK_) || 'null');
      } catch (e) {}
      var zid = function (code) {
        var z = countries.filter(function (c) {
          var k = String(c.code || '').toUpperCase();
          return String(c.zoneCode || '').toUpperCase() === code || k === code || ZONE_CODE_OF[k] === code;
        })[0];
        return z ? z.id : null;
      };
      if (!st0) {
        st0 = {
          units: [
            { id: 'ou1', parent_id: null, code: 'EXEC', name: 'Executive Management', kind: 'executive' },
            { id: 'ou2', parent_id: 'ou1', code: 'OPS', name: 'Operations Management', kind: 'operations' },
            {
              id: 'ou3',
              parent_id: 'ou2',
              code: 'VIP',
              name: 'EAM · Operations · VIP Farms',
              kind: 'farm_administration',
            },
            { id: 'ou4', parent_id: 'ou1', code: 'PMO', name: 'PMO', kind: 'project_office' },
            { id: 'ou5', parent_id: 'ou4', code: 'CCC', name: 'CCC Room (Control & Command)', kind: 'control_room' },
          ],
          members: [
            ['m1', 'u-role-group_ceo', 'ou1', 'Group CEO', true, null],
            ['m2', 'u-role-operations_manager', 'ou2', 'Operations Manager', true, 'u-role-group_ceo'],
            ['m3', 'u-role-farm_administrator', 'ou3', 'Farm Administrator', true, 'u-role-operations_manager'],
            ['m4', 'u-role-irrigation_worker', 'ou3', 'Irrigation Worker', false, 'u-role-farm_administrator'],
            ['m5', 'u-role-harvest_worker', 'ou3', 'Harvest Worker', false, 'u-role-farm_administrator'],
            ['m6', 'u-role-fertigation_worker', 'ou3', 'Fertigation Worker', false, 'u-role-farm_administrator'],
            ['m7', 'u-role-gis_specialist', 'ou5', 'GIS Specialist', false, 'u-role-group_ceo'],
          ].map(function (m) {
            return { id: m[0], user_id: m[1], org_unit_id: m[2], job_title: m[3], is_head: m[4], reports_to: m[5] };
          }),
          projects: [
            {
              id: 'pj1',
              code: 'BAS',
              name: 'Bab Al Shams',
              zone_codes: ['BAS01'],
              user_ids: ['u-role-operations_manager'],
            },
            { id: 'pj2', code: 'MBZO', name: 'MBZO', zone_codes: ['MAH01'], user_ids: ['u-role-operations_manager'] },
          ],
          userRoles: {},
        };
      }
      var saveO = function () {
        try {
          localStorage.setItem(OK_, JSON.stringify(st0));
        } catch (e) {}
      };
      var bodyO = {};
      try {
        bodyO = typeof reqBody === 'string' ? JSON.parse(reqBody) : reqBody || {};
      } catch (e) {}
      var everyone = Object.keys(ROLE_META).map(roleUser).concat(DEMO_USERS);
      var nm = function (id) {
        var u = everyone.filter(function (x) {
          return x.id === id;
        })[0];
        return u ? u.name : null;
      };
      var canO = function (perm) {
        return U.isOwner || (U.demoRole ? ROLE_PERMS[U.demoRole].indexOf(perm) >= 0 : U.role === 'ceo');
      };
      var deny = function (perm) {
        return { success: false, error: { code: 'FORBIDDEN', message: 'Access denied. You need ' + perm + '.' } };
      };
      if (path === '/org-structure/units' && method === 'GET')
        return ok(
          st0.units.map(function (u) {
            return Object.assign({}, u, {
              members: st0.members.filter(function (m) {
                return m.org_unit_id === u.id;
              }).length,
            });
          }),
        );
      if (path === '/org-structure/units' && method === 'POST') {
        if (!canO('org.manage')) return deny('org.manage');
        var nu = {
          id: 'ou' + Date.now(),
          parent_id: bodyO.parentId || null,
          code: String(bodyO.code || '').toUpperCase(),
          name: bodyO.name,
          kind: bodyO.kind || 'department',
        };
        st0.units.push(nu);
        saveO();
        return ok(nu);
      }
      var um = /^\/org-structure\/units\/([^/]+)$/.exec(path);
      if (um && method === 'PATCH') {
        if (!canO('org.manage')) return deny('org.manage');
        var uu = st0.units.filter(function (u) {
          return u.id === um[1];
        })[0];
        if (!uu) return { success: false, error: { message: 'Unit not found' } };
        if (bodyO.parentId) {
          var pp = bodyO.parentId;
          while (pp) {
            if (pp === uu.id) return { success: false, error: { message: 'A unit cannot sit under its own sub-unit' } };
            var pu = st0.units.filter(function (u) {
              return u.id === pp;
            })[0];
            pp = pu ? pu.parent_id : null;
          }
        }
        ['name', 'code', 'kind'].forEach(function (k) {
          if (bodyO[k]) uu[k] = bodyO[k];
        });
        if (bodyO.parentId !== undefined) uu.parent_id = bodyO.parentId || null;
        saveO();
        return ok(uu);
      }
      if (path === '/org-structure/memberships' && method === 'GET')
        return ok(
          st0.members.map(function (m) {
            var u = st0.units.filter(function (x) {
              return x.id === m.org_unit_id;
            })[0];
            var who =
              everyone.filter(function (x) {
                return x.id === m.user_id;
              })[0] || {};
            return Object.assign({}, m, {
              user_name: nm(m.user_id),
              base_role: who.role || '',
              unit_name: u ? u.name : '',
              reports_to_name: nm(m.reports_to),
            });
          }),
        );
      if (path === '/org-structure/memberships' && method === 'PUT') {
        if (!canO('org.manage')) return deny('org.manage');
        st0.members = st0.members.filter(function (m) {
          return !(m.user_id === bodyO.userId && m.org_unit_id === bodyO.unitId);
        });
        st0.members.push({
          id: 'm' + Date.now(),
          user_id: bodyO.userId,
          org_unit_id: bodyO.unitId,
          job_title: bodyO.jobTitle || null,
          is_head: !!bodyO.isHead,
          reports_to: bodyO.reportsTo || null,
        });
        saveO();
        return ok({});
      }
      if (path === '/org-structure/permissions')
        return ok(
          [
            ['dashboard.executive', 'Group dashboard'],
            ['dashboard.operations', 'Operations dashboard'],
            ['dashboard.farm', 'Farm dashboard'],
            ['dashboard.worker', 'My tasks and my forms'],
            ['dashboard.gis', 'GIS control room'],
            ['org.manage', 'Edit the organisation tree'],
            ['rbac.manage', 'Give roles'],
            ['projects.manage', 'Projects'],
            ['users.invite', 'Invite people'],
            ['assignments.manage', 'Assign people and locations'],
            ['audit.read', 'Audit log'],
            ['records.read', 'Read records'],
            ['records.submit', 'Submit records'],
            ['records.review', 'Approve or return records'],
            ['forms.irrigation', 'Irrigation forms'],
            ['forms.fertigation', 'Fertigation and EC/pH forms'],
            ['forms.harvest', 'Harvest forms'],
            ['forms.crop_protection', 'Crop protection forms'],
            ['forms.planting', 'Planting forms'],
            ['tasks.own', 'My tasks'],
            ['tasks.assign', 'Assign tasks'],
            ['tasks.review', 'Review tasks'],
            ['gis.read', 'View maps and layers'],
            ['gis.edit', 'Edit GIS layers'],
            ['gis.validate', 'GIS validation'],
            ['gis.analysis', 'Spatial analysis'],
            ['satellite.read', 'Satellite'],
            ['reports.management', 'Management reports'],
          ].map(function (p) {
            return { key: p[0], area: p[0].split('.')[0], description: p[1] };
          }),
        );
      if (path === '/org-structure/roles') {
        var RM = Object.assign({ field_worker: ['Field Worker', 'worker', 'worker'] }, ROLE_META);
        return ok(
          Object.keys(RM).map(function (k) {
            return {
              id: 'role-' + k,
              key: k,
              name: RM[k][0],
              base_role: RM[k][1],
              dashboard: RM[k][2],
              is_system: true,
              permissions: ROLE_PERMS[k],
              users: ROLE_META[k] ? 1 : 0,
            };
          }),
        );
      }
      var urm = /^\/org-structure\/users\/([^/]+)\/roles$/.exec(path);
      if (urm && method === 'PUT') {
        if (!canO('rbac.manage')) return deny('rbac.manage');
        if (urm[1] === U.id) return { success: false, error: { message: 'You cannot change your own roles' } };
        st0.userRoles[urm[1]] = bodyO.roleIds || [];
        saveO();
        return ok({ userId: urm[1] });
      }
      if (path === '/org-structure/projects' && method === 'GET')
        return ok(
          st0.projects.map(function (p) {
            return {
              id: p.id,
              code: p.code,
              name: p.name,
              is_active: true,
              zone_ids: (p.zone_ids || p.zone_codes.map(zid)).filter(Boolean),
              site_ids: [],
              user_ids: p.user_ids,
            };
          }),
        );
      if (path === '/org-structure/projects' && method === 'POST') {
        if (!canO('projects.manage')) return deny('projects.manage');
        var np = {
          id: 'pj' + Date.now(),
          code: String(bodyO.code || '').toUpperCase(),
          name: bodyO.name,
          zone_codes: [],
          zone_ids: [],
          user_ids: [],
        };
        st0.projects.push(np);
        saveO();
        return ok(np);
      }
      var pm = /^\/org-structure\/projects\/([^/]+)(?:\/(zones|users|sites))?$/.exec(path);
      if (pm && method !== 'GET') {
        if (!canO('projects.manage')) return deny('projects.manage');
        var pj = st0.projects.filter(function (p) {
          return p.id === pm[1];
        })[0];
        if (!pj) return { success: false, error: { message: 'Project not found' } };
        if (!pm[2]) {
          if (bodyO.name) pj.name = bodyO.name;
          if (bodyO.code) pj.code = String(bodyO.code).toUpperCase();
        } else if (pm[2] === 'zones') pj.zone_ids = bodyO.ids || [];
        else if (pm[2] === 'users') pj.user_ids = bodyO.ids || [];
        saveO();
        return ok(pj);
      }
    }
    if (path === '/org-structure/me') {
      var rk = U.demoRole || (U.isOwner ? null : U.role === 'operation_manager' ? 'operations_manager' : null);
      var perms = rk
        ? ROLE_PERMS[rk]
        : Object.keys(ROLE_PERMS).reduce(function (a, k) {
            ROLE_PERMS[k].forEach(function (p) {
              if (a.indexOf(p) < 0) a.push(p);
            });
            return a;
          }, []);
      var meta = rk ? ROLE_META[rk] : ['Owner', 'ceo', 'executive'];
      var myProj = [];
      try {
        var so = JSON.parse(localStorage.getItem('agro_demo_org_v1') || 'null');
        myProj = (
          so
            ? so.projects
            : [
                { id: 'pj1', name: 'Bab Al Shams', user_ids: ['u-role-operations_manager'] },
                { id: 'pj2', name: 'MBZO', user_ids: ['u-role-operations_manager'] },
              ]
        )
          .filter(function (p) {
            return (p.user_ids || []).indexOf(U.id) >= 0;
          })
          .map(function (p) {
            return { id: p.id, code: p.code, name: p.name };
          });
      } catch (e) {}
      return ok({
        permissions: perms.slice().sort(),
        explicit: !!U.demoRole,
        role: { key: rk || 'owner', name: meta[0], dashboard: meta[2] },
        membership: null,
        projects: myProj,
      });
    }
    if (path === '/auth/logout') {
      try {
        localStorage.removeItem('agro_demo_user');
      } catch (e) {}
      return { success: true };
    }
    if (/^\/auth\/(me|profile|refresh|verify)/.test(path))
      return { success: true, data: U, user: U, accessToken: 'demo-token', token: 'demo-token' };

    if (path === '/soil-grids/point') {
      var la = Number(q.lat),
        lo = Number(q.lon),
        dps = (q.depths || '0,30,60').split(',').map(Number);
      var wv = function (b, a) {
        return Math.round((b + a * Math.sin(la * 37 + lo * 11)) * 10) / 10;
      };
      var mk = function (key, prop, unit, f) {
        var r = { key: key, property: prop, unit: unit };
        dps.forEach(function (d, i) {
          r[d + 'cm'] = f(d, i);
        });
        return r;
      };
      return ok({
        lat: la,
        lon: lo,
        depths: dps,
        source: 'OpenLandMap (OpenGeoHub) · 250 m · demo values',
        rows: [
          mk('ph', 'Soil pH (H2O)', 'pH', function (d) {
            return wv(8.0 + d / 200, 0.2);
          }),
          mk('organic_carbon', 'Organic carbon', 'g/kg', function (d) {
            return Math.max(0, (Math.round((6 - d / 25) * 5) / 5) * 5) / 5;
          }),
          mk('clay', 'Clay', '%', function (d) {
            return Math.round(wv(9 + d / 20, 2));
          }),
          mk('sand', 'Sand', '%', function (d) {
            return Math.round(wv(78 - d / 15, 4));
          }),
          mk('bulk_density', 'Bulk density', 'kg/m³', function (d) {
            return Math.round(wv(1520 + d, 30));
          }),
          mk('water_33kpa', 'Water at field capacity (33 kPa)', '% vol', function (d) {
            return Math.round(wv(14 + d / 30, 2));
          }),
          mk('texture', 'Texture class (USDA)', '', function (d) {
            return d < 60 ? 'Loamy sand' : 'Sandy loam';
          }),
        ],
      });
    }

    if (path === '/gis/settings') {
      if (method === 'PUT' && reqBody) {
        var rb = reqBody;
        try {
          if (typeof rb === 'string') rb = JSON.parse(rb);
        } catch (e) {
          rb = {};
        }
        window.__demoReplaceOverlap = Number(rb.replaceOverlap) || 0.5;
        gisSave();
      }
      return ok({ replaceOverlap: window.__demoReplaceOverlap || 0.5 });
    }
    if (path === '/gis/layers' && method === 'GET')
      return ok([
        {
          id: 'demo-struct',
          name: 'Agro_Structures (GCC)',
          sourceType: 'arcgis_feature_service',
          featureCount: 0,
          isVisible: true,
          style: { color: '#1f7a4d', fillOpacity: 0.25 },
        },
      ]);
    if (path === '/gis/layers/demo-struct/features') return ok(EMPTYFC);
    if (path === '/satellite/status') {
      var dc = window.__devSat && window.__devSat.cfg();
      return ok(
        dc
          ? { configured: true, service: dc.service, label: (dc.label || 'Sentinel-2') + ' · live on this device' }
          : { configured: false, service: 'sentinel-hub', label: null },
      );
    }
    if (path === '/satellite/indices')
      return ok(
        SATCAT.map(function (c) {
          var o = {};
          for (var k in c) if (['viz', 'raw', 'bands', 'expr'].indexOf(k) < 0) o[k] = c[k];
          return o;
        }),
      );
    if (path === '/weather/tile-key')
      return ok({ key: 'demo.key', expiresAt: new Date(Date.now() + 12 * 3600e3).toISOString() });
    if (path === '/satellite/tile-key')
      return ok({ key: 'demo.key', expiresAt: new Date(Date.now() + 12 * 3600e3).toISOString() });
    if (path === '/satellite/scenes') return ok([]);
    if (path === '/satellite/stats') return ok([]);
    if (path === '/settings/sentinelhub' && method === 'GET') {
      var c2 = window.__devSat && window.__devSat.cfg();
      return ok(
        c2
          ? {
              configured: true,
              idMasked: c2.id.slice(0, 4) + '••••-••••-' + c2.id.slice(-4),
              service: c2.service,
              label: c2.label || null,
            }
          : { configured: false, idMasked: null, service: 'sentinel-hub', label: null },
      );
    }
    /* Report engine (demo): the same document the server builds, from the demo's sample harvest and the
       field shapes linked from Agro_Structures. Numbers are samples; shapes are the real layer. */
    var repM = path.match(/^\/reports\/(harvest)$/),
      repS = path.match(/^\/reports\/shared\/([^/]+)(\/member)?$/);
    if (path === '/reports/share' && method === 'POST') {
      var tok = 'demo' + Date.now().toString(36);
      try {
        localStorage.setItem('agro_demo_share_' + tok, JSON.stringify(reqBody || {}));
      } catch (e) {}
      return ok({
        token: tok,
        audience: (reqBody && reqBody.audience) || 'org',
        expires_at: new Date(Date.now() + ((reqBody && reqBody.days) || 30) * 864e5).toISOString(),
        path: '/r/' + tok,
      });
    }
    if (repM || repS) {
      var rp = q;
      if (repS) {
        try {
          var sv = JSON.parse(localStorage.getItem('agro_demo_share_' + repS[1]) || 'null');
          if (!sv)
            return { success: false, error: { message: 'This link has expired or was removed', code: 'NOT_FOUND' } };
          rp = sv.params || {};
        } catch (e) {}
      }
      return ok(demoReport(rp));
    }
    /* IoT (demo only): three sample devices whose readings follow a daily curve; nothing is stored. */
    if (path.indexOf('/iot/') === 0) {
      var IOT = [
        {
          device_id: 'demo-d1',
          device: 'Soil probe GH-01',
          kind: 'soil_probe',
          field: 'GH-01',
          ch: [
            ['demo-c1', 'moisture_20cm', 'moisture', '%', 31, 6],
            ['demo-c2', 'moisture_40cm', 'moisture', '%', 36, 4],
            ['demo-c3', 'ec_20cm', 'ec', 'dS/m', 2.4, 0.4],
          ],
        },
        {
          device_id: 'demo-d2',
          device: 'Weather station MH',
          kind: 'weather_station',
          field: null,
          ch: [
            ['demo-c4', 'air_temp', 'temperature', '°C', 27, 7],
            ['demo-c5', 'humidity', 'humidity', '%', 48, 18],
          ],
        },
        {
          device_id: 'demo-d3',
          device: 'Flow meter Pump 2',
          kind: 'flow_meter',
          field: 'NH-03',
          ch: [['demo-c6', 'flow', 'flow', 'm³/h', 14, 6]],
          silent: true,
        },
      ];
      var curve = function (base, amp, t) {
        var h = new Date(t).getUTCHours() + 4;
        return +(base + amp * Math.sin(((h - 9) / 24) * 2 * Math.PI) + Math.sin(t / 7e6) * amp * 0.15).toFixed(2);
      };
      if (path === '/iot/latest') {
        var now = Date.now(),
          out = [];
        IOT.forEach(function (d) {
          d.ch.forEach(function (c) {
            var ts = now - (d.silent ? 5 * 36e5 : 4 * 6e4);
            out.push({
              device_id: d.device_id,
              device: d.device,
              kind: d.kind,
              field: d.field,
              channel_id: c[0],
              key: c[1],
              quantity: c[2],
              unit: c[3],
              ts: new Date(ts).toISOString(),
              value: curve(c[4], c[5], ts),
            });
          });
        });
        return ok(out);
      }
      var serM = path.match(/^\/iot\/channels\/([^/]+)\/series$/);
      if (serM) {
        var cc = null;
        IOT.forEach(function (d) {
          d.ch.forEach(function (c) {
            if (c[0] === serM[1]) cc = c;
          });
        });
        if (!cc) return ok([]);
        var f = Date.parse(q.from),
          t = Date.parse(q.to),
          st = q.step || 'hour',
          stepMs = st === 'raw' ? 9e5 : st === 'day' ? 864e5 : 36e5,
          rows = [];
        for (var x = f; x <= t; x += stepMs) {
          var v = curve(cc[4], cc[5], x);
          rows.push(
            st === 'raw'
              ? { ts: new Date(x).toISOString(), value: v, quality: 0 }
              : {
                  ts: new Date(x).toISOString(),
                  n: st === 'day' ? 96 : 4,
                  min: +(v - cc[5] * 0.3).toFixed(2),
                  avg: v,
                  max: +(v + cc[5] * 0.3).toFixed(2),
                },
          );
        }
        return ok(rows);
      }
      if (path === '/iot/devices' && method === 'POST') {
        var b = reqBody || {};
        return ok({
          device: {
            id: 'demo-new-' + Date.now().toString(36),
            name: b.name,
            kind: b.kind,
            channels: (b.channels || []).map(function (c, i) {
              return { id: 'demo-nc' + i, key: c.key, quantity: c.quantity, unit: c.unit };
            }),
          },
          key: 'iotk_demo_' + Math.random().toString(36).slice(2, 14),
        });
      }
      if (/^\/iot\/devices\/[^/]+\/rotate-key$/.test(path))
        return ok({ key: 'iotk_demo_' + Math.random().toString(36).slice(2, 14) });
      if (path === '/iot/devices')
        return ok(
          IOT.map(function (d) {
            return {
              id: d.device_id,
              name: d.device,
              kind: d.kind,
              field: d.field,
              channels: d.ch.map(function (c) {
                return { id: c[0], key: c[1], quantity: c[2], unit: c[3] };
              }),
            };
          }),
        );
    }
    if (path === '/ai/status')
      return ok({
        configured: true,
        provider: 'agrocloud',
        model: 'built in',
        providers: [{ id: 'agrocloud', label: 'AgroCloud AI', ready: true, model: 'built in', active: true }],
      });
    /* AgroCloud Brain in the demo: kept in this browser only, starts empty (no invented notes). */
    if (path === '/ai/brain' || /^\/ai\/brain\/\d+$/.test(path)) {
      var BK = 'agro.demo.brain',
        bl = [];
      try {
        bl = JSON.parse(localStorage.getItem(BK) || '[]');
      } catch (e) {
        bl = [];
      }
      var bsave = function () {
        try {
          localStorage.setItem(BK, JSON.stringify(bl));
        } catch (e) {}
      };
      if (method === 'POST') {
        var bb = String((reqBody && reqBody.body) || '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 2000);
        var same = bl.filter(function (f) {
          return f.body.toLowerCase() === bb.toLowerCase();
        })[0];
        if (same) return ok(same);
        var nf = {
          id: String(Date.now()),
          body: bb,
          topic: (reqBody && reqBody.topic) || null,
          createdAt: new Date().toISOString(),
          uses: 0,
          createdBy: 'Demo',
        };
        bl.unshift(nf);
        bsave();
        return ok(nf);
      }
      if (method === 'DELETE') {
        var bid = path.split('/').pop(),
          n0 = bl.length;
        bl = bl.filter(function (f) {
          return f.id !== bid;
        });
        bsave();
        return ok({ removed: bl.length < n0 });
      }
      var bq = String(q.q || '').toLowerCase();
      return ok({
        ready: true,
        canTeach: true,
        facts: bq
          ? bl.filter(function (f) {
              return (f.body + ' ' + (f.topic || '')).toLowerCase().indexOf(bq) >= 0;
            })
          : bl,
      });
    }
    if (path === '/ai/agents') return ok(null); /* demo: agents stay in this browser */
    if (path === '/ai/tools')
      return ok({
        tools: [
          'propose_action',
          'list_forms',
          'describe_form',
          'find_locations',
          'query_records',
          'get_record',
          'aggregate_records',
          'query_metric',
          'list_metrics',
          'fields_near',
          'gis_feature_forms',
          'field_index_trend',
          'soil_properties',
          'equipment_positions',
          'weather',
          'sensor_latest',
          'sensor_readings',
          'search_docs',
          'build_report',
          'show_result',
          'show_lesson',
          'app_guide',
        ].map(function (n) {
          return { name: n, status: 'ready' };
        }),
      });
    /* Enhance without a live model: the words only, made specific by fixed rules (no data added). */
    if (path === '/ai/enhance') {
      var et = String((reqBody && reqBody.text) || '')
          .trim()
          .replace(/[?؟.]+$/, ''),
        ear = /[؀-ۿ]/.test(et),
        emap = reqBody && reqBody.map;
      var hasPeriod = ear
        ? /(يوم|أسبوع|اسبوع|شهر|موسم|أمس|امس|اليوم|منذ|\d{4})/.test(et)
        : /\b(day|days|week|month|season|today|yesterday|since|last|this year|\d{4})\b/i.test(et);
      if (emap && !(ear ? /الظاهرة|المحدد/ : /\bin view\b|\bselected\b/i).test(et)) {
        if (ear && /الحقول/.test(et)) et = et.replace(/الحقول/, 'الحقول الظاهرة');
        else if (!ear && /\bfields\b/i.test(et)) et = et.replace(/\bfields\b/i, 'fields in view');
      }
      var hasWhere = ear
        ? /(حقل|حقول|محوري|بيت|موقع|الظاهرة|في [A-Z])/.test(et)
        : /\b(field|fields|pivot|house|site|in view|plot)\b|\b(at|in) [A-Z]{2,}/.test(et);
      var cause = ear
        ? /(ليش|لماذا|سبب|مشكلة|تراجع|نزل|ضعف)/.test(et)
        : /\b(why|losing|drop|fell|weak|problem|bad|stress)\b/i.test(et);
      var out = ear
        ? et +
          (hasWhere ? '' : emap ? ' في الحقول الظاهرة على الخريطة' : ' في كل المواقع') +
          (hasPeriod ? '' : ' خلال آخر 30 يوماً') +
          (cause ? '، مرتبة حسب الأكثر تأثراً مع السبب المحتمل؟' : '، مع الأرقام والمصدر؟')
        : et +
          (hasWhere ? '' : emap ? ' for the fields in view' : ' across my sites') +
          (hasPeriod ? '' : ' in the last 30 days') +
          (cause ? ', ranked by the biggest change, with the likely cause?' : ', with the figures and their source?');
      return ok({ text: out });
    }
    var actM = path.match(/^\/ai\/actions\/([^/]+)\/(confirm|cancel)$/);
    if (actM) {
      window.__AIACT = window.__AIACT || {};
      var cur = window.__AIACT[actM[1]] || 'pending';
      if (cur !== 'pending')
        return { success: false, error: { message: 'This action is already ' + cur + '.', code: 'CONFLICT' } };
      window.__AIACT[actM[1]] = actM[2] === 'confirm' ? 'done' : 'cancelled';
      return ok(
        actM[2] === 'confirm'
          ? {
              id: actM[1],
              status: 'done',
              result: {
                entity: 'task',
                id: 'demo-task',
                link: '/tasks',
                label: 'TSK-' + (1000 + Math.floor(Math.random() * 9000)),
              },
            }
          : { id: actM[1], status: 'cancelled' },
      );
    }
    if (path === '/ai/conversations') return ok(AICONV);
    if (/^\/ai\/conversations\/[^/]+\/messages$/.test(path)) {
      var cid = path.split('/')[3];
      return ok(AIMSG[cid] || []);
    }
    if (/^\/ai\/conversations\/[^/]+$/.test(path) && method === 'DELETE') {
      var did = path.split('/')[3];
      AICONV = AICONV.filter(function (c) {
        return c.id !== did;
      });
      delete AIMSG[did];
      saveAi();
      return ok(null);
    }
    if (path === '/ai/ask') {
      var t = (reqBody && reqBody.text) || '',
        ar = /[؀-ۿ]/.test(t),
        cidA = reqBody && reqBody.conversationId,
        tutor = reqBody && reqBody.mode === 'tutor';
      var META = function (steps, fu) {
        return {
          mode: tutor ? 'tutor' : 'analyst',
          steps: steps.map(function (x) {
            return { tool: 'demo', text: x, ok: true };
          }),
          followups: fu || [],
          ms: 2000 + steps.length * 900,
        };
      };
      if (!cidA) {
        cidA = 'demo-' + Date.now();
      }
      if (
        !AICONV.some(function (c) {
          return c.id === cidA;
        })
      )
        AICONV.unshift({ id: cidA, title: t.slice(0, 60), updated_at: new Date().toISOString() });
      if (!Array.isArray(AIMSG[cidA])) AIMSG[cidA] = [];
      var HF = {
        form_id: '7c774b7b-8363-5887-b013-736ed63651b8',
        form_key: 'harvest.entry',
        title_en: 'Harvest Entry',
        title_ar: 'إدخال الحصاد',
      };
      var PF = {
        form_id: '9d7636be-db18-5857-811d-afafda3efde8',
        form_key: 'ipm.pesticide_spray',
        title_en: 'Pesticide — Spray',
        title_ar: 'المبيدات — رش',
      };
      var msg;
      var atts = (reqBody && reqBody.attachments) || [],
        imgs = atts.filter(function (a) {
          return a.kind === 'image';
        }),
        docs = atts.filter(function (a) {
          return a.kind !== 'image';
        });
      if (reqBody && reqBody.__store && typeof reqBody.__store === 'object') {
        // An answer written by the live agent (demo-agent.js), kept with the chat.
        var sv = reqBody.__store;
        msg = {
          content: String(sv.content || ''),
          artifacts: Array.isArray(sv.artifacts) ? sv.artifacts : [],
          sources: Array.isArray(sv.sources) ? sv.sources : [],
          meta: sv.meta || null,
        };
      } else if (atts.length) {
        var said = imgs.length
          ? ar
            ? 'من ' +
              (imgs.length > 1 ? 'الصور' : 'الصورة') +
              ': اصفرار على الأوراق مع إفرازات لزجة على السطح السفلي، وهذا نمط **الذبابة البيضاء** (ثقة متوسطة، يحتاج تأكيد في الحقل). يطابق رصد NH-01 في 3 نوفمبر (12% من النباتات). أجهز لك مهمة رش بكرة قبل 9:30؟'
            : 'From the ' +
              (imgs.length > 1 ? 'photos' : 'photo') +
              ': yellowing leaves with sticky residue underneath, the pattern of **whitefly** (medium confidence; confirm in the field). It matches the NH-01 scouting of 3 Nov (12% of plants). Shall I prepare a spray task for tomorrow before 09:30?'
          : '';
        if (docs.length)
          said +=
            (said ? '\n\n' : '') +
            (ar
              ? 'قرأت ' +
                docs
                  .map(function (d) {
                    return '**' + d.name + '**';
                  })
                  .join('، ') +
                '. في النظام الحقيقي ألخّص محتواه وأقارنه بسجلات المزرعة؛ هنا العرض تجريبي.'
              : 'I read ' +
                docs
                  .map(function (d) {
                    return '**' + d.name + '**';
                  })
                  .join(', ') +
                '. In the real system I summarise it and compare it with the farm records; this demo only shows the flow.');
        msg = {
          content: said,
          artifacts: [],
          sources: imgs.length
            ? [
                {
                  form_id: 'b1f0b3c6-0000-5000-8000-000000000001',
                  form_key: 'ipm.scouting',
                  title_en: 'Scouting',
                  title_ar: 'الرصد',
                },
              ]
            : [],
          meta: META(
            (imgs.length
              ? [
                  'Looked at ' + imgs.length + ' photo' + (imgs.length > 1 ? 's' : ''),
                  'Compared with recent scouting on the fields',
                ]
              : []
            ).concat(docs.length ? ['Read ' + docs.length + ' attached file' + (docs.length > 1 ? 's' : '')] : []),
            ar ? ['جهز مهمة الرش', 'وش المبيد المناسب؟'] : ['Prepare the spray task', 'Which product fits?'],
          ),
        };
      } else if (tutor || /علمني|teach me|what is a phi|ما هي فترة|how to use/i.test(t)) {
        msg = {
          content: ar
            ? 'جهّزت لك درساً قصيراً عن تسجيل الرش وفترة ما قبل الحصاد. اضغط **Start on screen** وسأمشي معك على الشاشات نفسها.'
            : 'Here is a short lesson on recording a spray and the pre-harvest interval. Press **Start on screen** and I will walk you through the real screens.',
          artifacts: [
            {
              kind: 'lesson',
              title: ar ? 'تسجيل الرش وفترة ما قبل الحصاد' : 'Recording a spray and its PHI',
              steps: [
                {
                  title: ar ? 'افتح تطبيقات المبيدات' : 'Open Pesticide Applications',
                  body: ar
                    ? 'كل رشة تُسجَّل هنا. اضغط **New Application** لتسجيل رشة جديدة: الحقل، المنتج، الجرعة والتاريخ.'
                    : 'Every spray is recorded here. Press **New Application** to record one: field, product, rate and date.',
                  path: '/ipm/pesticide-applications',
                  target: 'New Application',
                },
                {
                  title: ar ? 'ما هي فترة ما قبل الحصاد (PHI)؟' : 'What is the PHI?',
                  body: ar
                    ? 'عدد الأيام التي يجب انتظارها بعد الرش قبل الحصاد. يأخذها النظام من المنتج، ويمنع تسجيل حصاد على الحقل حتى تنتهي.'
                    : 'The number of days to wait after spraying before you harvest. AgroCloud takes it from the product and blocks harvest entries on that field until the days pass.',
                  path: '/ipm/pesticide-applications',
                  target: 'PHI',
                  check: {
                    question: ar
                      ? 'منتج فترته 7 أيام ورششت يوم الأحد. متى تحصد؟'
                      : 'A product has a 7-day PHI and you spray on Sunday. When can you harvest?',
                    options: ar
                      ? ['السبت', 'الأحد القادم بعد 7 أيام كاملة', 'غداً إذا غُسل الثمر']
                      : ['Saturday', 'Next Sunday, after 7 full days', 'Tomorrow, if the fruit is washed'],
                    answer: 1,
                  },
                },
                {
                  title: ar ? 'تابع الحقول الموقوفة' : 'Follow the fields on hold',
                  body: ar
                    ? 'سجل PHI يبيّن كل حقل عليه فترة سارية ومتى تنتهي. الآن **GH-02** موقوف حتى 25 نوفمبر.'
                    : 'The PHI audit log lists every field with a running interval and when it ends. Right now **GH-02** is on hold until 25 Nov.',
                  path: '/audit/phi-audit-log',
                  target: 'PHI Audit Log',
                },
                {
                  title: ar ? 'تراه أيضاً في الصفحة الرئيسية' : 'You also see it on Home',
                  body: ar
                    ? 'في بطاقة اليوم يظهر **Hold harvest · GH-02** كأول تنبيه، لأنه يحتاج قراراً اليوم.'
                    : 'The Today card shows **Hold harvest · GH-02** first, because it needs a decision today.',
                  path: '/',
                  target: 'Site 1 today',
                },
              ],
            },
          ],
          sources: [],
          meta: META(
            [
              'Read the question as: teach how to record a spray and what the PHI means',
              'Found the screens that do this',
              'Checked which fields are on PHI hold now',
              'Prepared a lesson: 4 steps, 1 check',
            ],
            ar
              ? ['علمني كيف أسجل الحصاد', 'ما هو وقت الدخول الآمن بعد الرش؟']
              : ['Teach me to enter harvest', 'What is the re-entry interval?'],
          ),
        };
      } else if (
        /\b(colou?r|paint|shade|heat\s*map|choropleth)\b|لوّ?ن|تلوين|خريطة\s+حرارية/i.test(t) &&
        reqBody.context &&
        reqBody.context.map &&
        Array.isArray(reqBody.context.map.fields) &&
        reqBody.context.map.fields.length > 1
      ) {
        // Asked on the map to colour the fields: a sample table over the fields in view, so the map can be coloured by it.
        var cf = reqBody.context.map.fields.slice(0, 8),
          cv = [18.4, 15.1, 12.6, 9.9, 8.1, 7.4, 6.0, 3.2];
        var rowsC = cf.map(function (n, i) {
          return { field: n, harvest_t: cv[i], records: 12 - i };
        });
        msg = {
          content: ar
            ? '**' +
              cf[0] +
              '** الأعلى بـ **18.4 t**، و**' +
              cf[cf.length - 1] +
              '** الأدنى بـ **' +
              cv[cf.length - 1] +
              ' t**. لوّنت الخريطة بالأطنان: الأغمق أكثر.'
            : '**' +
              cf[0] +
              '** led with **18.4 t** and **' +
              cf[cf.length - 1] +
              '** was lowest with **' +
              cv[cf.length - 1] +
              ' t**. The map is coloured by tonnes, darker is more.',
          artifacts: [
            {
              kind: 'table',
              title: ar ? 'الحصاد لكل حقل · هذا الأسبوع' : 'Harvest per field · this week',
              columns: ['field', 'harvest_t', 'records'],
              units: { harvest_t: 't' },
              rows: rowsC,
              total: rowsC.length,
              chart: null,
              highlight: 'harvest_t',
              source: 'Harvest records',
              form: HF,
            },
          ],
          sources: [HF],
          meta: META(
            [
              'Read the question as: colour the fields in view by harvest this week',
              'Summed Harvest Entry per field',
              'Coloured the map by tonnes',
            ],
            ar ? ['أي حقل نزل عن الأسبوع الماضي؟', 'لوّن حسب NDVI'] : ['Which fell from last week?', 'Colour by NDVI'],
          ),
        };
      } else if (
        /(this week|last 14 days|from its latest records|هذا الأسبوع|آخر 14|من آخر السجلات)/i.test(t) &&
        /\b(GH|NH|P|PIVOT)[\s_-]?\d{1,3}\b/i.test(t) &&
        /(doing|EC|pH|irrigation|harvest|grade|scouting|spray|حال|الري|حصاد|الرصد|الرش)/i.test(t)
      ) {
        // A covered house asked about from its records (the satellite cannot see under a roof): the demo reads its harvest entries.
        var hf = t.match(/\b(GH|NH|P|PIVOT)[\s_-]?(\d{1,3})\b/i) || [],
          hname = (hf[1] || '').toUpperCase() + ' ' + String(hf[2] || '').padStart(2, '0');
        var today2 = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai' }).format(new Date()),
          wk = new Date(today2 + 'T00:00:00Z');
        wk.setUTCDate(wk.getUTCDate() - 6);
        var wkFrom = wk.toISOString().slice(0, 10);
        var hr = (
          (body('/api/v1/harvests?start_date=' + wkFrom + '&end_date=' + today2, 'GET', null) || {}).data || []
        ).filter(function (h) {
          return (
            String(h.fieldName || '')
              .replace(/[\s_-]/g, '')
              .toUpperCase() === hname.replace(/\s/g, '')
          );
        });
        var kg = hr.reduce(function (a, h) {
          return a + (Number(h.quantity || h.totalQuantity || h.total_quantity) || 0);
        }, 0);
        var formQ = /\b(EC|pH|irrigation|scouting|sprays?)\b|الري|الرصد|الرش/i.test(t) && !/harvest|حصاد/i.test(t);
        msg = {
          content: formQ
            ? ar
              ? '## ' +
                hname +
                ' · من السجلات\n\nفي النظام الحقيقي أقرأ استمارات **EC/pH والري** و**الرصد والرش** لهذا البيت للفترة المطلوبة. العرض التجريبي لا يحمل هذه السجلات، لذلك لا أعطي أرقامًا هنا.'
              : '## ' +
                hname +
                " · from its records\n\nOn the AgroCloud server I read this house's **EC/pH and irrigation** and **scouting and spray** entries for the period. The demo does not carry those records, so I give no figures here."
            : hr.length
              ? ar
                ? '## ' +
                  hname +
                  ' · هذا الأسبوع\n\n' +
                  hr.length +
                  ' إدخالات حصاد، المجموع **' +
                  Math.round(kg).toLocaleString('en-US') +
                  ' كغ** من ' +
                  wkFrom +
                  ' إلى ' +
                  today2 +
                  '.'
                : '## ' +
                  hname +
                  ' · this week\n\n' +
                  hr.length +
                  ' harvest entries, **' +
                  Math.round(kg).toLocaleString('en-US') +
                  ' kg** in all, ' +
                  wkFrom +
                  ' to ' +
                  today2 +
                  '.'
              : ar
                ? '## ' +
                  hname +
                  ' · هذا الأسبوع\n\nلا توجد إدخالات حصاد لهذا البيت من ' +
                  wkFrom +
                  ' إلى ' +
                  today2 +
                  '.'
                : '## ' +
                  hname +
                  ' · this week\n\nNo harvest entries for this house from ' +
                  wkFrom +
                  ' to ' +
                  today2 +
                  '.',
          artifacts: [],
          sources: formQ ? [] : [HF],
          meta: META(
            [
              'Read the question as: ' + hname + ' from its records',
              'Read Harvest Entry for ' + hname + ', ' + wkFrom + ' to ' + today2,
            ],
            [],
          ),
        };
      } else if (reqBody.agent && /You are a supervisor/.test(reqBody.agent.instructions || '')) {
        // A supervisor agent: the demo has no live model, so its specialists cannot read the records.
        // It says so plainly instead of a saved answer about a field nobody asked about (no invented figures).
        msg = {
          content: ar
            ? 'هذا عرض تجريبي بلا نموذج حي، فلا يستطيع الوكلاء قراءة السجلات هنا. اسأل عن حقل واحد (اكتب @ واختره) فأجيب من سجلاته: الري، EC/pH، الحصاد. أو اسأل عن NDVI أو NDMI للمنطقة الظاهرة فأقرأها من القمر الصناعي.'
            : 'This demo has no live model, so the agents cannot read the records here. Ask about one field (type @ and pick it) and I answer from its records: irrigation, EC/pH, harvest. Or ask for the NDVI or NDMI of the area in view and I read it from the satellite.',
          artifacts: [],
          sources: [],
          meta: META(
            ['Read the question', 'No live model in this demo'],
            ar
              ? ['NDMI للمنطقة الظاهرة', 'NDVI للمنطقة الظاهرة']
              : ['NDMI of the area in view', 'NDVI of the area in view'],
          ),
        };
      } else if (
        window.__SCOUT &&
        /^(tomorrow|بكرة|بكره|غدا|غداً|(mon|tue|wed|thu|fri|sat|sun)\w* \d{1,2} \w{3}|pick a date|اختر تاريخ|\d{4}-\d{2}-\d{2})/i.test(
          t.trim(),
        )
      ) {
        // The answer to the agent's one question: the task, ready to confirm.
        var sc = window.__SCOUT,
          pickD = /pick|اختر/i.test(t);
        if (pickD) {
          msg = { content: '', artifacts: [], sources: [], meta: META(['Read the answer as: a date to pick'], []) };
          msg.meta.ask = ar ? 'اكتب التاريخ، مثلاً 2026-12-12' : 'Type the date, for example 2026-12-12';
        } else {
          var dm = t.match(/\d{4}-\d{2}-\d{2}/),
            due = dm
              ? dm[0]
              : /tomorrow|بكر|غد/i.test(t)
                ? new Date(Date.now() + 86400000 + 4 * 3600000).toISOString().slice(0, 10)
                : sc.d2;
          window.__SCOUT = null;
          msg = {
            content: '',
            artifacts: [
              {
                kind: 'action',
                id: 'demo-act-' + Date.now(),
                action: 'create_task',
                title: ar ? 'مهمة جديدة · كشف الحقول الضعيفة' : 'New task · Scout weak fields',
                lines: [
                  [ar ? 'الحقول' : 'Fields', sc.fields.join(' · ')],
                  [ar ? 'الموعد' : 'Due', due],
                  [ar ? 'المكلّف' : 'Assign', ar ? 'فريق الحقل' : 'Field team'],
                ],
                status: 'pending',
              },
            ],
            sources: [],
            meta: META(['Read the answer as: the day', 'Prepared the task for you to confirm'], []),
          };
        }
      } else if (
        /(plan|schedule|خطط|جدول|رتب).{0,20}(scout|كشف|رصد)|(scout|كشف|رصد).{0,20}(weak|ضعيف|ضعيفة|losing)/i.test(t)
      ) {
        // Plan scouting: the fields first, then one question (the day) with quick replies.
        var mf =
          reqBody.context && reqBody.context.map && Array.isArray(reqBody.context.map.fields)
            ? reqBody.context.map.fields
            : [];
        var sf = (mf.length ? mf : ['NH-01', 'GH-02', 'PIVOT 3']).slice(0, 3),
          chg = [-0.12, -0.09, -0.07];
        var d2 = new Date(Date.now() + 2 * 86400000 + 4 * 3600000),
          d2s = d2.toISOString().slice(0, 10),
          d2l = d2.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
        window.__SCOUT = { fields: sf, d2: d2s };
        msg = {
          content: ar
            ? '**' + sf.length + ' حقول** في العرض فقدت أكثر NDVI خلال آخر 30 يوماً.'
            : '**' + sf.length + ' fields** in view lost the most NDVI in the last 30 days.',
          artifacts: [
            {
              kind: 'table',
              title: ar ? 'تغير NDVI · 30 يوماً' : 'NDVI change · 30 days',
              columns: ['field', 'ndvi_change'],
              rows: sf.map(function (f, i) {
                return { field: f, ndvi_change: chg[i] };
              }),
              total: sf.length,
              highlight: 'ndvi_change',
            },
          ],
          sources: [],
          meta: META(
            [
              'Read the question as: plan scouting for the weakest fields',
              'Compared NDVI for the last 30 days with the 30 before',
            ],
            [],
          ),
        };
        msg.meta.ask = ar ? 'أي يوم يذهب الكشّاف؟' : 'Which day should the scout go?';
        msg.meta.choices = [
          { label: ar ? 'بكرة' : 'Tomorrow', icon: 'date' },
          { label: d2l, send: d2s },
          { label: ar ? 'اختر تاريخ' : 'Pick a date' },
        ];
      } else if (/agronomist|مهندس زراعي|مهندساً زراعياً/i.test(t)) {
        msg = {
          content: ar
            ? 'سأرسلها للمهندس الزراعي مع السؤال والحقول والأرقام. أكّد للإرسال.'
            : 'I will send it to the agronomist with the question, the fields and the figures. Confirm to send.',
          artifacts: [
            {
              kind: 'action',
              id: 'demo-act-' + Date.now(),
              action: 'create_task',
              title: ar ? 'تحويل إلى مهندس زراعي' : 'Hand over to an agronomist',
              lines: [
                [ar ? 'إلى' : 'To', ar ? 'المشرف الزراعي' : 'Agronomist (supervisor)'],
                [ar ? 'مرفق' : 'With', ar ? 'السؤال، الحقول، الأرقام، المصادر' : 'Question, fields, figures, sources'],
              ],
              status: 'pending',
            },
          ],
          sources: [],
          meta: META(['Read the question as: hand over to a person', 'Attached this chat as context'], []),
        };
      } else if (
        /^\s*(hi|hello|hey|good (morning|evening)|مرحبا|السلام|هلا|اهلا|أهلا|صباح|مساء)\b/i.test(t) &&
        t.length < 40
      ) {
        var onMapG = reqBody.context && reqBody.context.map;
        msg = {
          content: ar
            ? onMapG
              ? 'أهلاً. اسألني عن الحقول الظاهرة، أو اكتب اسم حقل أو Farm_Code لأنقلك إليه.'
              : 'أهلاً. اسألني عن الحصاد أو المياه أو EC/pH أو الرش أو صحة الحقول، وأجيب من سجلات مزرعتك.'
            : onMapG
              ? 'Hello. Ask about the fields in view, or type a field name or Farm_Code and I will fly there.'
              : 'Hello. Ask me about harvest, water, EC/pH, sprays or field health, and I answer from your farm records.',
          artifacts: [],
          sources: [],
          meta: META(
            ['Read the question as: a greeting'],
            onMapG
              ? ar
                ? ['الحقول اللي تفقد قوتها', 'الطقس هذا الأسبوع']
                : ['Fields losing vigour', 'Weather this week']
              : ar
                ? ['الحصاد هذا الأسبوع', 'الحقول بدون إدخال اليوم']
                : ['Harvest this week', 'Fields with no entry today'],
          ),
        };
      } else if (
        /stands out|explain what|attention here|summari[sz]e|overview of|اشرح|لخص|لخّص|ملخص|هالصفحة|هذه الصفحة/i.test(t)
      ) {
        var pg = (reqBody.context && reqBody.context.title) || (ar ? 'هذه الصفحة' : 'this page');
        var rowsP = [
          {
            field: 'GH-02',
            why: ar ? 'موقوف حتى انتهاء فترة ما قبل الحصاد' : 'PHI hold, no harvest until 25 Nov',
            change: '−3,900 kg',
          },
          {
            field: 'NH-01',
            why: ar ? 'ذبابة بيضاء على 12% من النباتات' : 'Whitefly on 12% of plants',
            change: '−2,140 kg',
          },
          { field: 'GH-01', why: ar ? 'أعلى حقل هذا الشهر' : 'Best field this month', change: '+1,210 kg' },
        ];
        msg = {
          content: ar
            ? 'في **' +
              pg +
              '** أبرز ما يظهر: الأسبوع 46 أقل بـ **21%** من الأسابيع حوله. السبب حقلان: **GH-02** موقوف بسبب فترة ما قبل الحصاد، و**NH-01** نزل بعد ظهور الذبابة البيضاء.'
            : 'On **' +
              pg +
              '** the thing that stands out is week 46, **21% below** the weeks around it. Two fields explain it: **GH-02** was on PHI hold and **NH-01** dropped after whitefly was found.',
          artifacts: [
            {
              kind: 'table',
              title: ar ? 'ما يفسّر الأسبوع 46' : 'What explains week 46',
              columns: ['field', 'why', 'change'],
              rows: rowsP,
              total: 3,
              chart: null,
              form: HF,
            },
          ],
          sources: [HF, PF],
          meta: META(
            [
              'Read the question as about the screen “' + pg + '”',
              'Summed harvest per field for weeks 45 to 47',
              'Checked sprays and scouting on the fields that fell',
              'Built the table',
            ],
            ar
              ? ['ظلّل الحقلين على الرسم', 'قارن GH-02 بالأسبوع القادم', 'علمني هالصفحة']
              : ['Compare with week 47', 'Show only greenhouses', 'Teach me this page'],
          ),
        };
      } else if (
        /ndvi|vegetation|vigou?r|field health|index time series|live index|how is .+ doing|need.* attention here|الغطاء النباتي|صحة النبات|وش وضع|تحتاج متابعة/i.test(
          t,
        )
      ) {
        var rowsV = [
          {
            field: 'PIVOT 3',
            site: 'Al Ain Pivots',
            ndvi_now: 0.41,
            change: -0.18,
            likely_cause: ar ? 'المياه أقل 31% منذ 24 نوفمبر' : 'Water −31% since 24 Nov',
          },
          {
            field: 'PIVOT 2',
            site: 'Al Ain Pivots',
            ndvi_now: 0.52,
            change: -0.11,
            likely_cause: ar ? 'المياه أقل 18%' : 'Water −18%',
          },
          {
            field: 'P-07',
            site: 'MH · Site 1',
            ndvi_now: 0.48,
            change: -0.09,
            likely_cause: ar ? 'EC الخارج فوق 4.2' : 'EC out above 4.2',
          },
        ];
        // Asked from the map: the sample answer names fields that are actually in view, so the map can light them up.
        var mapF =
          reqBody && reqBody.context && reqBody.context.map && Array.isArray(reqBody.context.map.fields)
            ? reqBody.context.map.fields
            : [];
        var selF = reqBody && reqBody.context && reqBody.context.map && reqBody.context.map.selected;
        if (reqBody.context && reqBody.context.map && !mapF.length) {
          msg = {
            content: ar
              ? 'لا توجد حقول ظاهرة على الخريطة بعد. قرّب إلى المزرعة أو شغّل طبقة الحقول ثم اسأل مرة أخرى.'
              : 'No fields are in view yet. Zoom to the farm or turn on the fields layer, then ask again.',
            artifacts: [],
            sources: [],
            meta: META(['Read the map: no named fields in view'], []),
          };
        } else {
          if (mapF.length) {
            var pick = (selF ? [selF] : [])
              .concat(
                mapF.filter(function (n) {
                  return n !== selF;
                }),
              )
              .slice(0, 3);
            rowsV = rowsV.slice(0, pick.length).map(function (r, i) {
              return Object.assign({}, r, { field: pick[i], site: ar ? 'على الخريطة' : 'In view' });
            });
          }
          var topF = rowsV[0].field,
            nF = rowsV.length;
          msg = {
            content: ar
              ? '**' + nF + ' حقول** نزل فيها NDVI خلال 30 يوماً. الأكبر: **' + topF + '** −0.18، والمياه أقل 31%.'
              : '**' + nF + ' fields** fell in 30 days. Biggest: **' + topF + '** −0.18, water cut 31%.',
            artifacts: [
              {
                kind: 'table',
                title: ar ? 'حقول ينخفض فيها NDVI' : 'Fields with falling NDVI',
                subtitle: ar
                  ? 'الحقول المفتوحة والبيفوتات · آخر 30 يوماً مقابل الثلاثين قبلها · Sentinel-2'
                  : 'Open fields and pivots · last 30 days vs the 30 before · Sentinel-2',
                columns: ['field', 'site', 'ndvi_now', 'change', 'likely_cause'],
                rows: rowsV,
                total: 3,
                chart: { type: 'bar', x: 'field', y: ['change'] },
                highlight: 'change',
                units: { ndvi_now: '', change: '' },
                kpis: [
                  {
                    label: ar ? 'حقول تنخفض' : 'Fields falling',
                    value: nF,
                    note: mapF.length
                      ? ar
                        ? 'من الحقول الظاهرة'
                        : 'of the fields in view'
                      : ar
                        ? 'من 118 حقلاً مفتوحاً'
                        : 'of 118 open fields',
                    tone: 'watch',
                  },
                  { label: ar ? 'أكبر نزول' : 'Largest drop', value: -0.18, note: topF, tone: 'risk' },
                  {
                    label: ar ? 'متوسط NDVI الآن' : 'NDVI now, average',
                    value: 0.47,
                    note: ar ? 'متوسط للغطاء' : 'moderate canopy',
                    tone: 'neutral',
                  },
                  {
                    label: ar ? 'المياه في ' + topF : 'Water at ' + topF,
                    value: '−31%',
                    note: ar ? 'منذ 24 نوفمبر' : 'since 24 Nov',
                    tone: 'risk',
                  },
                ],
                insights: [
                  {
                    tone: 'risk',
                    text: ar
                      ? topF + ' نزل 0.18 بعد خفض المياه 31% منذ 24 نوفمبر: أعد الري لمعدله وافحص الصمام.'
                      : topF + ' fell 0.18 after water was cut 31% on 24 Nov: restore the dose and check the valve.',
                  },
                ]
                  .concat(
                    rowsV[1]
                      ? [
                          {
                            tone: 'watch',
                            text: ar
                              ? rowsV[1].field + ' نزل 0.11 مع مياه أقل 18%: نفس السبب بدرجة أخف.'
                              : rowsV[1].field + ' fell 0.11 with 18% less water: the same cause, milder.',
                          },
                        ]
                      : [],
                  )
                  .concat(
                    rowsV[2]
                      ? [
                          {
                            tone: 'watch',
                            text: ar
                              ? rowsV[2].field + ': EC الخارج فوق 4.2، غسل بالماء قد يعيد النمو.'
                              : rowsV[2].field + ': drain EC above 4.2; a leaching irrigation should bring it back.',
                          },
                        ]
                      : [],
                  ),
              },
            ],
            sources: [],
            meta: META(
              [
                'Read the question as: open fields and pivots with falling NDVI',
                'Compared the field index for the last 30 days with the 30 before',
                'Checked irrigation and EC/pH entries on the fields that fell',
                'Built the table',
              ],
              ar
                ? ['قارن بالموسم الماضي', 'المياه لكل بيفوت', 'سوّ مهام كشف للحقول الثلاثة']
                : ['Compare with last season', 'Water per pivot', 'Create scouting tasks for the 3 fields'],
            ),
          };
        }
      } else if (/missing|no .*entry|بدون إدخال|ناقص|لم ت?سجل/i.test(t)) {
        var rowsM = [
          { field: 'NH-02', site: 'AD · Site 1', missing: 'EC/pH, Irrigation' },
          { field: 'GH-02', site: 'MH · Site 1', missing: 'Harvest' },
          { field: 'P-04', site: 'MH · Site 1', missing: 'EC/pH' },
        ];
        msg = {
          content: ar
            ? '**3 حقول** بدون إدخال اليوم. **NH-02** ينقصه EC/pH والري معاً.'
            : '**3 fields** have no entry yet today. **NH-02** is missing both EC/pH and irrigation.',
          artifacts: [
            {
              kind: 'table',
              title: ar ? 'الإدخالات الناقصة اليوم' : 'Missing entries today',
              columns: ['field', 'site', 'missing'],
              rows: rowsM,
              total: 3,
              chart: null,
            },
          ],
          sources: [],
          meta: META(
            [
              'Read the question as: fields with no entry today',
              'Checked EC/pH, Irrigation and Harvest entries for today',
              'Built the list',
            ],
            ar ? ['ذكّر مشرفي المواقع', 'نفس الشي لأمس'] : ['Remind the site supervisors', 'Same for yesterday'],
          ),
        };
      } else if (/weather|طقس|et₀|rain|مطر/i.test(t)) {
        var rowsW = [
          { site: 'MH · Site 1', max_temp_c: 29.4, min_temp_c: 17.8, rain_mm: 0, wind_kmh: 14, et0_mm: 31.2 },
          { site: 'AD · Site 1', max_temp_c: 30.1, min_temp_c: 18.6, rain_mm: 2.4, wind_kmh: 17, et0_mm: 33.0 },
          { site: 'Al Ain Pivots', max_temp_c: 31.0, min_temp_c: 15.9, rain_mm: 0, wind_kmh: 19, et0_mm: 35.6 },
        ];
        msg = {
          content: ar
            ? 'الأسبوع الماضي كان جافاً تقريباً (أمطار **2.4 مم** في AD فقط). أعلى تبخر نتح في **Al Ain Pivots** (**35.6 مم**)، لذا الري المعطى هناك يجب أن يغطي ذلك.'
            : 'Last week was nearly dry (**2.4 mm** of rain, at AD only). ET₀ was highest at **Al Ain Pivots** (**35.6 mm**), so the water given there has to cover it.',
          artifacts: [
            {
              kind: 'table',
              title: ar ? 'الطقس لكل موقع — آخر 7 أيام' : 'Weather per site — last 7 days',
              subtitle: 'Open-Meteo · ' + (ar ? 'آخر 7 أيام' : 'last 7 days'),
              columns: ['site', 'max_temp_c', 'min_temp_c', 'rain_mm', 'wind_kmh', 'et0_mm'],
              rows: rowsW,
              total: 3,
              highlight: 'et0_mm',
              units: { max_temp_c: '°C', min_temp_c: '°C', rain_mm: 'mm', wind_kmh: 'km/h', et0_mm: 'mm' },
              kpis: [
                {
                  label: ar ? 'أعلى حرارة' : 'Highest max',
                  value: 31,
                  unit: '°C',
                  note: 'Al Ain Pivots',
                  tone: 'neutral',
                },
                {
                  label: ar ? 'الأمطار' : 'Rain',
                  value: 2.4,
                  unit: 'mm',
                  note: ar ? 'AD فقط' : 'AD only',
                  tone: 'watch',
                },
                { label: 'ET₀', value: 35.6, unit: 'mm', note: 'Al Ain Pivots', tone: 'watch' },
                {
                  label: ar ? 'العجز المائي' : 'Water deficit',
                  value: 33.2,
                  unit: 'mm',
                  note: ar ? 'ET₀ ناقص المطر' : 'ET₀ minus rain',
                  tone: 'risk',
                },
              ],
              insights: [
                {
                  tone: 'watch',
                  text: ar
                    ? 'الأسبوع جاف تقريباً: كل حاجة المحصول من الري.'
                    : 'A nearly dry week: the crop needs all its water from irrigation.',
                },
                {
                  tone: 'good',
                  text: ar ? 'لا أيام إجهاد حراري (≥38 °م) هذا الأسبوع.' : 'No heat-stress days (≥ 38 °C) this week.',
                },
              ],
              chart: null,
            },
          ],
          sources: [],
          meta: META(
            [
              'Read the question as: weather per site',
              'Summed daily weather for the period (Open-Meteo archive)',
              'Compared ET₀ with irrigation entries',
              'Built the table',
            ],
            ar
              ? ['قارن التبخر بالري لكل حقل', 'نفس الشي للشهر']
              : ['ET₀ against water per field', 'Same for the month'],
          ),
        };
      } else if (
        /report/i.test(t) &&
        /ec\/ph|fertigation|irrigation|water|efficiency|pump|inventory|scouting|pests|biological|bee|trace|gps|machine/i.test(
          t,
        ) &&
        !/harvest|حصاد|spray|phi/i.test(t)
      ) {
        var topic = (t.match(/^(?:weekly|monthly|season-so-far)?\s*(.+?) report/i) || [0, ar ? 'هذا' : 'this'])[1];
        msg = {
          content: ar
            ? 'في النظام الحقيقي يبني الوكيل تقرير **' +
              topic +
              '** من سجلاته، مع ما يحتاج انتباهك وخريطة الحقول وملفات Excel وWord وPDF. هذه النسخة التجريبية فيها بيانات نموذجية للحصاد وNDVI والمبيدات والحساسات والطقس فقط.'
            : 'In the real system the agent builds the **' +
              topic +
              '** report from its records, with what needs attention, a field map, and Excel, Word and PDF. This demo has sample data for harvest, NDVI, sprays, sensors and weather only.',
          artifacts: [],
          sources: [],
          meta: META(
            ['Read the question as: ' + topic + ' report', 'Found the forms that hold it'],
            ar
              ? ['تقرير الحصاد الأسبوعي', 'الحقول اللي نزل فيها NDVI']
              : ['Weekly harvest report', 'Fields that lost NDVI'],
          ),
        };
      } else if (/تقرير|report/i.test(t) && !/pesticide|مبيد|spray|cost|sensor|soil|moisture|phi/i.test(t)) {
        var rper = /شهر|month/i.test(t)
          ? 'month'
          : /يوم|daily|day/i.test(t)
            ? 'day'
            : /موسم|season/i.test(t)
              ? 'season'
              : /سنة|سنوي|year/i.test(t)
                ? 'year'
                : 'week';
        var rdoc = demoReport({ period: rper, lang: ar ? 'ar' : 'en', site_id: '' });
        var top3 = rdoc.findings
          .slice(0, 2)
          .map(function (f) {
            return '**' + f.title + '**';
          })
          .join(ar ? ' و' : ' and ');
        msg = {
          content: ar
            ? 'هذا ' +
              rdoc.title +
              ' (' +
              rdoc.period.label +
              '). ' +
              rdoc.summary[0] +
              (top3 ? ' أهم ما يحتاج انتباهك: ' + top3 + '.' : '')
            : 'Here is the ' +
              rdoc.title.toLowerCase() +
              ' (' +
              rdoc.period.label +
              '). ' +
              rdoc.summary[0] +
              (top3 ? ' What needs attention first: ' + top3 + '.' : ''),
          artifacts: [{ kind: 'report', report: 'harvest', params: { period: rper, date: rdoc.period.to }, doc: rdoc }],
          sources: rdoc.sources,
          meta: META(
            [
              'Read the question as: ' + rper + ' harvest report',
              'Summed Harvest Entry by field for this and the previous period',
              'Checked drops, fields with no entry and grade A share',
              'Built the report with the field map',
            ],
            ar
              ? ['نفس التقرير للشهر', 'اعرض الحقول اللي نزلت فقط', 'سوّ مهمة للحقل الأضعف']
              : ['Same report for the month', 'Only the fields that fell', 'Create a task for the weakest field'],
          ),
        };
      } else if (/مهمة|task/i.test(t)) {
        var fmm = t.match(/\b(GH|NH|P|PIVOT)[\s_-]?(\d{1,3})\b/i),
          mapSel = reqBody.context && reqBody.context.map && reqBody.context.map.selected;
        var fm = fmm
          ? fmm[1].toUpperCase() + (fmm[1].length > 2 ? ' ' : '-') + (fmm[2].length < 2 ? '0' : '') + fmm[2]
          : mapSel || 'GH-02';
        var dd = new Date(Date.now() + 86400000 + 4 * 3600000).toISOString().slice(0, 10);
        msg = {
          content: ar
            ? 'جهّزت المهمة. راجعها واضغط **Confirm** لإنشائها، ولن يتغير شيء قبل ذلك.'
            : 'The task is ready. Check it and press **Confirm** to create it; nothing changes before that.',
          artifacts: [
            {
              kind: 'action',
              id: 'demo-act-' + Date.now(),
              action: 'create_task',
              title: ar ? 'New task: فحص النقّاطات' : 'New task: Check the drippers',
              lines: [
                ['Priority', 'medium'],
                ['Field', fm + ' · Site 1'],
                ['Due', dd],
              ],
              status: 'pending',
            },
          ],
          sources: [],
        };
      } else if (/حصاد|harvest|انتاج|إنتاج|نزل/i.test(t)) {
        var rows = [
          { zone: 'MH', field: 'GH-01', sum_total_quantity: 800, records: 12 },
          { zone: 'MH', field: 'GH-02', sum_total_quantity: 450, records: 9 },
          { zone: 'AD', field: 'NH-01', sum_total_quantity: 320, records: 6 },
          { zone: 'AD', field: 'NH-02', sum_total_quantity: 210, records: 4 },
        ];
        msg = {
          content: ar
            ? 'إجمالي الحصاد في **أكتوبر 2026** بلغ **1,780 كجم** من 4 حقول. أعلى حقل **GH-01** (800 كجم).\n\n- المصدر: استمارة إدخال الحصاد\n- الفترة: 1–31 أكتوبر'
            : 'Total harvest in **October 2026** was **1,780 kg** from 4 fields; highest **GH-01** (800 kg).',
          artifacts: [
            {
              kind: 'table',
              title: ar ? 'الحصاد لكل حقل — أكتوبر 2026' : 'Harvest per field — October 2026',
              columns: ['zone', 'field', 'sum_total_quantity', 'records'],
              rows: rows,
              total: 4,
              chart: { type: 'bar', x: 'field', y: ['sum_total_quantity'] },
              form: HF,
            },
          ],
          sources: [HF],
        };
      } else if (/مبيد|تكلفة|pesticide|cost/i.test(t)) {
        var rows2 = [
          { site: 'MH · Site 1', sum_cost: 4210, records: 6 },
          { site: 'AD · Site 1', sum_cost: 2890, records: 4 },
          { site: 'AF · Site 2', sum_cost: 1350, records: 2 },
        ];
        msg = {
          content: ar
            ? 'تكلفة المبيدات هذا الموسم **8,450** موزعة على 3 مواقع، أعلاها **MH · Site 1**.'
            : 'Pesticide cost this season is **8,450** across 3 sites; highest **MH · Site 1**.',
          artifacts: [
            {
              kind: 'table',
              title: ar ? 'تكلفة المبيدات لكل موقع — موسم 2025-2026' : 'Pesticide cost per site — 2025-2026',
              columns: ['site', 'sum_cost', 'records'],
              rows: rows2,
              total: 3,
              chart: { type: 'pie', x: 'site', y: ['sum_cost'] },
              form: PF,
            },
          ],
          sources: [PF],
        };
      } else if (/فترة ما قبل الحصاد|phi/i.test(t)) {
        var rows3 = [
          { field: 'GH-02', product_name: 'Actara 25 WG', phi_end_date: '2026-11-10' },
          { field: 'NH-01', product_name: 'Movento 150 OD', phi_end_date: '2026-11-09' },
        ];
        msg = {
          content: ar
            ? 'يوجد **حقلان** ضمن فترة ما قبل الحصاد الآن؛ لا تحصد منهما قبل التواريخ في الجدول.'
            : '**2 fields** are inside an active PHI now; do not harvest them before the dates shown.',
          artifacts: [
            {
              kind: 'table',
              title: ar ? 'الحقول ضمن فترة ما قبل الحصاد' : 'Fields inside an active PHI',
              columns: ['field', 'product_name', 'phi_end_date'],
              rows: rows3,
              total: 2,
              chart: null,
              form: PF,
            },
          ],
          sources: [PF],
        };
      } else if (/خصائص التربة|قوام|ph|كربون|texture|soil propert|openlandmap/i.test(t)) {
        var rows5 = [
          { property: 'Soil pH (H2O)', unit: 'pH', '0cm': 8.1, '30cm': 8.2, '60cm': 8.3 },
          { property: 'Organic carbon', unit: 'g/kg', '0cm': 5, '30cm': 3, '60cm': 2 },
          { property: 'Clay', unit: '%', '0cm': 9, '30cm': 11, '60cm': 12 },
          { property: 'Sand', unit: '%', '0cm': 78, '30cm': 76, '60cm': 74 },
          { property: 'Bulk density', unit: 'kg/m³', '0cm': 1520, '30cm': 1550, '60cm': 1580 },
          { property: 'Water at field capacity (33 kPa)', unit: '% vol', '0cm': 14, '30cm': 15, '60cm': 16 },
          {
            property: 'Texture class (USDA)',
            unit: '',
            '0cm': 'Loamy sand',
            '30cm': 'Loamy sand',
            '60cm': 'Sandy loam',
          },
        ];
        msg = {
          content: ar
            ? 'تربة الحقل **GH-01** رملية طميية، قلوية قليلاً (**pH 8.1**) وفقيرة بالكربون العضوي (**5 g/kg**)، والسعة الحقلية منخفضة (**14%**) — الري المتقارب بكميات صغيرة أنسب.\n\n- المصدر: خرائط التربة العالمية OpenLandMap (250 م) — قيم تقديرية، أكّدها بتحليل مختبر.'
            : 'Field **GH-01** is a loamy sand, slightly alkaline (**pH 8.1**), low in organic carbon (**5 g/kg**) with low field capacity (**14%**) — short, frequent irrigation suits it.\n\n- Source: OpenLandMap global soil maps (250 m) — modelled values; confirm with a lab test.',
          artifacts: [
            {
              kind: 'table',
              title: ar ? 'خصائص التربة · GH-01' : 'Soil properties · GH-01',
              columns: ['property', 'unit', '0cm', '30cm', '60cm'],
              rows: rows5,
              total: 7,
              chart: null,
            },
          ],
          sources: [],
        };
      } else if (/رطوبة|حساس|تربة|soil|moisture|sensor/i.test(t)) {
        var rows4 = [
          {
            field: 'GH-01',
            readings: 7,
            avg_moisture_pct: 29.9,
            avg_temperature_c: 27.0,
            avg_ec_dsm: 1.66,
            avg_ph: 6.4,
          },
          {
            field: 'GH-02',
            readings: 7,
            avg_moisture_pct: 24.1,
            avg_temperature_c: 27.8,
            avg_ec_dsm: 1.92,
            avg_ph: 6.6,
          },
          {
            field: 'NH-01',
            readings: 7,
            avg_moisture_pct: 31.5,
            avg_temperature_c: 25.9,
            avg_ec_dsm: 1.43,
            avg_ph: 6.6,
          },
          {
            field: 'NH-02',
            readings: 7,
            avg_moisture_pct: 18.7,
            avg_temperature_c: 28.4,
            avg_ec_dsm: 2.21,
            avg_ph: 6.9,
          },
        ];
        msg = {
          content: ar
            ? 'متوسط رطوبة التربة آخر 7 أيام: أقلها **NH-02 (18.7%)** مع أعلى EC **2.21 dS/m** — يستحق المراجعة. أعلاها **NH-01 (31.5%)**.\n\n- المصدر: قراءات حساسات التربة'
            : 'Average soil moisture, last 7 days: lowest **NH-02 (18.7%)** with the highest EC **2.21 dS/m** — worth checking. Highest **NH-01 (31.5%)**.',
          artifacts: [
            {
              kind: 'table',
              title: ar ? 'حساسات التربة لكل حقل — آخر 7 أيام' : 'Soil sensors per field — last 7 days',
              columns: ['field', 'readings', 'avg_moisture_pct', 'avg_temperature_c', 'avg_ec_dsm', 'avg_ph'],
              rows: rows4,
              total: 4,
              chart: { type: 'bar', x: 'field', y: ['avg_moisture_pct'] },
            },
          ],
          sources: [],
        };
      } else if (/كيف|how/i.test(t)) {
        msg = {
          content: ar
            ? 'لتسجيل تطبيق مبيد:\n\n1. افتح **المكافحة المتكاملة ← تطبيقات المبيدات** (`/ipm/pesticide-applications`).\n2. اضغط **تطبيق جديد**.\n3. اختر الحقل والمنتج والجرعة وتاريخ التطبيق.\n4. احفظ؛ يُحسب تاريخ انتهاء فترة ما قبل الحصاد تلقائياً.'
            : 'To record a pesticide application:\n\n1. Open **IPM → Pesticide Applications**.\n2. Click **New Application**.\n3. Choose field, product, dose and date.\n4. Save — the PHI end date is calculated.',
          artifacts: [],
          sources: [],
        };
      } else if (reqBody.context && reqBody.context.map) {
        msg = {
          content: ar
            ? 'لم أفهم السؤال. على الخريطة اسألني مثلاً: «الحقول اللي تفقد قوتها»، «وين NH 01؟»، أو «الطقس هذا الأسبوع».'
            : 'I did not catch that. On the map, try: “fields losing vigour”, “where is NH 01?”, or “weather this week”.',
          artifacts: [],
          sources: [],
          meta: META(
            ['Could not match the question to the map'],
            ar ? ['الحقول اللي تفقد قوتها', 'الطقس هذا الأسبوع'] : ['Fields losing vigour', 'Weather this week'],
          ),
        };
      } else {
        msg = {
          content: ar
            ? 'هذه صفحة تجريبية ببيانات نموذجية. جرّب: «كم الحصاد لكل حقل؟»، «تكلفة المبيدات لكل موقع»، «ما الحقول ضمن فترة ما قبل الحصاد؟»، أو «كيف أسجّل تطبيق مبيد؟»، أو «رطوبة التربة لكل حقل». في النظام الحقيقي يجيب المساعد على أي سؤال من قاعدة البيانات.'
            : 'This is a demo with sample data. Try: harvest per field, pesticide cost per site, fields inside PHI, or how to record a pesticide application.',
          artifacts: [],
          sources: [],
        };
      }
      if (!msg.meta) {
        var k = (msg.artifacts[0] || {}).kind,
          src = (msg.sources[0] || {}).title_en;
        msg.meta = META(
          k === 'action'
            ? [
                'Read the question as: create a task',
                'Looked up the field in zones, sites and fields',
                'Prepared an action for you to confirm',
              ]
            : k === 'table'
              ? [
                  'Read the question' + (ar ? ' (Arabic)' : ''),
                  'Looked at which forms hold your data',
                  src ? 'Summed the records of ' + src + ' by field' : 'Read the readings',
                  'Built the table' + ((msg.artifacts[0] || {}).chart ? ' and chart' : ''),
                ]
              : ['Read the question', 'Found the screens that do this'],
          k === 'table'
            ? ar
              ? ['قارنه بالشهر الماضي', 'اعرضه لكل موقع', 'سوّ منه تقرير أسبوعي']
              : ['Compare with last month', 'Show it per site', 'Make it a weekly report']
            : [],
        );
      }
      var m = {
        id: 'm' + Date.now(),
        role: 'assistant',
        created_at: new Date().toISOString(),
        content: msg.content,
        artifacts: msg.artifacts,
        sources: msg.sources,
        meta: msg.meta,
      };
      AIMSG[cidA].push({ id: 'u' + Date.now(), role: 'user', content: t, artifacts: [], sources: [] });
      AIMSG[cidA].push(m);
      saveAi();
      return ok({ conversationId: cidA, message: m });
    }
    // Demo-only: every form with records on one field (GIS map → View field data).
    var ffm = method === 'GET' && path.match(/^\/fields\/([^/]+)\/forms$/);
    if (ffm) {
      var fid = ffm[1],
        ff = fields.filter(function (f) {
          return f.id === fid;
        })[0] || { name: fid },
        fi = Math.max(0, fields.indexOf(ff));
      var hr = function (k) {
        var h = 2166136261,
          x = fid + k;
        for (var i = 0; i < x.length; i++) {
          h ^= x.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return ((h >>> 0) % 10000) / 10000;
      };
      var day = function (n) {
        return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
      };
      var mk = function (key, title, route, count, every, rec) {
        var rs = [];
        for (var i = 0; i < Math.min(count, 12); i++) {
          rs.push({ record_id: key + '-' + fid + '-' + i, record_date: day(i * every), values: rec(i) });
        }
        return {
          form_id: 'demo-' + key,
          form_key: key,
          title_en: title,
          ui_route: route,
          record_count: count,
          last_record_date: day(0),
          records: rs,
        };
      };
      var crop = cropOf(ff, fi) || '—';
      var out = [
        mk('ecph.entry', 'EC/pH Entry', '/ecph-entry', 63, 1, function (i) {
          return {
            ec_in: +(2.0 + hr('ei' + i) * 0.15).toFixed(2),
            ec_out: +(2.2 + hr('eo' + i) * 0.5).toFixed(2),
            ph_in: +(5.9 + hr('pi' + i) * 0.2).toFixed(1),
            ph_out: +(6.0 + hr('po' + i) * 0.6).toFixed(1),
            drain_percent: Math.round(18 + hr('d' + i) * 10),
          };
        }),
        mk('harvest.entry', 'Harvest Entry', '/harvest/entry', 27, 1, function (i) {
          return {
            crop: crop,
            total_quantity: Math.round(180 + hr('h' + i) * 420),
            grade: i % 3 ? 'A' : 'B',
            boxes: Math.round(12 + hr('b' + i) * 30),
          };
        }),
        mk('irrigation.entry', 'Irrigation Entry', '/irrigation/entry', 30, 1, function (i) {
          return {
            water_m3: +(30 + hr('w' + i) * 20).toFixed(1),
            cycles: Math.round(6 + hr('c' + i) * 6),
            duration_min: Math.round(8 + hr('m' + i) * 6),
          };
        }),
        mk('fertigation.entry', 'Fertigation Entry', '/fertigation/entry', 18, 2, function (i) {
          return {
            product: ['Calcium nitrate', 'MKP', 'Potassium sulphate'][i % 3],
            quantity_kg: +(4 + hr('f' + i) * 6).toFixed(1),
            ec_target: 2.2,
          };
        }),
        mk('ipm.scouting_report', 'Scouting Reports', '/ipm/scouting-reports', fi % 4 === 3 ? 6 : 3, 5, function (i) {
          return {
            pest: ['Whitefly', 'Thrips', 'Aphids'][i % 3],
            infestation_percent: Math.round(2 + hr('s' + i) * 14),
            severity: i ? 'low' : 'medium',
          };
        }),
      ];
      if (fi % 4 === 1)
        out.push(
          mk('ipm.pesticide_spray', 'Pesticide — Spray', '/ipm/pesticide-applications', 4, 6, function (i) {
            return {
              product_name: 'Movento 150 OD',
              dosage: '0.75 ml/L',
              phi_days: 3,
              cost: Math.round(80 + hr('p' + i) * 60),
            };
          }),
        );
      return ok({ field_id: fid, zone_id: 'MH', farm_code: ff.gisFarmCode || ff.name, forms: out });
    }
    // Demo-only field summary for the GIS map panel, from the same sample readings.
    var fsm = method === 'GET' && path.match(/^\/fields\/([^/]+)\/summary$/);
    if (fsm) {
      var sf = fields.filter(function (f) {
          return f.id === fsm[1];
        })[0],
        si = Math.max(0, fields.indexOf(sf));
      var sr = function (k) {
        var h = 2166136261,
          x = fsm[1] + k;
        for (var i = 0; i < x.length; i++) {
          h ^= x.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return ((h >>> 0) % 10000) / 10000;
      };
      var ar = sf
          ? areas.filter(function (a) {
              return a.id === sf.farmAreaId;
            })[0]
          : null,
        st = ar
          ? sites.filter(function (x) {
              return x.id === ar.siteId;
            })[0]
          : null;
      return ok({
        field: {
          id: fsm[1],
          name: sf ? sf.name : fsm[1],
          siteName: st ? st.name : '',
          farmAreaName: ar ? ar.name : '',
          cropName: cropOf(sf, si) || null,
          varietyName: cropOf(sf, si) ? 'Standard' : null,
          area: +(0.4 + sr('a') * 0.8).toFixed(2),
        },
        activePhi:
          si % 4 === 1
            ? [
                {
                  productName: 'Movento 150 OD',
                  phiDays: 3,
                  phiEndDate: new Date(Date.now() + 2 * 86400000).toISOString(),
                  daysRemaining: 2,
                },
              ]
            : [],
        harvest: { totalKg: Math.round(7800 + si * 900 + sr('h') * 2400), count: 27 },
        water: { totalM3: +(1650 + si * 120 + sr('w') * 300).toFixed(1) },
        ecph: {
          avgEcIn: +(2.0 + sr('ei') * 0.15).toFixed(2),
          avgEcOut: +(2.2 + si * 0.08 + sr('eo') * 0.2).toFixed(2),
          avgPhIn: +(5.95 + sr('pi') * 0.2).toFixed(2),
          avgPhOut: +(6.2 + sr('po') * 0.3).toFixed(2),
        },
        scouting:
          si % 4 === 3
            ? [
                {
                  reportDate: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
                  pestName: 'Whitefly',
                  infestationPct: 12,
                  severity: 'medium',
                  status: 'open',
                },
              ]
            : [],
        pesticides: [],
      });
    }
    // Demo-only field overview for the Farm Monitor, from the same sample readings as the EC/pH dashboard.
    /* Owner, 31 Dec 2026: no made-up machines. The fleet stays empty until a real GPS provider is connected. */
    if (path === '/gps/equipment' && method === 'GET') return ok([]);
    var gpsPos = path.match(/^\/gps\/positions\/(demo-eq-\d+)$/);
    if (gpsPos && method === 'GET') {
      var gi = +gpsPos[1].split('-').pop(),
        gOut = [],
        gStart = new Date();
      gStart.setHours(6, 0, 0, 0);
      if (gi < 3) {
        for (var gk = 0; gk < 120; gk++) {
          var row = Math.floor(gk / 12),
            col = gk % 12,
            dir = row % 2 ? 11 - col : col;
          gOut.push({
            latitude: +(24.7606 + row * 0.00042 + (gi - 1) * 0.0003).toFixed(6),
            longitude: +(54.859 + dir * 0.00062).toFixed(6),
            speed: col === 0 || col === 11 ? 2 : 7.5,
            heading: row % 2 ? 270 : 90,
            recorded_at: new Date(gStart.getTime() + gk * 150000).toISOString(),
          });
        }
      }
      return ok(gOut);
    }
    if (path === '/telematics/templates')
      return ok([
        {
          key: 'custom',
          name: 'Custom REST API',
          connector: 'rest_mapping',
          authType: 'api_key',
          authHeader: 'X-API-Key',
          note: 'Any provider with a positions endpoint. Fill the paths from one sample answer, then Test.',
          mapping: {
            list: 'data',
            id: 'id',
            name: 'name',
            time: 'time',
            lat: 'lat',
            lng: 'lng',
            speed: 'speed',
            heading: 'heading',
          },
        },
        {
          key: 'traccar',
          name: 'Traccar',
          connector: 'rest_mapping',
          authType: 'basic',
          baseUrlHint: 'https://your-traccar-server/api/positions',
          note: 'Traccar server (self-hosted or cloud). Speeds come in knots; ignition from the device attributes.',
          mapping: {
            list: '',
            id: 'deviceId',
            time: 'fixTime',
            lat: 'latitude',
            lng: 'longitude',
            speed: 'speed',
            speedUnit: 'knots',
            heading: 'course',
            engineOn: 'attributes.ignition',
            fuel: 'attributes.fuel',
          },
        },
        {
          key: 'samsara',
          name: 'Samsara',
          connector: 'rest_mapping',
          authType: 'bearer',
          baseUrlHint: 'https://api.samsara.com/fleet/vehicles/locations',
          note: 'API token from the Samsara dashboard. Check the speed unit on the first Test.',
          mapping: {
            list: 'data',
            id: 'id',
            name: 'name',
            time: 'location.time',
            lat: 'location.latitude',
            lng: 'location.longitude',
            speed: 'location.speed',
            speedUnit: 'mph',
            heading: 'location.heading',
          },
        },
        {
          key: 'push',
          name: 'Devices that send data (push)',
          connector: 'push',
          authType: 'none',
          note: "Trackers, a forwarding service or a phone app post JSON to this connection's ingest address.",
          mapping: {
            list: 'points',
            id: 'id',
            name: 'name',
            time: 'time',
            lat: 'lat',
            lng: 'lng',
            speed: 'speed',
            heading: 'heading',
            engineOn: 'engineOn',
            engineHours: 'engineHours',
            fuel: 'fuel',
          },
        },
      ]);
    if (path === '/telematics/connections' && method === 'GET')
      return ok([]); /* no sample connections (owner, 31 Dec 2026) */
    if (path === '/telematics/test' && method === 'POST') {
      var tb = reqBody || {},
        tm = tb.mapping || {},
        tp = function (o, p) {
          p = String(p || '')
            .replace(/^\$\.?/, '')
            .replace(/\[\*\]/g, '')
            .replace(/\[(\d+)\]/g, '.$1')
            .replace(/^\./, '');
          if (!p) return o;
          return p.split('.').reduce(function (c, k) {
            return c == null ? undefined : c[k];
          }, o);
        };
      var tpay = tb.sample;
      if (typeof tpay === 'string' && tpay.trim()) {
        try {
          tpay = JSON.parse(tpay);
        } catch (e) {
          return { success: false, error: { message: 'The sample is not valid JSON' } };
        }
      } else
        tpay = {
          data: [
            {
              id: 'AB-2231',
              name: 'Tractor 6155M',
              time: new Date().toISOString(),
              lat: 24.7621,
              lng: 54.8619,
              speed: 7.4,
              heading: 85,
            },
            { id: 'AB-2232', name: 'Sprayer', time: new Date().toISOString(), lat: 0, lng: 0, speed: 0 },
          ],
        };
      var tl = tp(tpay, tm.list);
      tl = Array.isArray(tl) ? tl : tl && typeof tl === 'object' ? [tl] : [];
      var tPts = [],
        tRej = [];
      tl.forEach(function (it, ix) {
        var id = tp(it, tm.id),
          la = Number(tp(it, tm.lat)),
          lo = Number(tp(it, tm.lng)),
          tt = new Date(tp(it, tm.time));
        if (id == null || id === '') return tRej.push({ index: ix, reason: 'no machine id' });
        if (!isFinite(la) || !isFinite(lo)) return tRej.push({ index: ix, reason: 'no valid position' });
        if (la === 0 && lo === 0) return tRej.push({ index: ix, reason: 'position 0,0 (no fix)' });
        if (isNaN(tt.getTime())) return tRej.push({ index: ix, reason: 'no valid time' });
        tPts.push({
          externalId: String(id),
          name: tm.name ? tp(it, tm.name) || null : null,
          recordedAt: tt.toISOString(),
          lat: la,
          lng: lo,
          speed: tp(it, tm.speed) == null ? null : Number(tp(it, tm.speed)),
          heading: null,
          engineOn: null,
          engineHours: null,
          fuel: null,
        });
      });
      return ok({
        problems: [],
        items: tl.length,
        sampleItem: tl[0] || null,
        points: tPts.slice(0, 10),
        pointsTotal: tPts.length,
        rejected: tRej,
        rejectedTotal: tRej.length,
      });
    }
    if (/^\/telematics\/connections\/[^/]+\/runs$/.test(path))
      return ok([
        {
          kind: 'pull',
          started_at: new Date(Date.now() - 120000).toISOString(),
          rows_read: 3,
          rows_saved: 3,
          rows_rejected: 0,
          error: null,
        },
        {
          kind: 'pull',
          started_at: new Date(Date.now() - 420000).toISOString(),
          rows_read: 3,
          rows_saved: 3,
          rows_rejected: 0,
          error: null,
        },
      ]);
    if (/^\/telematics\/connections\/[^/]+\/sync$/.test(path)) return ok({ read: 3, saved: 3, rejected: 0 });
    if (/^\/telematics\//.test(path) && method !== 'GET')
      return { success: false, error: { message: 'The demo does not save GPS providers.' } };
    /* Demo-only Fert vs Harvest: the same sample fertigation and harvest rows, summed per week or month like the server does. */
    if (method === 'GET' && path === '/analytics/fertigation-harvest') {
      var fhq =
        '?field_id=' +
        encodeURIComponent(q.field_id || '') +
        (q.start_date ? '&start_date=' + q.start_date : '') +
        (q.end_date ? '&end_date=' + q.end_date : '');
      var fhF = (body('/api/v1/fertigation' + fhq, 'GET', null) || {}).data || [],
        fhH = (body('/api/v1/harvests' + fhq, 'GET', null) || {}).data || [];
      var fhKey = function (d) {
        var t = new Date(d + 'T00:00:00Z');
        if (q.group_by === 'month') return d.slice(0, 8) + '01';
        return new Date(t.getTime() - ((t.getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10);
      };
      var fhM = {},
        fhG = function (k) {
          return (fhM[k] = fhM[k] || { period: k, waterM3: 0, fertilizerKg: 0, harvestKg: 0 });
        };
      fhF.forEach(function (e) {
        var g = fhG(fhKey(e.date));
        g.waterM3 += Number(e.dailyWater) || 0;
        g.fertilizerKg += Number(e.totalFertilizer) || 0;
      });
      fhH.forEach(function (e) {
        fhG(fhKey(e.date)).harvestKg += Number(e.totalQuantity) || 0;
      });
      return ok(
        Object.keys(fhM)
          .sort()
          .map(function (k) {
            var g = fhM[k];
            return {
              period: k,
              waterM3: +g.waterM3.toFixed(1),
              fertilizerKg: +g.fertilizerKg.toFixed(1),
              harvestKg: Math.round(g.harvestKg),
            };
          }),
      );
    }
    /* Daily brief from the same field overview the dashboard uses, so both pages agree. */
    if (method === 'GET' && path === '/analytics/daily-brief') {
      var ovr = body(
        '/api/v1/ipm/field-overview' + (q.site_id ? '?site_id=' + encodeURIComponent(q.site_id) : ''),
        'GET',
        null,
      );
      var ov = (ovr && ovr.data) || [],
        todayD = new Date();
      var phiFields = ov
        .filter(function (f) {
          return f.active_phi_count > 0;
        })
        .map(function (f) {
          var end = f.nearest_phi_end || new Date(todayD.getTime() + 2 * 864e5).toISOString().slice(0, 10);
          return {
            fieldId: f.id,
            applicationId: 'demo-' + f.id,
            fieldName: f.name,
            zoneName: f.field_type_name,
            productName: (f.spray_today && f.spray_today.product) || 'Movento 150 OD',
            phiEndDate: end,
            daysRemaining: Math.max(0, Math.ceil((new Date(end) - todayD) / 864e5)),
          };
        });
      var pestAlerts = ov
        .filter(function (f) {
          return f.latest_scouting && f.latest_scouting.status !== 'resolved';
        })
        .map(function (f) {
          return {
            reportId: f.latest_scouting.id + '-' + f.id,
            fieldName: f.name,
            pestName: f.latest_scouting.pest,
            severity: (f.latest_scouting.pct || 0) >= 10 ? 'high' : 'medium',
            reportDate: new Date(todayD.getTime() - 864e5).toISOString(),
          };
        });
      var byField = ov
        .slice(0, 12)
        .map(function (f) {
          return {
            fieldName: f.name,
            zoneName: f.field_type_name,
            totalKg: Math.round((f.harvest_this_week || 0) / 7),
          };
        })
        .filter(function (h) {
          return h.totalKg > 0;
        });
      var totalKg = byField.reduce(function (a, h) {
        return a + h.totalKg;
      }, 0);
      var spray = ov.filter(function (f) {
        return f.spray_today;
      });
      return ok({
        summary: {
          phiBlocked: phiFields.length,
          pestAlerts: pestAlerts.length,
          recentAlerts: 0,
          pendingChangeRequests: 0,
          openWorkOrders: spray.length,
        },
        phiFields: phiFields,
        pestAlerts: pestAlerts,
        yesterdayHarvest: { totalKg: totalKg, byField: byField },
        pendingChangeRequests: [],
        openWorkOrders: [],
        recentAlerts: [],
      });
    }
    if (method === 'GET' && path === '/ipm/field-overview') {
      var oSite = q.site_id,
        oAreas = areas
          .filter(function (a) {
            return !oSite || a.siteId === oSite;
          })
          .map(function (a) {
            return a.id;
          });
      var oFields = fields.filter(function (f) {
        return oAreas.indexOf(f.farmAreaId) >= 0;
      });
      var oRnd = function (s) {
        var h = 2166136261;
        for (var i = 0; i < s.length; i++) {
          h ^= s.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return ((h >>> 0) % 10000) / 10000;
      };
      var oDay = new Date();
      oDay.setUTCHours(0, 0, 0, 0);
      oDay = new Date(oDay.getTime() - 86400000).toISOString().slice(0, 10);
      return ok(
        oFields.map(function (f, fi) {
          var imp = /^imp/.test(f.id),
            ar = areas.filter(function (x) {
              return x.id === f.farmAreaId;
            })[0];
          var r = function (k) {
              return oRnd(f.id + oDay + k);
            },
            bad = oRnd(f.id + 'bad') < 0.02,
            ecB = imp ? 1.9 + oRnd(f.id + 'ecb') * 0.35 + (bad ? 0.6 : 0) : 2.1 + fi * 0.11,
            phB = imp
              ? 5.75 + oRnd(f.id + 'phb') * 0.4 + (oRnd(f.id + 'bph') < 0.015 ? 0.9 : 0)
              : 6.05 + fi * 0.09 + (fi === 0 ? 0.9 : 0);
          /* Owner, 31 Dec 2026: EC/pH is read under cover only (no readings on pivots, farm plots or date farms); a few
           fields stopped being read (last reading 6 days ago) so Home shows the data alert. */
          var tco = fieldTypeCode(f),
            covered = !(tco === 'PV' || tco === 'FP' || tco === 'DF'),
            stale = oRnd(f.id + 'stale') < 0.03,
            ecDay = stale ? new Date(new Date(oDay).getTime() - 5 * 864e5).toISOString().slice(0, 10) : oDay;
          var nm = String(f.name || '').toUpperCase();
          return {
            id: f.id,
            name: f.name,
            field_type_name:
              imp && ar
                ? ar.name
                : /^GH/.test(nm)
                  ? 'Greenhouse'
                  : /^NH/.test(nm)
                    ? 'Nethouse'
                    : /PIVOT/.test(nm)
                      ? 'Pivot'
                      : 'Open field',
            crop_name: cropOf(f, fi) || null,
            current_crop_id: null,
            latest_ecph: !covered
              ? null
              : {
                  date: ecDay,
                  ec_in: +(1.95 + r('ei1') * 0.2).toFixed(2),
                  ec_out: +(ecB + r('eo1') * 0.3).toFixed(2),
                  ph_in: +(5.9 + r('pi1') * 0.3).toFixed(2),
                  ph_out: +(phB + r('po1') * 0.3).toFixed(2),
                },
            active_phi_count: fi === 1 ? 1 : 0,
            nearest_phi_end: fi === 1 ? new Date(Date.now() + 2 * 86400000).toISOString() : null,
            active_phi_details: [],
            latest_scouting: fi === 3 ? { id: 'sc1', pest: 'Whitefly', pct: 12, status: 'open' } : null,
            spray_today: fi === 1 ? { id: 'sp1', product: 'Movento 150 OD' } : null,
            harvest_this_week: Math.round(1800 + (fi % 6) * 260 + r('h') * 600),
            water_this_week: +(420 + (fi % 6) * 35 + r('w') * 80).toFixed(1),
          };
        }),
      );
    }
    // Demo-only sample readings so the form dashboards have something to show. The real server never sees these.
    // Demo-only: system alerts in the bell (PHI conflict, work order, low stock).
    if (/^\/alerts\/notifications/.test(path)) {
      var AL;
      try {
        AL = JSON.parse(sessionStorage.getItem('agro_demo_alerts_read') || '[]');
      } catch (e) {
        AL = [];
      }
      var hAgo = function (h) {
        return new Date(Date.now() - h * 3600000).toISOString();
      };
      var AN = [
        {
          id: 'al1',
          severity: 'critical',
          entity_type: 'phi_conflict',
          title: 'Harvest inside PHI · GH-02',
          message:
            'Cucumber harvest planned for today; last spray (Abamectin) clears on ' +
            new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10) +
            '.',
          created_at: hAgo(1),
        },
        {
          id: 'al2',
          severity: 'warning',
          entity_type: 'work_order',
          entity_id: 'wo-12',
          title: 'Work order WO-12 waiting for approval',
          message: 'Spray Movento on NH-01 and NH-02, requested by Demo Operations.',
          created_at: hAgo(5),
        },
        {
          id: 'al3',
          severity: 'info',
          entity_type: 'inventory',
          title: 'Low stock · Calcium nitrate',
          message: '120 kg left, minimum level 300 kg.',
          created_at: hAgo(26),
        },
      ];
      AN.forEach(function (a) {
        a.is_read = AL.indexOf(a.id) >= 0;
      });
      if (path === '/alerts/notifications/count')
        return ok({
          count: AN.filter(function (a) {
            return !a.is_read;
          }).length,
        });
      if (path === '/alerts/notifications/read') {
        var ids =
          (reqBody && reqBody.ids) ||
          AN.map(function (a) {
            return a.id;
          });
        try {
          sessionStorage.setItem('agro_demo_alerts_read', JSON.stringify(AL.concat(ids)));
        } catch (e) {}
        return ok({ updated: ids.length });
      }
      return ok(AN);
    }
    // Demo-only: scouting reports with real pest names, severities and scouts.
    // Demo-only: a few sample tasks across the three columns (review, 30 Dec 2026: the board showed "8 total" with empty columns).
    // Demo-only: sample tasks across the columns (review, 30 Dec 2026), and (roles plan phase 3) tasks for the
    // demo role accounts with their form, Location_ID and review step; moves are kept for the browser session.
    var TKS_KEY = 'agro_demo_task_moves_v1';
    function demoTasks() {
      var TK = [
        ['Check drippers in GH-02', 'maintenance', 'high', 'todo', 'Imran S.', 3, 1],
        ['Scout NH-01 for whitefly', 'inspection', 'medium', 'todo', 'Ravi K.', 0, 0],
        ['Flush fertigation line, Site 2', 'fertilization', 'medium', 'todo', 'Joseph M.', 2, 0],
        ['Harvest cherry tomato, GH-01', 'harvesting', 'high', 'in_progress', 'Ahmed A.', 4, 2],
        ['Spray NH-03 (Movento)', 'spraying', 'urgent', 'in_progress', 'Imran S.', 0, 0],
        ['Replace filter, pump room 1', 'maintenance', 'low', 'done', 'Joseph M.', 3, 3],
        ['Irrigation check PIVOT-13', 'irrigation', 'medium', 'done', 'Ravi K.', 0, 0],
        ['Weekly EC/pH round', 'inspection', 'medium', 'done', 'Ahmed A.', 5, 5],
      ];
      var out = TK.map(function (t, i) {
        return {
          id: 'tk' + i,
          title: t[0],
          description: 'Sample task (demo data)',
          task_type: t[1],
          priority: t[2],
          status: t[3],
          assigned_to_name: t[4],
          checklist_total: t[5],
          checklist_done: t[6],
          due_date: new Date(Date.now() + (i - 3) * 86400000).toISOString().slice(0, 10),
        };
      });
      // On real Location_IDs of the structures layer copy (Al Maha, Site 1 net houses and Site 2 pivots), so the worker map draws them.
      var RT = [
        ['rt1', 'Run PIVOT-13 for 6 h', 'irrigation', 'irrigation_worker', 'AEMAHPV00409', 'assigned', 'high'],
        [
          'rt2',
          'Run PIVOT-6, read the flow meter',
          'irrigation',
          'irrigation_worker',
          'AEMAHPV00412',
          'rejected',
          'medium',
          'Flow meter reading missing',
        ],
        ['rt3', 'Run PIVOT-5', 'irrigation', 'irrigation_worker', 'AEMAHPV00407', 'submitted', 'medium'],
        ['rt4', 'Harvest NH 07 capsicum', 'harvesting', 'harvest_worker', 'AEMAHNH00397', 'assigned', 'high'],
        [
          'rt5',
          'Fertigation recipe T-3, NH 01',
          'fertilization',
          'fertigation_worker',
          'AEMAHNH00385',
          'submitted',
          'medium',
        ],
        ['rt6', 'Run PIVOT-9', 'irrigation', 'irrigation_worker', 'AEMAHPV00408', 'submitted', 'medium'],
        ['rt7', 'Check drippers PIVOT-17', 'irrigation', 'irrigation_worker', 'AEMAHPV00410', 'in_progress', 'medium'],
      ];
      var mv = {};
      try {
        mv = JSON.parse(sessionStorage.getItem(TKS_KEY) || '{}') || {};
      } catch (e) {}
      RT.forEach(function (r, i) {
        var st = mv[r[0]] || {};
        var rs = st.review_status || r[5];
        out.push({
          id: r[0],
          title: r[1],
          description: 'Demo task for the ' + ROLE_META[r[3]][0] + ' account',
          task_type: r[2],
          priority: r[6],
          form_family: r[2] === 'harvesting' ? 'harvest' : r[2] === 'fertilization' ? 'fertigation' : 'irrigation',
          assigned_to: 'u-role-' + r[3],
          assigned_to_name: 'Demo · ' + ROLE_META[r[3]][0],
          location_id: r[4],
          review_status: rs,
          review_note: st.review_note !== undefined ? st.review_note : r[7] || null,
          status: rs === 'submitted' || rs === 'approved' ? 'done' : rs === 'assigned' ? 'todo' : 'in_progress',
          checklist_total: 0,
          checklist_done: 0,
          due_date: new Date(Date.now() + i * 86400000).toISOString().slice(0, 10),
        });
      });
      return out;
    }
    var tmv = /^\/tasks\/([^/]+)\/(start|submit|approve|reject)$/.exec(path);
    if (method === 'POST' && tmv) {
      var all = demoTasks(),
        tk = all.filter(function (t) {
          return t.id === tmv[1];
        })[0];
      if (!tk || !tk.review_status) return { success: false, error: { message: 'Task not found' } };
      var bod = {};
      try {
        bod = typeof reqBody === 'string' ? JSON.parse(reqBody) : reqBody || {};
      } catch (e) {}
      var NX = {
        start: [['assigned', 'rejected'], 'in_progress'],
        submit: [['assigned', 'in_progress', 'rejected'], 'submitted'],
        approve: [['submitted'], 'approved'],
        reject: [['submitted'], 'rejected'],
      }[tmv[2]];
      var mineT = tk.assigned_to === U.id,
        rev =
          U.isOwner ||
          (U.demoRole
            ? ROLE_PERMS[U.demoRole].indexOf('tasks.review') >= 0
            : ['ceo', 'farm_manager', 'operation_manager'].indexOf(U.role) >= 0);
      if ((tmv[2] === 'start' || tmv[2] === 'submit') && !mineT)
        return { success: false, error: { message: 'Only the person the task is assigned to moves it' } };
      if ((tmv[2] === 'approve' || tmv[2] === 'reject') && !rev)
        return { success: false, error: { message: 'Your role does not review tasks' } };
      if (tmv[2] === 'reject' && !String(bod.note || '').trim())
        return { success: false, error: { message: 'Say why the task goes back' } };
      if (NX[0].indexOf(tk.review_status) < 0)
        return { success: false, error: { message: 'This step is not open for the task now' } };
      var mvs = {};
      try {
        mvs = JSON.parse(sessionStorage.getItem(TKS_KEY) || '{}') || {};
      } catch (e) {}
      mvs[tk.id] = {
        review_status: NX[1],
        review_note: tmv[2] === 'reject' ? String(bod.note) : tmv[2] === 'approve' ? bod.note || null : tk.review_note,
      };
      try {
        sessionStorage.setItem(TKS_KEY, JSON.stringify(mvs));
      } catch (e) {}
      return ok(Object.assign({}, tk, mvs[tk.id]));
    }
    if (method === 'GET' && path === '/tasks') {
      var list = demoTasks();
      if (U.role === 'worker' && U.demoRole)
        list = list.filter(function (t) {
          return t.assigned_to === U.id;
        });
      return ok(list);
    }
    if (method === 'GET' && path === '/scouting/pest-catalog')
      return ok(
        [
          ['Whitefly', 'pest'],
          ['Thrips', 'pest'],
          ['Aphids', 'pest'],
          ['Two-spotted spider mite', 'pest'],
          ['Leaf miner', 'pest'],
          ['Powdery mildew', 'disease'],
          ['Downy mildew', 'disease'],
          ['Botrytis', 'disease'],
        ].map(function (p, i) {
          return { id: '00000000-0000-4000-8000-00000000000' + i, name: p[0], category: p[1] };
        }),
      );
    if (method === 'POST' && path === '/scouting/reports') return ok({ id: 'sc-new-' + Date.now() });
    if (method === 'GET' && (path === '/scouting/reports' || path === '/scouting/stats')) {
      var SP = [
        ['Whitefly', 'pest'],
        ['Two-spotted spider mite', 'pest'],
        ['Thrips', 'pest'],
        ['Powdery mildew', 'disease'],
        ['Aphids', 'pest'],
        ['Downy mildew', 'disease'],
        ['Leaf miner', 'pest'],
        ['Botrytis', 'disease'],
      ];
      var SV = ['low', 'medium', 'low', 'high', 'medium', 'low', 'critical', 'medium'],
        SS = ['approved', 'pending', 'approved', 'rejected', 'approved', 'pending', 'approved', 'approved'];
      var SN = ['GH-01', 'GH-02', 'NH-21', 'NH-01', 'NH-02', 'NH-03', 'GH-01', 'GH-02'];
      var sr = SP.map(function (p, i) {
        var d = new Date(Date.now() - (i * 3 + 1) * 86400000).toISOString().slice(0, 10);
        return {
          id: 'sc' + i,
          report_date: d,
          scouting_date: d,
          field_name: SN[i],
          pest_disease_name: p[0],
          pest_disease_category: p[1],
          infestation_pct: [4, 12, 7, 22, 9, 3, 31, 15][i],
          severity: SV[i],
          status: SS[i],
          scout_name: ['Ravi K.', 'Imran S.', 'Ravi K.', 'Joseph M.'][i % 4],
          photos: i % 3 === 0 ? [{ id: 'p' + i }] : [],
        };
      });
      if (path === '/scouting/stats')
        return ok({
          total_reports: sr.length,
          pending_reports: 2,
          resolved_reports: 5,
          avg_infestation: 12.9,
          max_infestation: 31,
          fields_affected: 6,
        });
      return ok(sr, { meta: { total: sr.length, page: 1, totalPages: 1 } });
    }
    // Demo-only: bumble bee hives (deployments, stock, one pending proposal).
    if (method === 'GET' && /^\/ipm\/bumble-bees(\/(inventory|incoming-orders|inspections|proposals))?$/.test(path)) {
      var bbF = ['GH-01', 'GH-02', 'GH-03', 'NH-01', 'NH-02'],
        bbD = [];
      for (var bi = 0; bi < 10; bi++) {
        var bdt = new Date(Date.now() - (bi * 4 + 2) * 86400000).toISOString().slice(0, 10),
          add = bi % 3 === 0 ? 2 : 1,
          rem = bi % 4 === 0 ? 1 : 0,
          before = 3 + (bi % 3);
        bbD.push({
          id: 'bb' + bi,
          field_name: bbF[bi % bbF.length],
          field_id: 'f-' + bbF[bi % bbF.length],
          date_placed: bdt,
          boxes_before: before,
          boxes_added: add,
          boxes_removed: rem,
          box_count: add,
          box_count_total: before + add - rem,
          display_box_total: before + add - rem,
          days_since_last: bi ? 4 : null,
          notes: '',
        });
      }
      if (path === '/ipm/bumble-bees') return ok(bbD);
      if (path === '/ipm/bumble-bees/inventory')
        return ok({ quantityOnHand: 14, pendingIncomingTotal: 10, projectedTotal: 24 });
      if (path === '/ipm/bumble-bees/incoming-orders')
        return ok([
          {
            id: 'bo1',
            status: 'pending',
            quantity_expected: 10,
            order_date: new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10),
            expected_delivery_date: new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10),
          },
        ]);
      if (path === '/ipm/bumble-bees/proposals')
        return ok([
          {
            id: 'bp-1',
            status: 'pending',
            entityType: 'bumble_bee_deployment',
            action: 'create',
            snapshotBefore: { label: 'NH-02', field_name: 'NH-02' },
            proposedPayload: {
              datePlaced: new Date().toISOString().slice(0, 10),
              boxesBefore: 3,
              boxesRemoved: 1,
              boxesAdded: 2,
            },
            requestedByName: 'Demo Operations',
          },
        ]);
      return ok([]);
    }
    if (method === 'GET' && path === '/manpower/admin/activities')
      return ok(
        [
          ['Harvesting', 'kg'],
          ['Pruning', 'plants'],
          ['Trellising', 'plants'],
          ['Spraying', 'L'],
          ['Cleaning', ''],
        ].map(function (a, i) {
          return { id: 'act' + i, name: a[0], default_unit: a[1] };
        }),
      );
    if (method === 'GET' && path === '/manpower/admin/fields-with-variety')
      return ok(
        [
          ['GH-01', 'Cherry'],
          ['GH-02', 'Beef'],
          ['GH-03', 'Cucumber'],
          ['NH-01', 'Capsicum'],
          ['NH-02', 'Eggplant'],
        ].map(function (f) {
          return { name: f[0], varieties: [f[1]] };
        }),
      );
    if (method === 'GET' && path === '/manpower/activity-references') return ok([]);
    if (method === 'GET' && path === '/manpower/workers')
      return ok(
        [
          ['EMP-104', 'Ravi Kumar', 'Harvester'],
          ['EMP-117', 'Imran Shaikh', 'Sprayer'],
          ['EMP-122', 'Joseph Mathew', 'Supervisor'],
          ['EMP-130', 'Anil Thapa', 'Harvester'],
          ['EMP-141', 'Bilal Ahmed', 'General'],
        ].map(function (w, i) {
          return { id: 'w' + (i + 1), employee_id: w[0], name: w[1], category: w[2] };
        }),
      );
    if (method === 'POST' && path === '/manpower/admin/records/bulk')
      return ok({ created: ((reqBody && reqBody.records) || []).length });
    // Demo-only: manpower day records (one or two task blocks per worker per day).
    if (method === 'GET' && path === '/manpower/records') {
      var MW = [
        ['w1', 'EMP-104', 'Ravi Kumar', 'Harvester'],
        ['w2', 'EMP-117', 'Imran Shaikh', 'Sprayer'],
        ['w3', 'EMP-122', 'Joseph Mathew', 'Supervisor'],
        ['w4', 'EMP-130', 'Anil Thapa', 'Harvester'],
        ['w5', 'EMP-141', 'Bilal Ahmed', 'General'],
      ];
      var MA = [
        ['Harvesting', 'kg', 'GH-01', 'A', 120, 134],
        ['Pruning', 'plants', 'GH-02', 'B', 400, 380],
        ['Spraying', 'L', 'GH-03', 'A', 200, 200],
        ['Harvesting', 'kg', 'NH-01', 'C', 100, 92],
        ['Trellising', 'plants', 'NH-02', 'A', 300, 310],
      ];
      var mr = [];
      for (var md = 0; md < 6; md++) {
        var mdt = new Date(Date.now() - (md + 1) * 86400000).toISOString().slice(0, 10);
        MW.forEach(function (w, wi) {
          var a = MA[(wi + md) % MA.length],
            two = (wi + md) % 3 === 0;
          mr.push({
            id: 'mr' + md + wi + 'a',
            record_date: mdt,
            worker_id: w[0],
            employee_id: w[1],
            worker_name: w[2],
            worker_category: w[3],
            task_sequence: 1,
            activity: a[0],
            unit: a[1],
            variety: 'Standard',
            location: a[2],
            section: a[3],
            start_time: '06:30:00',
            end_time: two ? '10:30:00' : '14:30:00',
            work_hours: two ? 4 : 8,
            target: a[4],
            actual: a[5],
            approval_status: md < 1 && wi === 1 ? 'pending' : 'approved',
          });
          if (two) {
            var b = MA[(wi + md + 1) % MA.length];
            mr.push({
              id: 'mr' + md + wi + 'b',
              record_date: mdt,
              worker_id: w[0],
              employee_id: w[1],
              worker_name: w[2],
              worker_category: w[3],
              task_sequence: 2,
              activity: b[0],
              unit: b[1],
              variety: 'Standard',
              location: b[2],
              section: b[3],
              start_time: '10:30:00',
              end_time: '14:30:00',
              work_hours: 4,
              target: b[4] / 2,
              actual: Math.round(b[5] / 2),
              approval_status: 'approved',
            });
          }
        });
      }
      return ok(mr, { meta: { total: mr.length, page: 1, totalPages: 1 } });
    }
    // Demo-only: a field table's week count (Add week / remove the empty last week), kept in this browser.
    if (path === '/bio-records/field-setup' && method === 'POST') {
      var fb = reqBody || {};
      try {
        if (typeof fb === 'string') fb = JSON.parse(fb);
      } catch (e) {
        fb = {};
      }
      var sid =
        'bs-' +
        fb.cropId +
        '-' +
        Math.max(
          0,
          ['GH-01', 'GH-02', 'GH-03', 'NH-01'].indexOf(String(fb.fieldId || '').replace(/^f-/, '')) -
            Math.max(0, ['bc1', 'bc2', 'bc3'].indexOf(fb.cropId)),
        );
      var wk = {};
      try {
        wk = JSON.parse(localStorage.getItem('demo_bio_weeks') || '{}');
      } catch (e) {}
      if (fb.weekCount) {
        wk[sid] = fb.weekCount;
        try {
          localStorage.setItem('demo_bio_weeks', JSON.stringify(wk));
        } catch (e) {}
      }
      var nm = String(fb.fieldId || '').replace(/^f-/, '');
      return ok({
        setup: {
          id: sid,
          crop_id: fb.cropId,
          field_id: fb.fieldId,
          field_name: nm,
          surface_m2: fb.surfaceM2,
          plants_per_m2: fb.plantsPerM2,
          number_of_plants: fb.numberOfPlants,
          start_date: '2025-09-07',
          week_count: fb.weekCount || 16,
        },
      });
    }
    // Demo-only: biological control sheets (crops → field tables → weekly release grid).
    if (/^\/bio-records\//.test(path) && method === 'GET') {
      var BIOP = [
        ['bp1', 'Encarsia formosa', 'EN-FORM', 'cards', 62],
        ['bp2', 'Phytoseiulus persimilis', 'PH-PERS', 'bottles', 48],
        ['bp3', 'Orius laevigatus', 'OR-LAEV', 'bottles', 55],
        ['bp4', 'Amblyseius swirskii', 'AM-SWIR', 'sachets', 38],
      ];
      var BIOC = [
        { id: 'bc1', name: 'Tomato' },
        { id: 'bc2', name: 'Cucumber' },
        { id: 'bc3', name: 'Pepper' },
      ];
      var bh = function (s) {
        var h = 2166136261;
        for (var i = 0; i < s.length; i++) {
          h ^= s.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return ((h >>> 0) % 10000) / 10000;
      };
      var bNames = ['GH-01', 'GH-02', 'GH-03', 'NH-01'];
      var bSetups = function (cid) {
        var ci = Math.max(
          0,
          BIOC.map(function (c) {
            return c.id;
          }).indexOf(cid),
        );
        return bNames.slice(ci, ci + 3).map(function (n, i) {
          return {
            id: 'bs-' + cid + '-' + i,
            crop_id: cid,
            field_id: 'f-' + n,
            field_name: n,
            surface_m: 1000 + i * 200,
            plants_per_m: 2.5,
            number_of_plants: 2500 + i * 500,
            pending_count: i === 1 ? 2 : 0,
          };
        });
      };
      var bEntries = function (sid) {
        var out = [];
        BIOP.forEach(function (p, pi) {
          for (var w = 1; w <= 12; w++) {
            var r = bh(sid + p[0] + w);
            if (r < 0.45) continue;
            var pm = +(0.5 + r * 1.5).toFixed(2);
            out.push({ product_column_id: p[0], week_number: w, per_m2: pm, units: Math.round(pm * 4 + pi) });
          }
        });
        return out;
      };
      if (path === '/bio-records/crops') return ok(BIOC);
      var bfm = path.match(/^\/bio-records\/fields\/([^/]+)$/);
      if (bfm) return ok(bSetups(bfm[1]));
      var bsm = path.match(/^\/bio-records\/field-setup\/([^/]+)$/);
      if (bsm) {
        var bp = bsm[1].split('-'),
          bs =
            bSetups(bp[1]).filter(function (s) {
              return s.id === bsm[1];
            })[0] || bSetups('bc1')[0];
        var bWk = 16;
        try {
          bWk = Number(JSON.parse(localStorage.getItem('demo_bio_weeks') || '{}')[bs.id]) || 16;
        } catch (e) {}
        var bSetup = Object.assign({}, bs, { start_date: '2025-09-07', week_count: bWk });
        var bEnt = bEntries(bs.id);
        if (bs.pending_count) {
          bEnt[0] = Object.assign({}, bEnt[0], {
            pending_per_m2: 1.2,
            pending_units: 5,
            pending_at: new Date().toISOString(),
            pending_by_name: 'Demo Operations',
          });
          bEnt[1] = Object.assign({}, bEnt[1], {
            pending_per_m2: 0.8,
            pending_units: 3,
            pending_at: new Date().toISOString(),
            pending_by_name: 'Demo Operations',
          });
        }
        return ok({
          setup: bSetup,
          products: BIOP.map(function (p) {
            return { id: p[0], product_name: p[1], item_code: p[2], uom_name: p[3], price_per_package: p[4] };
          }),
          entries: bEnt,
        });
      }
      var bsum = path.match(/^\/bio-records\/summary\/([^/]+)$/);
      if (bsum) {
        var sF = bSetups(bsum[1]).map(function (s) {
          var e = bEntries(s.id),
            u = 0,
            c = 0;
          e.forEach(function (x) {
            u += x.units;
            c +=
              x.units *
              BIOP.filter(function (p) {
                return p[0] === x.product_column_id;
              })[0][4];
          });
          return {
            setup_id: s.id,
            field_name: s.field_name,
            surface_m: s.surface_m,
            plants_per_m: s.plants_per_m,
            number_of_plants: s.number_of_plants,
            total_units: u,
            total_cost: c,
          };
        });
        var sP = BIOP.map(function (p) {
          var u = 0,
            pm = 0;
          bSetups(bsum[1]).forEach(function (s) {
            bEntries(s.id).forEach(function (x) {
              if (x.product_column_id === p[0]) {
                u += x.units;
                pm += x.per_m2;
              }
            });
          });
          return {
            product_name: p[1],
            item_code: p[2],
            total_per_m2: +pm.toFixed(2),
            total_units: u,
            total_cost: u * p[4],
          };
        });
        return ok({ fields: sF, productTotals: sP });
      }
      if (/^\/bio-records\/catalog/.test(path))
        return ok(
          BIOP.map(function (p) {
            return {
              id: 'cat-' + p[0],
              item_name: p[1],
              item_code: p[2],
              uom_name: p[3],
              uom_id: null,
              price_per_package: p[4],
            };
          }),
        );
      return ok([]);
    }
    /* Demo samples for a presentation (25 Dec 2026): the daily harvest sheet, manpower cost, the audit log
       and system health, built from the same sample records as the entry pages. */
    if (method === 'GET' && path === '/harvests/reports/daily-worksheet') {
      var hw =
          (
            body(
              '/api/v1/harvests?site_id=' +
                encodeURIComponent(q.site_id || '') +
                (q.start_date ? '&start_date=' + q.start_date : '') +
                (q.end_date ? '&end_date=' + q.end_date : ''),
              'GET',
            ) || {}
          ).data || [],
        hg = {};
      hw.forEach(function (h) {
        (h.varieties || []).forEach(function (v) {
          var k = h.date + '|' + v.variety;
          hg[k] = hg[k] || { date: h.date, crop: v.variety, harvest_qty: 0 };
          hg[k].harvest_qty += Number(v.quantity) || 0;
        });
      });
      return ok(
        Object.keys(hg)
          .map(function (k) {
            var r = hg[k],
              d = new Date(r.date + 'T00:00:00Z'),
              y0 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
            return {
              date: r.date,
              crop: r.crop,
              harvest_qty: r.harvest_qty,
              week_no: Math.ceil(((d - y0) / 86400000 + y0.getUTCDay() + 1) / 7),
              day: d.getUTCDate(),
              month: d.getUTCMonth() + 1,
              year: d.getUTCFullYear(),
            };
          })
          .sort(function (a, b) {
            return a.date < b.date ? 1 : a.date > b.date ? -1 : a.crop < b.crop ? -1 : 1;
          }),
      );
    }
    if (method === 'GET' && (path === '/manpower-cost/detail' || path === '/manpower-cost/summary')) {
      var mpSite =
        (
          sites.find(function (x) {
            return x.id === q.site_id;
          }) ||
          sites[0] ||
          {}
        ).name || 'Site 1';
      var mpNames = [
        'Worker A',
        'Worker B',
        'Worker C',
        'Worker D',
        'Worker E',
        'Worker F',
        'Worker G',
        'Worker H',
        'Worker I',
        'Worker J',
      ];
      var mpLines = mpNames.map(function (n, i) {
        var perm = i < 4,
          rate = perm ? 14 : 9.5,
          h = Math.round((perm ? 180 : 150) + ((i * 37) % 40));
        return {
          employeeId: 'DEMO-' + String(101 + i),
          workerName: n + ' (demo)',
          category: perm ? 'Permanent' : 'Casual',
          siteName: mpSite,
          firstDate: q.start_date,
          lastDate: q.end_date,
          hours: h,
          rate: rate,
          rateSource: 'group',
          cost: +(h * rate).toFixed(2),
        };
      });
      var mpTot = {
        cost: +mpLines
          .reduce(function (t, l) {
            return t + l.cost;
          }, 0)
          .toFixed(2),
        hours: mpLines.reduce(function (t, l) {
          return t + l.hours;
        }, 0),
        missingRateHours: 0,
        workers: mpLines.length,
      };
      if (path === '/manpower-cost/summary')
        return ok({
          totals: mpTot,
          byCategory: [
            {
              category: 'Permanent',
              hours: mpLines.slice(0, 4).reduce(function (t, l) {
                return t + l.hours;
              }, 0),
              cost: +mpLines
                .slice(0, 4)
                .reduce(function (t, l) {
                  return t + l.cost;
                }, 0)
                .toFixed(2),
            },
            {
              category: 'Casual',
              hours: mpLines.slice(4).reduce(function (t, l) {
                return t + l.hours;
              }, 0),
              cost: +mpLines
                .slice(4)
                .reduce(function (t, l) {
                  return t + l.cost;
                }, 0)
                .toFixed(2),
            },
          ],
        });
      return ok({ lines: mpLines, totals: mpTot });
    }
    if (method === 'GET' && path === '/audit') {
      var auA = ['CREATE', 'UPDATE', 'CREATE', 'APPROVE', 'UPDATE', 'CREATE', 'DELETE'],
        auE = [
          'ecph_entries',
          'fertigation_entries',
          'harvests',
          'ecph_entries',
          'fields',
          'plantations',
          'irrigation_entries',
        ],
        auU = [
          'Worker A (demo)',
          'Farm manager (demo)',
          'Worker B (demo)',
          'Farm manager (demo)',
          'Owner',
          'Agronomist (demo)',
          'Worker A (demo)',
        ];
      var auAll = [];
      for (var ai = 0; ai < 60; ai++) {
        var k2 = ai % 7;
        auAll.push({
          id: 'au' + ai,
          createdAt: new Date(Date.now() - ai * 47 * 60000).toISOString(),
          userName: auU[k2],
          action: auA[k2],
          entity: auE[k2],
          entityId: 'demo-' + (1000 + ai),
          changes: { sample: true, field: 'GH-0' + (1 + (ai % 9)) },
        });
      }
      var auRows = auAll.filter(function (x) {
          return (!q.entity || x.entity === q.entity) && (!q.action || x.action === q.action);
        }),
        lim2 = Number(q.limit) || 50,
        off2 = Number(q.offset) || 0;
      return ok({
        logs: auRows.slice(off2, off2 + lim2),
        pagination: { total: auRows.length, limit: lim2, offset: off2 },
      });
    }
    if (method === 'GET' && path === '/health')
      return ok({
        status: 'healthy',
        uptime: Math.round(
          (Date.now() - (window.__demoStart || (window.__demoStart = Date.now() - 5 * 3600000))) / 1000,
        ),
        version: 'demo',
        memory: { heapUsedMB: 142, rssMB: 268 },
        checks: {
          database: { status: 'up', latency: 4, pool: { total: 10, idle: 8, waiting: 0 } },
          redis: { status: 'off' },
        },
      });
    if (method === 'GET' && path === '/health/metrics')
      return ok({ requests: { total: 18420, errors: 3 }, memory: { heapUsed: 142, heapTotal: 256, external: 18 } });
    // PHI audit log (demo): harvests that fell inside a spray's pre-harvest interval, in the shape the page reads.
    if (method === 'GET' && path === '/phi-audit-log') {
      var phD = function (n) {
        var d = new Date(Date.now() - n * 864e5);
        return d.toISOString().slice(0, 10);
      };
      var phR = [
        ['GH-02', 'Cucumber', 'Movento 150 OD', 3, 'high', 'unreviewed', 412.5],
        ['NH-01', 'Pepper', 'Actara 25 WG', 2, 'medium', 'acknowledged', 188],
        ['GH-01', 'Tomato', 'Confidor 200 SL', 1, 'low', 'justified', 96.4],
        ['NH-03', 'Pepper', 'Oberon', 2, 'medium', 'unreviewed', 140],
        ['GH-05', 'Melon', 'Vertimec', 1, 'low', 'unreviewed', 75],
      ]
        .map(function (r, i) {
          return {
            id: 'phi' + i,
            fieldId:
              (
                fields.find(function (f) {
                  return f.name === r[0];
                }) || {}
              ).id || null,
            fieldName: r[0],
            segmentId: null,
            variety: r[1],
            harvestDate: phD(2 + i * 3),
            harvestStartTime: '07:30',
            harvestQty: r[6],
            productName: r[2],
            applicationId: 'app' + i,
            sprayDate: phD(6 + i * 3),
            sprayStartTime: '16:00',
            phiEndDate: phD(2 + i * 3 - r[3]) + 'T16:00:00',
            daysViolated: r[3],
            severity: r[4],
            status: r[5],
            notes: r[5] === 'justified' ? 'Buyer accepted after lab test' : null,
          };
        })
        .filter(function (x) {
          return (
            (!q.status || q.status === 'all' || x.status === q.status) &&
            (!q.severity || q.severity === 'all' || x.severity === q.severity)
          );
        });
      return ok(phR);
    }
    if (path === '/harvests/phi-preview') return ok([]);
    if (
      method === 'GET' &&
      (path === '/ecph' || path === '/harvests' || path === '/fertigation' || path === '/irrigation-drip')
    ) {
      if (Number(q.page || 1) > 1) return ok([], { meta: { total: 0, page: Number(q.page), totalPages: 1 } });
      var dSite = q.site_id,
        dAreas = areas
          .filter(function (a) {
            return !dSite || a.siteId === dSite;
          })
          .map(function (a) {
            return a.id;
          });
      var dFields = fields.filter(function (f) {
        return dAreas.indexOf(f.farmAreaId) >= 0 && (!q.field_id || f.id === q.field_id);
      });
      if (!dSite && !q.field_id) dFields = dFields.slice(0, 120);
      var dRnd = function (s) {
        var h = 2166136261;
        for (var i = 0; i < s.length; i++) {
          h ^= s.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return ((h >>> 0) % 10000) / 10000;
      };
      var dEnd = new Date();
      dEnd.setUTCHours(0, 0, 0, 0);
      var dOut = [];
      for (var dd = 55; dd >= 1; dd--) {
        var dt = new Date(dEnd.getTime() - dd * 86400000).toISOString().slice(0, 10);
        if ((q.start_date && dt < q.start_date) || (q.end_date && dt > q.end_date)) continue;
        dFields.forEach(function (f, fi) {
          var r = function (k) {
              return dRnd(f.id + dt + k);
            },
            t = (55 - dd) / 55,
            crop = cropOf(f, fi) || '—',
            imp = /^imp/.test(f.id);
          if (path === '/ecph') {
            var ecB = imp ? 1.9 + dRnd(f.id + 'ecb') * 0.8 : 2.1 + fi * 0.11,
              phB = (imp ? 5.7 + dRnd(f.id + 'phb') * 0.8 : 6.05 + fi * 0.09) + (fi === 0 ? t * 0.9 : 0);
            var dLoc = f.location_id || f.gis_farm_code || null;
            dOut.push({
              id: 'de' + f.id + dt,
              date: dt,
              fieldId: f.id,
              fieldName: f.name,
              locationId: dLoc,
              plantationCode: demoPlantOn(dLoc, dt),
              valveReadings: [1, 2].map(function (v) {
                return {
                  valveNumber: v,
                  ecIn: +(1.95 + r('ei' + v) * 0.2).toFixed(2),
                  ec: +(ecB + r('eo' + v) * 0.3).toFixed(2),
                  phIn: +(5.9 + r('pi' + v) * 0.3).toFixed(2),
                  ph: +(phB + r('po' + v) * 0.3).toFixed(2),
                  dripVolume: 1200,
                  drain: Math.round(220 + r('dr' + v) * 80),
                  percentDrain: +(17 + r('pd' + v) * 8).toFixed(2),
                };
              }),
              /* Demo sample review state: older days approved, a few waiting, one returned. */ reviewStatus:
                dd > 3 ? 'approved' : fi === 1 && dd === 2 ? 'returned' : 'submitted',
              reviewNote: fi === 1 && dd === 2 ? 'Demo sample: EC out looks high, check the drain sample' : undefined,
              submittedByName: 'Demo worker',
              createdAt: dt + 'T08:' + String(10 + (fi % 40)).padStart(2, '0') + ':00Z',
              time: '08:' + String(10 + (fi % 40)).padStart(2, '0'),
            });
          } else if (path === '/harvests') {
            if (dd % 2 === fi % 2)
              dOut.push({
                id: 'dh' + f.id + dt,
                date: dt,
                fieldId: f.id,
                fieldName: f.name,
                totalQuantity: Math.round(260 + (fi % 6) * 40 + r('q') * 320 + t * 120),
                varieties: [
                  {
                    variety: crop,
                    quantity: Math.round(260 + (fi % 6) * 40 + r('q') * 320 + t * 120),
                    grade: r('g') > 0.25 ? 'A' : 'B',
                  },
                ],
              });
          } else if (path === '/fertigation') {
            var n = +(18 + r('n') * 8).toFixed(1),
              k = +(22 + r('k') * 9).toFixed(1),
              pz = +(6 + r('p') * 4).toFixed(1);
            dOut.push({
              id: 'df' + f.id + dt,
              date: dt,
              fieldId: f.id,
              fieldName: f.name,
              dailyWater: +(9 + (fi % 6) * 0.8 + r('w') * 4).toFixed(1),
              flowRate: +(2.4 + r('f') * 0.6).toFixed(2),
              frequency: 4 + Math.round(r('fr') * 3),
              valvesCount: 2,
              recipeId: ['Tomato vegetative', 'Cucumber fruiting', 'Leafy greens'][fi % 3],
              fertilizers: {
                'Calcium nitrate': n,
                'Potassium sulphate': k,
                MAP: pz,
                'Magnesium sulphate': +(3 + r('m') * 2).toFixed(1),
              },
              totalFertilizer: +(n + k + pz).toFixed(1),
            });
          } else {
            var fq = 5 + Math.round(r('c') * 4),
              wq = +(2.2 + r('wq') * 0.6).toFixed(2);
            dOut.push({
              id: 'di' + f.id + dt,
              date: dt,
              fieldId: f.id,
              locationLabel: f.name,
              waterQtyM3: wq,
              frequency: fq,
              dailyWater: +(wq * fq).toFixed(2),
            });
          }
        });
      }
      if (path === '/ecph') {
        var dEd = window.__demoEcphEdits || {};
        dOut = dOut.map(function (o) {
          return dEd[o.id] ? Object.assign({}, o, dEd[o.id]) : o;
        });
      }
      return ok(dOut, { meta: { total: dOut.length, page: 1, totalPages: 1 } });
    }
    /* Editing a demo EC/pH record keeps the change for this visit (approved records are locked, as on the server). */
    var ecEd = method === 'PUT' && path.match(/^\/ecph\/([^/]+)$/);
    if (ecEd) {
      var eb2 = reqBody;
      try {
        if (typeof eb2 === 'string') eb2 = JSON.parse(eb2);
      } catch (e) {
        eb2 = {};
      }
      window.__demoEcphEdits = window.__demoEcphEdits || {};
      window.__demoEcphEdits[ecEd[1]] = Object.assign(
        {},
        window.__demoEcphEdits[ecEd[1]] || {},
        eb2 || {},
        { updatedAt: new Date().toISOString() },
        eb2 && eb2.valveReadings ? { valveReadings: eb2.valveReadings } : {},
        { reviewStatus: 'submitted', reviewNote: undefined },
      );
      return ok(Object.assign({ id: ecEd[1] }, window.__demoEcphEdits[ecEd[1]]));
    }
    /* /countries is answered below, once the zone tables it reads are set. */
    if (path === '/sites')
      return ok(
        q.country_id
          ? sites.filter(function (s) {
              return s.countryId === q.country_id;
            })
          : sites,
      );
    if (path === '/farm-areas')
      return ok(
        q.site_id
          ? areas.filter(function (a) {
              return a.siteId === q.site_id;
            })
          : areas,
      );
    /* Import from Excel (demo): same targets and checks as the server; rows are checked, not stored. */
    if (path === '/imports/targets') {
      /* Same list as backend/src/services/import/targets.ts (generated). */
      return ok(IMPORT_TARGETS);
    }
    if (path === '/imports/execute-json' && reqBody) {
      var canon = function (x) {
        return String(x || '')
          .toLowerCase()
          .replace(/[\s\-_.]+/g, '')
          .replace(/\d+/g, function (d) {
            return String(Number(d));
          });
      };
      var rws = reqBody.rows || [],
        mp = reqBody.mapping || {},
        names = {};
      fields.forEach(function (f) {
        names[canon(f.name)] = f.id;
      });
      var good = 0,
        errs = [],
        seenK = {},
        dup = 0;
      var real = function (y, m, d) {
        if (y < 100) y += 2000;
        var t = new Date(Date.UTC(y, m - 1, d));
        return y >= 1990 && y <= 2100 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
      };
      var okDate = function (v) {
        v = String(v || '').trim();
        var m = v.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
        if (m) return real(+m[1], +m[2], +m[3]);
        m = v.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/);
        if (m) return +m[2] > 12 && +m[1] <= 12 ? real(+m[3], +m[1], +m[2]) : real(+m[3], +m[2], +m[1]);
        return /^\d{1,2}[\s-][A-Za-z]{3,9}[\s-]\d{2,4}$/.test(v) || /^\d{5}$/.test(v);
      };
      var tdef = IMPORT_TARGETS.filter(function (t) {
        return t.key === reqBody.target;
      })[0] || { needsField: true };
      if (!tdef.needsField) {
        rws.forEach(function (r, i) {
          var nm = String(r[mp.name] || '').trim();
          if (!nm) {
            errs.push({
              row: r.__ref || 'row ' + (i + 2),
              reason: 'Product trade name is empty (column "' + mp.name + '")',
            });
            return;
          }
          var k = nm.toLowerCase();
          if (seenK[k]) {
            dup++;
            return;
          }
          seenK[k] = 1;
          good++;
        });
        return ok({
          dryRun: reqBody.dryRun !== false,
          target: reqBody.target,
          demo: true,
          stats: {
            total: rws.length,
            toInsert: good,
            skipped: 0,
            duplicatesInFile: dup,
            summaryRows: 0,
            errorCount: errs.length,
            errors: errs.slice(0, 300),
            preview: [],
            cropResolution: { fromHistory: 0, fromColumn: 0, unresolved: 0 },
            unmappedHeaders: [],
          },
        });
      }
      var summ = 0;
      rws.forEach(function (r, i) {
        var ref = r.__ref || 'row ' + (i + 2),
          fn = String(r[mp.field_name] || '').trim();
        if (!fn && !String(r[mp.date] || '').trim()) {
          summ++;
          return;
        }
        if (!fn) {
          errs.push({
            row: ref,
            reason: 'Missing required field_name (source column "' + (mp.field_name || '?') + '")',
          });
          return;
        }
        var fid = names[canon(fn)];
        if (!fid) {
          errs.push({
            row: ref,
            reason: 'Unknown field name "' + fn + '". Create the field first or fix the spelling.',
          });
          return;
        }
        if (!okDate(r[mp.date])) {
          errs.push({
            row: ref,
            reason: 'Cannot read the date "' + String(r[mp.date] || '').trim() + '" in column "' + mp.date + '"',
          });
          return;
        }
        var k =
          fid +
          '|' +
          (tdef.sameRecord || ['date'])
            .filter(function (x) {
              return x !== 'field_name';
            })
            .map(function (x) {
              var c = mp[x];
              return Array.isArray(c)
                ? c
                    .map(function (cc) {
                      return r[cc];
                    })
                    .join(',')
                : c
                  ? String(r[c] || '')
                      .trim()
                      .toLowerCase()
                  : '';
            })
            .join('|');
        if (seenK[k]) {
          dup++;
          return;
        }
        seenK[k] = 1;
        good++;
      });
      return ok({
        dryRun: reqBody.dryRun !== false,
        target: reqBody.target,
        demo: true,
        stats: {
          total: rws.length,
          toInsert: good,
          skipped: 0,
          duplicatesInFile: dup,
          summaryRows: summ,
          errorCount: errs.length,
          errors: errs.slice(0, 300),
          preview: [],
          cropResolution: { fromHistory: good, fromColumn: 0, unresolved: 0 },
          unmappedHeaders: [],
        },
      });
    }
    if (path === '/fields') {
      /* Demo sample (1 Jan 2027): a field without a shape gets a point in its country, spread a little per zone, so
         the weather board on Home turns through different places. Real fields carry their own location. */
      var demoPoint = function (f) {
        var loc = String(f.location_id || f.locationId || f.gis_farm_code || '').toUpperCase();
        var base = {
          AE: [24.83, 55.28],
          MA: [34.88, -6.29],
          RS: [45.25, 19.84],
          SA: [24.71, 46.67],
          EG: [30.04, 31.24],
        }[loc.slice(0, 2)] || [24.83, 55.28];
        var z = loc.slice(2, 5),
          h = 0;
        for (var i = 0; i < z.length; i++) h = (h * 31 + z.charCodeAt(i)) % 997;
        return {
          latitude: +(base[0] + ((h % 21) - 10) * 0.05).toFixed(4),
          longitude: +(base[1] + ((((h / 21) | 0) % 21) - 10) * 0.05).toFixed(4),
        };
      };
      var fk = geoKeys(),
        fst = geoStore();
      return ok(
        fields.map(function (f) {
          var e = fst[f.id] || {};
          var cb = f.latitude == null && e.geometry ? geoBBox(e.geometry) : null;
          return Object.assign(
            {},
            f,
            cb
              ? { latitude: +((cb[1] + cb[3]) / 2).toFixed(6), longitude: +((cb[0] + cb[2]) / 2).toFixed(6) }
              : f.latitude == null
                ? demoPoint(f)
                : {},
            {
              keyId: fk[f.id],
              subtypeCode: e.subtype || null,
              gisZoneId: f.gis_zone_id || null,
              gisFarmCode: f.gis_farm_code || null,
              gisGlobalId: f.gis_external_id || null,
              locationId: f.location_id || f.gis_farm_code || null,
              hasShape: !!e.geometry,
            },
          );
        }),
      );
    }
    if (path === '/crops')
      return ok(
        CROPS.map(function (c, i) {
          return { id: 'crop' + i, name: c };
        }),
      );
    if (path === '/agronomic/parameters')
      return ok([
        'temperature',
        'humidity',
        'ec',
        'ec_in',
        'ec_out',
        'ph',
        'ph_in',
        'ph_out',
        'soil_moisture',
        'wind_speed',
        'solar_radiation',
      ]);
    if (path === '/agronomic/thresholds' && method === 'GET') {
      var TH = [
        ['ec_out', 1.8, 2.6, 1.5, 3.0],
        ['ph_out', 5.6, 6.4, 5.2, 6.8],
        ['temperature', 18, 32, 12, 38],
        ['humidity', 50, 85, 40, 92],
      ];
      var out = [];
      CROPS.slice(0, 2).forEach(function (c, i) {
        TH.forEach(function (t, j) {
          out.push({
            id: 'th' + i + '_' + j,
            cropId: 'crop' + i,
            cropName: c,
            parameter: t[0],
            warningMin: t[1],
            warningMax: t[2],
            criticalMin: t[3],
            criticalMax: t[4],
            enabled: true,
          });
        });
      });
      return ok(out);
    }
    if (path === '/field-types')
      return ok([
        { id: 'ft1', name: 'Greenhouse', structureCode: 1000 },
        { id: 'ft2', name: 'Nethouse', structureCode: 1001 },
        { id: 'ft4', name: 'Glasshouse', structureCode: 1002 },
        { id: 'ft5', name: 'Retractable Roof Houses', structureCode: 1003 },
        { id: 'ft6', name: 'Cravo', structureCode: 1004 },
        { id: 'ft7', name: 'Dates Farm', structureCode: 1005 },
        { id: 'ft3', name: 'PIVOT', structureCode: 1006 },
        { id: 'ft8', name: 'Farm Plots', structureCode: 1007 },
      ]);
    if (path === '/seasons') return ok(SEASONS);
    if (path === '/users' && method === 'GET')
      return ok(
        Object.keys(ROLE_META)
          .map(function (k) {
            return Object.assign({ isActive: true, lastLogin: null }, roleUser(k));
          })
          .concat(DEMO_USERS),
      );
    if (path === '/assignments/my-access') return ok({ isFullAccess: true, siteIds: null });
    if (path === '/assignments/users-without-locations') return ok([]);
    var fem = path.match(/^\/gis\/layers\/([^/]+)\/features\/([^/]+)$/);
    if (fem && method === 'PATCH') {
      var fb = reqBody;
      try {
        if (typeof fb === 'string') fb = JSON.parse(fb);
      } catch (e) {
        fb = {};
      }
      fb = fb || {};
      if (DEMO_LOCKED.test(String(fb.field || '')))
        return {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: '“' + fb.field + '” is a key or system field; change it in ArcGIS',
          },
        };
      var fe = demoFeatEdits(),
        ext = decodeURIComponent(fem[2]);
      fe[ext] = fe[ext] || {};
      fe[ext][fb.field] = { value: fb.value, by: 'you', at: new Date().toISOString() };
      try {
        localStorage.setItem('agro_demo_feat_edits_v1', JSON.stringify(fe));
      } catch (e) {}
      return ok({ field: fb.field, oldValue: null, value: fb.value, changed: true });
    }
    // Relates of the structures layer (design 31 A). The demo keeps no form records: only the DEMO plantation codes count.
    if (path.indexOf('/plantations/relates') === 0) {
      var RL = [
        { key: 'plantations', title: 'Plantation_Product', hasReview: false, numeric: [] },
        { key: 'ecph_entries', title: 'EC/pH Entry', hasReview: true, numeric: ['qty_of_water', 'total_water_qty'] },
        { key: 'fertigation_entries', title: 'Fertigation Entry', hasReview: true, numeric: ['daily_water'] },
        { key: 'irrigation_entries', title: 'Irrigation Entry', hasReview: true, numeric: ['water_qty_m3'] },
        {
          key: 'harvests',
          title: 'Harvest Entry',
          hasReview: true,
          numeric: ['total_quantity'],
          route: '/harvest/entry',
        },
        {
          key: 'scouting_reports',
          title: 'Scouting Report',
          hasReview: false,
          numeric: ['infestation_pct'],
          route: '/ipm/scouting-reports',
        },
      ];
      RL[1].route = '/ecph-entry';
      RL[2].route = '/fertigation/entry';
      RL[3].route = '/irrigation/entry';
      var PLr = demoPlantList(),
        qx = {};
      (url.split('?')[1] || '').split('&').forEach(function (p2) {
        var kv = p2.split('=');
        if (kv[0]) qx[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
      });
      var idsR = (qx.locationIds || '')
        .split(',')
        .filter(Boolean)
        .map(function (x) {
          return x.toUpperCase();
        });
      var EXK = 'agro_demo_gis_expr_v1',
        EX = [];
      try {
        EX = JSON.parse(localStorage.getItem(EXK) || '[]') || [];
      } catch (e) {}
      if (path === '/plantations/relates')
        return ok(
          RL.map(function (r) {
            return Object.assign({ route: null }, r, { total: r.key === 'plantations' ? PLr.length : 0 });
          }),
        );
      if (path === '/plantations/relates/counts') {
        var oc = {};
        idsR.forEach(function (id) {
          var n = PLr.filter(function (p2) {
            return String(p2.location_id).toUpperCase() === id;
          }).length;
          if (n) oc[id] = { plantations: n };
        });
        return ok(oc);
      }
      if (path === '/plantations/relates/expressions') {
        if (method === 'PUT') {
          var eb = reqBody;
          try {
            if (typeof eb === 'string') eb = JSON.parse(eb);
          } catch (e) {
            eb = {};
          }
          EX = (eb && eb.expressions) || [];
          try {
            localStorage.setItem(EXK, JSON.stringify(EX));
          } catch (e) {}
          return ok(EX);
        }
        var vals = {};
        idsR.forEach(function (id) {
          var mine = PLr.filter(function (p2) {
            return String(p2.location_id).toUpperCase() === id;
          });
          EX.forEach(function (e) {
            var v = null;
            if (e.relate === 'plantations') {
              var ps = e.openOnly
                ? mine.filter(function (p2) {
                    return p2.status === 'open';
                  })
                : mine;
              if (e.agg === 'count') v = ps.length;
              else if (e.agg === 'latest' && ps.length)
                v =
                  ps.sort(function (a, b) {
                    return String(b.opened_on).localeCompare(String(a.opened_on));
                  })[0][e.field] || null;
            } else if (e.agg === 'count') v = 0;
            if (v !== null) {
              vals[id] = vals[id] || {};
              vals[id][e.id] = v;
            }
          });
        });
        return ok({ expressions: EX, values: vals });
      }
      var bodyJ = reqBody;
      try {
        if (typeof bodyJ === 'string') bodyJ = JSON.parse(bodyJ);
      } catch (e) {
        bodyJ = {};
      }
      bodyJ = bodyJ || {};
      if (path === '/plantations/relates/plantations/rows' && method === 'POST') {
        var code = String(bodyJ.plantationCode || '').trim();
        if (!code)
          return { success: false, error: { code: 'VALIDATION_ERROR', message: 'plantation_code is required' } };
        if (
          PLr.some(function (p2) {
            return String(p2.plantation_code).toUpperCase() === code.toUpperCase();
          })
        )
          return {
            success: false,
            error: { code: 'VALIDATION_ERROR', message: 'Plantation code ' + code + ' already exists' },
          };
        var opened = bodyJ.openedOn || new Date().toISOString().slice(0, 10),
          closedL = [];
        if (bodyJ.closePrevious !== false)
          PLr.forEach(function (p2) {
            if (
              String(p2.location_id).toUpperCase() === String(bodyJ.locationId).toUpperCase() &&
              p2.status === 'open'
            ) {
              p2.status = 'closed';
              p2.closed_on = opened;
              closedL.push(p2.plantation_code);
            }
          });
        PLr.push({
          id: 'dp' + Date.now(),
          plantation_code: code,
          location_id: bodyJ.locationId,
          season: bodyJ.season || null,
          status: 'open',
          opened_on: opened,
          closed_on: null,
          source: 'manual',
          create_date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        });
        demoPlantSave();
        return ok({ created: 1, closed: closedL });
      }
      var rem = path.match(/^\/plantations\/relates\/([^/]+)\/rows\/([^/]+)$/);
      if (rem && method === 'PATCH') {
        if (rem[1] !== 'plantations')
          return { success: false, error: { code: 'NOT_FOUND', message: 'Record not found' } };
        var pp = PLr.filter(function (p2) {
          return p2.id === decodeURIComponent(rem[2]);
        })[0];
        if (!pp) return { success: false, error: { code: 'NOT_FOUND', message: 'Record not found' } };
        if (pp.source === 'sage' || pp.source === 'arcgis')
          return {
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message:
                'This plantation comes from ' +
                (pp.source === 'sage' ? 'the Sage import' : 'the ArcGIS plantation layer') +
                '; change it there',
            },
          };
        var vv = bodyJ.values || {};
        ['plantation_code', 'status', 'season', 'opened_on', 'closed_on'].forEach(function (c) {
          if (c in vv) pp[c] = vv[c];
        });
        demoPlantSave();
        return ok(pp);
      }
      var rrm = path.match(/^\/plantations\/relates\/([^/]+)\/rows$/);
      if (rrm) {
        var lid = String(qx.locationId || '').toUpperCase();
        if (rrm[1] === 'plantations')
          return ok({
            title: 'Plantation_Product',
            columns: ['location_id', 'plantation_code', 'status', 'season', 'opened_on', 'closed_on', 'create_date'],
            rows: PLr.filter(function (p2) {
              return !lid || String(p2.location_id).toUpperCase() === lid;
            }).map(function (p2) {
              return Object.assign({ create_date: null }, p2);
            }),
            editable: ['plantation_code', 'status', 'season', 'opened_on', 'closed_on'],
            canAdd: true,
            route: null,
            lockedSources: ['arcgis', 'sage'],
          });
        var t0 = RL.filter(function (r) {
          return r.key === rrm[1];
        })[0] || { title: rrm[1] };
        return ok({
          title: t0.title,
          columns: ['location_id', 'date'].concat(t0.numeric || [], ['create_date']),
          rows: [],
          editable: ['date'].concat(t0.numeric || []),
          canAdd: false,
          route: t0.route || null,
          lockedSources: [],
        });
      }
    }
    // Review flow (demo samples): the EC/pH sample readings of the last 3 days wait for review, one came back
    // with a note; approving or returning one is kept for this visit.
    if (path === '/reviews/forms')
      return ok([
        { table: 'ecph_entries', title: 'EC/pH Entry' },
        { table: 'fertigation_entries', title: 'Fertigation Entry' },
        { table: 'irrigation_entries', title: 'Irrigation Entry' },
        { table: 'harvests', title: 'Harvest Entry' },
      ]);
    var rvAct = method === 'POST' && path.match(/^\/reviews\/([a-z_]+)\/([^/]+)\/(approve|return|resubmit)$/);
    if (rvAct || (method === 'POST' && path === '/reviews/approve-many')) {
      var rb = reqBody;
      try {
        if (typeof rb === 'string') rb = JSON.parse(rb);
      } catch (e) {
        rb = {};
      }
      window.__demoReviews = window.__demoReviews || {};
      if (rvAct) {
        window.__demoReviews[rvAct[2]] = {
          status: rvAct[3] === 'approve' ? 'approved' : rvAct[3] === 'return' ? 'returned' : 'submitted',
          note: (rb && rb.note) || null,
        };
        return ok({ ok: true });
      }
      var its = (rb && rb.items) || [];
      its.forEach(function (it) {
        window.__demoReviews[it.id] = { status: 'approved' };
      });
      return ok({ approved: its.length, failed: 0 });
    }
    if (method === 'GET' && (path === '/reviews' || path === '/reviews/counts')) {
      var rvSince = new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10);
      var rvList = (body('/api/v1/ecph?start_date=' + rvSince, 'GET') || {}).data || [],
        rvDec = window.__demoReviews || {};
      var rvRows = rvList.map(function (e) {
        var d = rvDec[e.id] || {},
          f =
            fields.find(function (x) {
              return x.id === e.fieldId;
            }) || {};
        return {
          table: 'ecph_entries',
          form: 'EC/pH Entry',
          id: e.id,
          fieldId: e.fieldId,
          fieldName: f.name,
          locationId: e.locationId || f.keyId || f.key_id,
          plantationCode: e.plantationCode,
          date: e.date,
          submittedAt: e.createdAt,
          submittedBy: { name: e.submittedByName || 'Demo worker' },
          status: d.status || e.reviewStatus || 'submitted',
          note: d.note !== undefined ? d.note : e.reviewNote,
        };
      });
      if (path === '/reviews/counts')
        return ok({
          submitted: rvRows.filter(function (r) {
            return r.status === 'submitted';
          }).length,
          returned: rvRows.filter(function (r) {
            return r.status === 'returned';
          }).length,
        });
      return ok(
        rvRows.filter(function (r) {
          return (!q.status || r.status === q.status) && (!q.table || r.table === q.table);
        }),
      );
    }
    /* One geographic key (migration 215, boards 53–55) in the demo: Country › Admin 1 › Admin 2 › Zone › Location_ID.
       Zone_Code, country and the OpenStreetMap suggestions (name, Admin 1, Admin 2; looked up 21 Dec 2026, © OpenStreetMap
       contributors, ODbL) come from the real Agro_Structures layer. Names the owner gave (AD, AF) count as edited and approved;
       the rest wait "To review". Reviews and field assignments are kept in this browser. */
    var ZONE_SUG = {
      MAH01: ['Al Layyan', 'Abu Dhabi', null, 'ARE', 60, 24.7511, 54.9018],
      U4901: ['Moulay Bousselham', 'Rabat-Salé-Kénitra', 'Cercle de Lalla Mimouna', 'MAR', 35, 34.8231, -6.1992],
      FOH01: ['Al Foaa', 'Abu Dhabi', 'Al Ain', 'ARE', 69, 24.358, 55.8166],
      ADL01: ["Al Mi'rad", 'Abu Dhabi', null, 'ARE', 261, 24.4153, 54.828],
      ARP01: ['Rawdat Al Reef', 'Abu Dhabi', null, 'ARE', 6, 24.4739, 54.7077],
      BTG01: ['Khalifa Park', 'Abu Dhabi', null, 'ARE', 3, 24.441, 54.4638],
      SEP01: ['Saih Al Salam (SEP01)', 'Dubai', null, 'ARE', 1, 24.8589, 55.3539],
      DCT01: ['Saih Al Salam (DCT01)', 'Dubai', null, 'ARE', 19, 24.8714, 55.3432],
      MNG01: ['Qasr El Bahr', 'Abu Dhabi', null, 'ARE', 1, 24.4691, 54.405],
      SBG01: ['Sir Bani Yas (SBG01)', 'Abu Dhabi', 'Al Dhafrah Region', 'ARE', 4, 24.3263, 52.5743],
      AF101: ['Trarza (AF101)', 'Trarza', null, 'MRT', 55, 16.8754, -16.254],
      SBY01: ['Sir Bani Yas (SBY01)', 'Abu Dhabi', 'Al Dhafrah Region', 'ARE', 6, 24.2728, 52.6073],
      L3201: ['Hameem', 'Abu Dhabi', 'Al Dhafrah Region', 'ARE', 1, 22.9906, 54.2295],
      LWA01: ['Mezaira', 'Abu Dhabi', 'Al Dhafrah Region', 'ARE', 1, 23.1642, 53.8026],
      MWJ01: ['Al Muwaiji', 'Abu Dhabi', 'Al Ain', 'ARE', 1, 24.2168, 55.6989],
      DFN01: ['Asharej', 'Abu Dhabi', 'Al Ain', 'ARE', 1, 24.212, 55.6807],
      MRF01: ['Al Marakhaniya', 'Abu Dhabi', 'Al Ain', 'ARE', 13, 24.2072, 55.6476],
      RWD01: ['Al Rawdah Al Sharqiyah', 'Abu Dhabi', 'Al Ain', 'ARE', 1, 24.157, 55.6675],
      KHZ01: ['Al Khaznah', 'Abu Dhabi', 'Al Ain', 'ARE', 1, 24.1588, 55.1039],
      MSQ01: ['Al Hiyar', 'Abu Dhabi', 'Al Ain', 'ARE', 2, 24.497, 55.749],
      MSK01: ['Masakin', 'Abu Dhabi', 'Al Ain', 'ARE', 2, 24.4237, 55.782],
      DRH01: ['Al Suwaih', 'Sharjah', null, 'ARE', 1, 25.2867, 55.8957],
      MDM01: ['Al Dafain', 'Sharjah', 'Al Madam', 'ARE', 1, 24.9674, 55.7956],
      JYB01: ['Deira Al-Tamba', 'Fujairah', null, 'ARE', 1, 25.6474, 56.1307],
      ADP01: ['Al Hosn2', 'Sharjah', null, 'ARE', 1, 25.3151, 55.869],
      MFP01: ['Al Warqa', 'Ajman', null, 'ARE', 1, 24.8158, 56.0795],
      SBF01: ['Wishāh', 'Sharjah', null, 'ARE', 2, 25.2343, 55.9719],
      ZKR01: ['Zakhir', 'Abu Dhabi', 'Al Ain', 'ARE', 2, 24.1237, 55.6609],
      RWP01: ['Al Qisees', 'Abu Dhabi', 'Al Ain', 'ARE', 1, 24.1129, 55.6169],
      MSH01: ['Al Bateen', 'Abu Dhabi', null, 'ARE', 6, 24.438, 54.3748],
      MLH01: ['Milehah', 'Sharjah', 'Milehah', 'ARE', 37, 25.1003, 55.9076],
      BAS01: ['Al Selal/Madinat Latifa', 'Dubai', null, 'ARE', 18, 24.8539, 55.2838],
      FNK01: ['Gourel Saldé', 'Trarza', null, 'MRT', 1, 16.5827, -15.2438],
      NHL01: ['Nahil', 'Abu Dhabi', 'Al Ain', 'ARE', 22, 24.4872, 55.543],
      AKT01: ['Arrondissement Souissi (AKT01)', 'Rabat-Salé-Kénitra', 'باشوية الرباط', 'MAR', 1, 33.9652, -6.797],
      BLS01: ['Sidi Al Kamel', 'Rabat-Salé-Kénitra', 'cercle de Baht', 'MAR', 1, 34.5929, -6.1289],
      BML01: ['Sidi Hammadi', 'Béni Mellal-Khénifra', 'cercle de Bni Moussa', 'MAR', 1, 32.2967, -6.5678],
      FES01: ['Aïn Chkef', 'Fez-Meknes', 'Cercle de Moulay Yacoub', 'MAR', 1, 33.9775, -5.182],
      MRK01: ['Al Ouidane', 'Marrakech-Safi', "cercle d'Al Ouidane", 'MAR', 15, 31.585, -7.8751],
      SFR01: ['Zaouiat Bougrine', 'Fez-Meknes', 'cercle de El Menzel', 'MAR', 2, 33.8644, -4.4708],
      AF201: ['Trarza (AF201)', 'Trarza', null, 'MRT', 1, 16.8976, -16.2674],
      UGF01: ['Um Ghafah', 'Abu Dhabi', 'Al Ain', 'ARE', 1, 24.0785, 55.9253],
      RBP01: ['Arrondissement Souissi (RBP01)', 'Rabat-Salé-Kénitra', 'باشوية الرباط', 'MAR', 1, 33.9621, -6.7998],
      KWP01: ['Al Khawaneej 2', 'Dubai', null, 'ARE', 1, 25.2247, 55.5168],
      ASH01: ["Al Mi'rad", 'Abu Dhabi', null, 'ARE', 1, 24.3884, 54.7983],
      KJN01: ['Obrovac', null, null, 'SRB', 50, 45.3477, 19.3978],
      U7101: ['Sivac (U7101)', null, null, 'SRB', 23, 45.725, 19.3361],
      U7201: ['Sivac (U7201)', null, null, 'SRB', 152, 45.6506, 19.381],
      ZBC01: ['Zobnatica', null, null, 'SRB', 105, 45.8639, 19.6498],
      KJS01: ['Karadjordjevo', null, null, 'SRB', 80, 45.275, 19.3159],
      AGB01: ['Bač', null, null, 'SRB', 4, 45.3329, 19.2519],
      U6901: ['Sivac (U6901)', null, null, 'SRB', 93, 45.7643, 19.4135],
      MBR01: ['Sonta', null, null, 'SRB', 27, 45.5611, 19.0991],
    };
    /* Admin 1 › 2 › 3 per Zone_Code from geoBoundaries shapes (Admin 1/2; gbOpen, ODbL / CC BY), the company's own
       Abu Dhabi split (Admin 2 there, 23 Dec 2026) and OpenStreetMap where neither has the level (every Admin 3),
       computed from the real fields:
       [admin1, admin1 code, admin2, admin2 source, admin3, levels with none]. */
    var ZONE_ADM = {
      DFN01: ['Abu Dhabi', 'AE-AZ', 'Al Ain', 'company', "'Asharij", []],
      DRH01: ['Sharjah', 'AE-SH', null, null, 'Wishāh', [2]],
      MAH01: ['Abu Dhabi', 'AE-AZ', 'Abu Dhabi', 'company', 'Al Layyan', []],
      RWD01: ['Abu Dhabi', 'AE-AZ', 'Al Ain', 'company', 'Al Rawdah Al Sharqiyah', []],
      ARP01: ['Abu Dhabi', 'AE-AZ', 'Abu Dhabi', 'company', 'Rawdat Al Reef', []],
      L3201: ['Abu Dhabi', 'AE-AZ', 'Al Dhafra Region', 'company', 'Hameem', []],
      MNG01: ['Abu Dhabi', 'AE-AZ', 'Abu Dhabi', 'company', 'Qasr Al Bahr', []],
      SEP01: ['Dubai', 'AE-DU', null, null, null, [2, 3]],
      KHZ01: ['Abu Dhabi', 'AE-AZ', 'Al Ain', 'company', 'Al Khaznah', []],
      LWA01: ['Abu Dhabi', 'AE-AZ', 'Al Dhafra Region', 'company', 'Mzeerʻah', []],
      MDM01: ['Sharjah', 'AE-SH', null, null, 'Al Madam', [2]],
      MRF01: ['Abu Dhabi', 'AE-AZ', 'Al Ain', 'company', 'Al Markhaniyyah', []],
      MWJ01: ['Abu Dhabi', 'AE-AZ', 'Al Ain', 'company', "Al Muwaij'i", []],
      RWP01: ['Abu Dhabi', 'AE-AZ', 'Al Ain', 'company', 'Al Qisees', []],
      BAS01: ['Dubai', 'AE-DU', null, null, null, [2, 3]],
      MLH01: ['Sharjah', 'AE-SH', null, null, 'Milehah', [2]],
      MSH01: ['Abu Dhabi', 'AE-AZ', 'Abu Dhabi', 'company', 'Al Mushrif', []],
      AKT01: ['Rabat-Salé-Kenitra', 'MA-04', 'Prefecture of Rabat', 'gb', 'Rabat', []],
      BLS01: ['Rabat-Salé-Kenitra', 'MA-04', 'Province de Sidi Kacem', 'gb', 'cercle de Baht', []],
      FNK01: ['Trarza', 'MR-TR', "R'Kiz", 'gb', null, [3]],
      NHL01: ['Abu Dhabi', 'AE-AZ', 'Al Ain', 'company', 'Nahil', []],
      BML01: ['Béni Mellal-Khénifra', 'MA-05', 'Province de Fquih Ben Saleh', 'gb', 'cercle de Bni Moussa', []],
      FOH01: ['Abu Dhabi', 'AE-AZ', 'Al Ain', 'company', "Al Fou'ah", []],
      AF201: ['Trarza', 'MR-TR', 'Keur Macene', 'gb', null, [3]],
      ASH01: ['Abu Dhabi', 'AE-AZ', 'Abu Dhabi', 'company', "Al Mi'rad", []],
      KWP01: ['Dubai', 'AE-DU', null, null, 'Al Khawaneej', [2]],
      RBP01: ['Rabat-Salé-Kenitra', 'MA-04', 'Prefecture of Rabat', 'gb', 'Rabat', []],
      SBY01: ['Abu Dhabi', 'AE-AZ', 'Al Dhafra Region', 'company', 'Sir Bani Yas', []],
      UGF01: ['Abu Dhabi', 'AE-AZ', 'Al Ain', 'company', 'Um Ghafah', []],
      MRK01: ['Marrakech-Safi', 'MA-07', 'Al Haouz Province', 'gb', "Cercle d'Aït Ourir", []],
      MSK01: ['Abu Dhabi', 'AE-AZ', 'Al Ain', 'company', 'Masakin', []],
      U7201: ['West Backa District', 'RS-05', 'Kula Municipality', 'gb', 'Sivac', []],
      KJS01: ['South Backa District', 'RS-06', 'Backa Palanka Municipality', 'gb', 'Bačka Palanka', []],
      MSQ01: ['Abu Dhabi', 'AE-AZ', 'Al Ain', 'company', 'Al Hiyar', []],
      U6901: ['West Backa District', 'RS-05', 'Kula Municipality', 'gb', 'Sivac', []],
      MBR01: ['West Backa District', 'RS-05', 'Apatin Municipality', 'gb', 'Sonta', []],
      SBF01: ['Sharjah', 'AE-SH', null, null, 'Wishāh', [2]],
      ADP01: ['Umm al-Quwain', 'AE-UQ', null, null, 'Al Dhaid', [2]],
      BTG01: ['Abu Dhabi', 'AE-AZ', 'Abu Dhabi', 'company', 'Al Kheeran', []],
      DCT01: ['Dubai', 'AE-DU', null, null, null, [2, 3]],
      SBG01: ['Abu Dhabi', 'AE-AZ', 'Al Dhafra Region', 'company', 'Sir Bani Yas', []],
      ZKR01: ['Abu Dhabi', 'AE-AZ', 'Al Ain', 'company', 'Zakhir', []],
      U7101: ['West Backa District', 'RS-05', 'Kula Municipality', 'gb', 'Sivac', []],
      ZBC01: ['North Backa District', 'RS-01', 'Backa Topola Municipality', 'gb', 'Zobnatica', []],
      ADL01: ['Abu Dhabi', 'AE-AZ', 'Abu Dhabi', 'company', "Al Mi'rad", []],
      AF101: ['Trarza', 'MR-TR', 'Keur Macene', 'gb', null, [3]],
      FES01: ['Fez-Meknes', 'MA-03', 'Province de Moulay Yacoub', 'gb', 'Cercle de Moulay Yacoub', []],
      JYB01: ['Ras al-Khaimah', 'AE-RK', null, null, null, [2, 3]],
      MFP01: ['Ajman', 'AE-AJ', null, null, 'Masfut', [2]],
      U4901: ['Rabat-Salé-Kenitra', 'MA-04', 'Province de Kenitra', 'gb', 'Cercle de Lalla Mimouna', []],
      AGB01: ['South Backa District', 'RS-06', 'Bac Municipality', 'gb', 'Bač', []],
      KJN01: ['South Backa District', 'RS-06', 'Backa Palanka Municipality', 'gb', 'Obrovac', []],
      SFR01: ['Fez-Meknes', 'MA-03', 'Province de Sefrou', 'gb', 'cercle de El Menzel', []],
    };
    /* Zones whose fields fall in more than one Admin 2 (spatial join of each Location_ID, 23 Dec 2026). */
    var ZONE_ADM2_PARTS = {
      MRK01: [
        ['Al Haouz Province', 10],
        ['Préfecture de Marrakech', 5],
      ],
      U6901: [
        ['Kula Municipality', 69],
        ['Backa Topola Municipality', 21],
        ['Sombor City', 3],
      ],
      U7101: [
        ['Kula Municipality', 21],
        ['Sombor City', 2],
      ],
      U7201: [
        ['Kula Municipality', 144],
        ['Sombor City', 8],
      ],
    };
    var ZK = 'agro_demo_zones_v1',
      FK = 'agro_demo_userloc_v1';
    var zrd = function (k) {
        try {
          return JSON.parse(localStorage.getItem(k) || '{}') || {};
        } catch (e) {
          return {};
        }
      },
      zwr = function (k, v) {
        try {
          localStorage.setItem(k, JSON.stringify(v));
        } catch (e) {}
      };
    var LEG = {
      MH: 'MAH01',
      AD: 'ADL01',
      AF: 'FOH01',
      AM: 'MSH01',
      DB: 'DCT01',
      KE: 'U4901',
      SBY: 'SBY01',
      UG: 'UGF01',
      SRB: 'ZBC01',
    };
    var CNAME = {
      ARE: 'UAE',
      SRB: 'Serbia',
      MAR: 'Morocco',
      MRT: 'Mauritania',
      ETH: 'Ethiopia',
      SAU: 'Saudi Arabia',
      TZA: 'Tanzania',
      SOM: 'Somalia',
      SLE: 'Sierra Leone',
    };
    var C2I = {
      UAE: 'ARE',
      Serbia: 'SRB',
      Morocco: 'MAR',
      Mauritania: 'MRT',
      Ethiopia: 'ETH',
      'Saudi Arabia': 'SAU',
      Tanzania: 'TZA',
      'Sierra Leone': 'SLE',
    };
    function zoneView(c) {
      var st = zrd(ZK)[c.id] || {},
        code = String(c.code || '').toUpperCase(),
        zc = c.zoneCode || LEG[code] || (ZONE_SUG[code] ? code : null),
        sg = zc ? ZONE_SUG[zc] : null;
      var iso = (sg && sg[3]) || C2I[c.country] || null,
        owner = ZONE_NAMES[code] || null;
      /* As in the live system: the owner's names (Al Adlah, Al Fou'ah, Al Maha), and the others approved from OpenStreetMap. */
      var approvedName = !owner && sg && sg[0] && !st.zoneName ? sg[0] : null;
      var name = st.zoneName || owner || approvedName || null,
        src = st.nameSource || (owner ? 'edited' : approvedName ? 'auto' : 'code'),
        rev = st.reviewStatus || (owner || approvedName ? 'approved' : 'to_review');
      var ad = zc ? ZONE_ADM[zc] : null;
      var a1 = st.admin1 !== undefined ? st.admin1 : ad ? ad[0] : (sg && sg[1]) || null,
        a2 = st.admin2 !== undefined ? st.admin2 : ad ? ad[2] : (sg && sg[2]) || null,
        a3 = st.admin3 !== undefined ? st.admin3 : ad ? ad[4] : null;
      return Object.assign({}, c, {
        name: name || c.name,
        zoneCode: zc || code,
        zoneName: name,
        legacyZoneId: code,
        nameSource: src,
        reviewStatus: rev,
        country: CNAME[iso] || c.country || null,
        countryName: CNAME[iso] || c.country || null,
        countryIso3: iso,
        admin1: a1,
        admin2: a2,
        admin3: a3,
        admin1Code: ad && st.admin1 === undefined ? ad[1] : null,
        admin2Source: ad && st.admin2 === undefined ? ad[3] : null,
        adminNone: ad && st.admin1 === undefined ? ad[5] : [],
        suggestion:
          sg && st.suggested !== false
            ? { name: sg[0], admin1: sg[1], admin2: sg[2], source: 'openstreetmap', lookedUpAt: '2026-12-21T04:00:00Z' }
            : null,
      });
    }
    function zoneFieldsOf(zid) {
      var sids = sites
        .filter(function (x) {
          return x.countryId === zid;
        })
        .map(function (x) {
          return x.id;
        });
      var aids = areas.filter(function (a) {
        return sids.indexOf(a.siteId) >= 0;
      });
      var gs = geoStore();
      return fields
        .filter(function (f) {
          return aids.some(function (a) {
            return a.id === f.farmAreaId;
          });
        })
        .map(function (f) {
          var a = aids.filter(function (x) {
              return x.id === f.farmAreaId;
            })[0],
            s0 = sites.filter(function (x) {
              return x.id === a.siteId;
            })[0],
            g = (gs[f.id] || {}).geometry || null;
          var zv = zoneView(
              countries.filter(function (c) {
                return c.id === zid;
              })[0] || {},
            ),
            an = function (x) {
              return x && x.name ? x.name : typeof x === 'string' && x ? x : null;
            };
          return {
            id: f.id,
            name: f.name,
            locationId: f.location_id || null,
            siteId: s0.id,
            siteName: s0.name,
            creationDate: f.location_created_at || null,
            siteDefault:
              !s0.gis_site_code &&
              ((gs[s0.id] || {}).subtype === 9 || /^(Site 1|Other fields|Unassigned)$/.test(s0.name)),
            farmAreaId: a.id,
            farmAreaName: a.name,
            type: f.type || a.name,
            subtypeCode: f.subtypeCode || null,
            areaHa: g ? geoArea(g) : f.area || null,
            geometry: g,
            admin1: an(zv.admin1),
            admin2: an(zv.admin2),
            admin3: an(zv.admin3),
            assignedTo: [],
          };
        });
    }
    /* Zones and sites (board 63): rename a field or move it to another site's area; rename a site. Kept on this device. */
    var FEK = 'agro_demo_fieldedits_v1',
      fed = zrd(FEK);
    fed.fields = fed.fields || {};
    fed.sites = fed.sites || {};
    fields.forEach(function (f) {
      var e2 = fed.fields[f.id];
      if (!e2) return;
      if (e2.name) f.name = e2.name;
      if (
        e2.farmAreaId &&
        areas.some(function (x) {
          return x.id === e2.farmAreaId;
        })
      ) {
        f.farmAreaId = e2.farmAreaId;
        f.farm_area_id = e2.farmAreaId;
      }
    });
    sites.forEach(function (x) {
      if (fed.sites[x.id]) x.name = fed.sites[x.id];
    });
    var fem = method === 'PUT' && path.match(/^\/fields\/([^/]+)$/),
      sem = method === 'PUT' && path.match(/^\/sites\/([^/]+)$/);
    if (fem || sem) {
      var fb = reqBody;
      try {
        if (typeof fb === 'string') fb = JSON.parse(fb);
      } catch (e) {
        fb = {};
      }
      fb = fb || {};
      if (fem) {
        var ff = fields.filter(function (x) {
          return x.id === fem[1];
        })[0];
        if (!ff)
          return new Response(JSON.stringify({ success: false, error: { message: 'Field not found' } }), {
            status: 404,
            headers: { 'Content-Type': 'application/json' },
          });
        var e1 = (fed.fields[ff.id] = fed.fields[ff.id] || {});
        if (fb.name) {
          ff.name = String(fb.name).slice(0, 120);
          e1.name = ff.name;
        }
        if (
          fb.farmAreaId &&
          areas.some(function (x) {
            return x.id === fb.farmAreaId;
          })
        ) {
          ff.farmAreaId = fb.farmAreaId;
          ff.farm_area_id = fb.farmAreaId;
          e1.farmAreaId = fb.farmAreaId;
        }
        zwr(FEK, fed);
        return ok(ff);
      }
      var ss = sites.filter(function (x) {
        return x.id === sem[1];
      })[0];
      if (!ss)
        return new Response(JSON.stringify({ success: false, error: { message: 'Site not found' } }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      if (fb.name) {
        ss.name = String(fb.name).slice(0, 120);
        fed.sites[ss.id] = ss.name;
        zwr(FEK, fed);
      }
      return ok(ss);
    }
    /* Central geographic reference (migration 220): COUNTRY, ADMIN_1..3, ZONE_ID, LOCATION_ID, CREATION_DATE. */
    if (path === '/geo/master') {
      var gm = [];
      countries.forEach(function (c) {
        var zv = zoneView(c),
          nm = function (x) {
            return x && x.name ? x.name : typeof x === 'string' && x ? x : null;
          };
        zoneFieldsOf(c.id).forEach(function (f) {
          if (f.locationId)
            gm.push({
              COUNTRY: (zv.country && zv.country.name) || zv.country || null,
              ADMIN_1: nm(zv.admin1),
              ADMIN_2: nm(zv.admin2),
              ADMIN_3: nm(zv.admin3),
              ZONE_ID: zv.zoneCode || null,
              LOCATION_ID: f.locationId,
              CREATION_DATE: f.creationDate || null,
            });
        });
      });
      gm.sort(function (a, b) {
        return [a.COUNTRY, a.ADMIN_1, a.ADMIN_2, a.ADMIN_3, a.ZONE_ID, a.LOCATION_ID].join('|') <
          [b.COUNTRY, b.ADMIN_1, b.ADMIN_2, b.ADMIN_3, b.ZONE_ID, b.LOCATION_ID].join('|')
          ? -1
          : 1;
      });
      return ok({
        columns: ['COUNTRY', 'ADMIN_1', 'ADMIN_2', 'ADMIN_3', 'ZONE_ID', 'LOCATION_ID', 'CREATION_DATE'],
        locations: gm,
      });
    }
    /* Every country of the world (migration 221), as the live system. */
    if (path === '/geo/countries')
      return ok(
        [
          ['AFG', 'Afghanistan'],
          ['ALB', 'Albania'],
          ['DZA', 'Algeria'],
          ['ASM', 'American Samoa'],
          ['AND', 'Andorra'],
          ['AGO', 'Angola'],
          ['AIA', 'Anguilla'],
          ['ATA', 'Antarctica'],
          ['ATG', 'Antigua and Barbuda'],
          ['ARG', 'Argentina'],
          ['ARM', 'Armenia'],
          ['ABW', 'Aruba'],
          ['AUS', 'Australia'],
          ['AUT', 'Austria'],
          ['AZE', 'Azerbaijan'],
          ['BHS', 'Bahamas'],
          ['BHR', 'Bahrain'],
          ['BGD', 'Bangladesh'],
          ['BRB', 'Barbados'],
          ['BLR', 'Belarus'],
          ['BEL', 'Belgium'],
          ['BLZ', 'Belize'],
          ['BEN', 'Benin'],
          ['BMU', 'Bermuda'],
          ['BTN', 'Bhutan'],
          ['BOL', 'Bolivia'],
          ['BIH', 'Bosnia and Herzegovina'],
          ['BWA', 'Botswana'],
          ['BVT', 'Bouvet Island'],
          ['BRA', 'Brazil'],
          ['IOT', 'British Indian Ocean Territory'],
          ['VGB', 'British Virgin Islands'],
          ['BRN', 'Brunei'],
          ['BGR', 'Bulgaria'],
          ['BFA', 'Burkina Faso'],
          ['BDI', 'Burundi'],
          ['CPV', 'Cabo Verde'],
          ['KHM', 'Cambodia'],
          ['CMR', 'Cameroon'],
          ['CAN', 'Canada'],
          ['BES', 'Caribbean Netherlands'],
          ['CYM', 'Cayman Islands'],
          ['CAF', 'Central African Republic'],
          ['TCD', 'Chad'],
          ['CHL', 'Chile'],
          ['CHN', 'China'],
          ['CXR', 'Christmas Island'],
          ['CCK', 'Cocos (Keeling) Islands'],
          ['COL', 'Colombia'],
          ['COM', 'Comoros'],
          ['COG', 'Congo'],
          ['COK', 'Cook Islands'],
          ['CRI', 'Costa Rica'],
          ['HRV', 'Croatia'],
          ['CUB', 'Cuba'],
          ['CUW', 'Curaçao'],
          ['CYP', 'Cyprus'],
          ['CZE', 'Czechia'],
          ['CIV', "Côte d'Ivoire"],
          ['COD', 'DR Congo'],
          ['DNK', 'Denmark'],
          ['DJI', 'Djibouti'],
          ['DMA', 'Dominica'],
          ['DOM', 'Dominican Republic'],
          ['ECU', 'Ecuador'],
          ['EGY', 'Egypt'],
          ['SLV', 'El Salvador'],
          ['GNQ', 'Equatorial Guinea'],
          ['ERI', 'Eritrea'],
          ['EST', 'Estonia'],
          ['SWZ', 'Eswatini'],
          ['ETH', 'Ethiopia'],
          ['FLK', 'Falkland Islands'],
          ['FRO', 'Faroe Islands'],
          ['FJI', 'Fiji'],
          ['FIN', 'Finland'],
          ['FRA', 'France'],
          ['GUF', 'French Guiana'],
          ['PYF', 'French Polynesia'],
          ['ATF', 'French Southern Territories'],
          ['GAB', 'Gabon'],
          ['GMB', 'Gambia'],
          ['GEO', 'Georgia'],
          ['DEU', 'Germany'],
          ['GHA', 'Ghana'],
          ['GIB', 'Gibraltar'],
          ['GRC', 'Greece'],
          ['GRL', 'Greenland'],
          ['GRD', 'Grenada'],
          ['GLP', 'Guadeloupe'],
          ['GUM', 'Guam'],
          ['GTM', 'Guatemala'],
          ['GGY', 'Guernsey'],
          ['GIN', 'Guinea'],
          ['GNB', 'Guinea-Bissau'],
          ['GUY', 'Guyana'],
          ['HTI', 'Haiti'],
          ['HMD', 'Heard and McDonald Islands'],
          ['HND', 'Honduras'],
          ['HKG', 'Hong Kong'],
          ['HUN', 'Hungary'],
          ['ISL', 'Iceland'],
          ['IND', 'India'],
          ['IDN', 'Indonesia'],
          ['IRN', 'Iran'],
          ['IRQ', 'Iraq'],
          ['IRL', 'Ireland'],
          ['IMN', 'Isle of Man'],
          ['ISR', 'Israel'],
          ['ITA', 'Italy'],
          ['JAM', 'Jamaica'],
          ['JPN', 'Japan'],
          ['JEY', 'Jersey'],
          ['JOR', 'Jordan'],
          ['KAZ', 'Kazakhstan'],
          ['KEN', 'Kenya'],
          ['KIR', 'Kiribati'],
          ['KWT', 'Kuwait'],
          ['KGZ', 'Kyrgyzstan'],
          ['LAO', 'Laos'],
          ['LVA', 'Latvia'],
          ['LBN', 'Lebanon'],
          ['LSO', 'Lesotho'],
          ['LBR', 'Liberia'],
          ['LBY', 'Libya'],
          ['LIE', 'Liechtenstein'],
          ['LTU', 'Lithuania'],
          ['LUX', 'Luxembourg'],
          ['MAC', 'Macao'],
          ['MDG', 'Madagascar'],
          ['MWI', 'Malawi'],
          ['MYS', 'Malaysia'],
          ['MDV', 'Maldives'],
          ['MLI', 'Mali'],
          ['MLT', 'Malta'],
          ['MHL', 'Marshall Islands'],
          ['MTQ', 'Martinique'],
          ['MRT', 'Mauritania'],
          ['MUS', 'Mauritius'],
          ['MYT', 'Mayotte'],
          ['MEX', 'Mexico'],
          ['FSM', 'Micronesia'],
          ['MDA', 'Moldova'],
          ['MCO', 'Monaco'],
          ['MNG', 'Mongolia'],
          ['MNE', 'Montenegro'],
          ['MSR', 'Montserrat'],
          ['MAR', 'Morocco'],
          ['MOZ', 'Mozambique'],
          ['MMR', 'Myanmar'],
          ['NAM', 'Namibia'],
          ['NRU', 'Nauru'],
          ['NPL', 'Nepal'],
          ['NLD', 'Netherlands'],
          ['NCL', 'New Caledonia'],
          ['NZL', 'New Zealand'],
          ['NIC', 'Nicaragua'],
          ['NER', 'Niger'],
          ['NGA', 'Nigeria'],
          ['NIU', 'Niue'],
          ['NFK', 'Norfolk Island'],
          ['PRK', 'North Korea'],
          ['MKD', 'North Macedonia'],
          ['MNP', 'Northern Mariana Islands'],
          ['NOR', 'Norway'],
          ['OMN', 'Oman'],
          ['PAK', 'Pakistan'],
          ['PLW', 'Palau'],
          ['PSE', 'Palestine'],
          ['PAN', 'Panama'],
          ['PNG', 'Papua New Guinea'],
          ['PRY', 'Paraguay'],
          ['PER', 'Peru'],
          ['PHL', 'Philippines'],
          ['PCN', 'Pitcairn'],
          ['POL', 'Poland'],
          ['PRT', 'Portugal'],
          ['PRI', 'Puerto Rico'],
          ['QAT', 'Qatar'],
          ['ROU', 'Romania'],
          ['RUS', 'Russia'],
          ['RWA', 'Rwanda'],
          ['REU', 'Réunion'],
          ['BLM', 'Saint Barthélemy'],
          ['SHN', 'Saint Helena'],
          ['KNA', 'Saint Kitts and Nevis'],
          ['LCA', 'Saint Lucia'],
          ['MAF', 'Saint Martin (French part)'],
          ['SPM', 'Saint Pierre and Miquelon'],
          ['VCT', 'Saint Vincent and the Grenadines'],
          ['WSM', 'Samoa'],
          ['SMR', 'San Marino'],
          ['STP', 'Sao Tome and Principe'],
          ['SAU', 'Saudi Arabia'],
          ['SEN', 'Senegal'],
          ['SRB', 'Serbia'],
          ['SYC', 'Seychelles'],
          ['SLE', 'Sierra Leone'],
          ['SGP', 'Singapore'],
          ['SXM', 'Sint Maarten (Dutch part)'],
          ['SVK', 'Slovakia'],
          ['SVN', 'Slovenia'],
          ['SLB', 'Solomon Islands'],
          ['SOM', 'Somalia'],
          ['ZAF', 'South Africa'],
          ['SGS', 'South Georgia and the South Sandwich Islands'],
          ['KOR', 'South Korea'],
          ['SSD', 'South Sudan'],
          ['ESP', 'Spain'],
          ['LKA', 'Sri Lanka'],
          ['SDN', 'Sudan'],
          ['SUR', 'Suriname'],
          ['SJM', 'Svalbard and Jan Mayen'],
          ['SWE', 'Sweden'],
          ['CHE', 'Switzerland'],
          ['SYR', 'Syria'],
          ['TWN', 'Taiwan'],
          ['TJK', 'Tajikistan'],
          ['TZA', 'Tanzania'],
          ['THA', 'Thailand'],
          ['TLS', 'Timor-Leste'],
          ['TGO', 'Togo'],
          ['TKL', 'Tokelau'],
          ['TON', 'Tonga'],
          ['TTO', 'Trinidad and Tobago'],
          ['TUN', 'Tunisia'],
          ['TKM', 'Turkmenistan'],
          ['TCA', 'Turks and Caicos Islands'],
          ['TUV', 'Tuvalu'],
          ['TUR', 'Türkiye'],
          ['ARE', 'UAE'],
          ['UMI', 'US Minor Outlying Islands'],
          ['VIR', 'US Virgin Islands'],
          ['UGA', 'Uganda'],
          ['UKR', 'Ukraine'],
          ['GBR', 'United Kingdom'],
          ['USA', 'United States'],
          ['URY', 'Uruguay'],
          ['UZB', 'Uzbekistan'],
          ['VUT', 'Vanuatu'],
          ['VAT', 'Vatican City'],
          ['VEN', 'Venezuela'],
          ['VNM', 'Vietnam'],
          ['WLF', 'Wallis and Futuna'],
          ['ESH', 'Western Sahara'],
          ['YEM', 'Yemen'],
          ['ZMB', 'Zambia'],
          ['ZWE', 'Zimbabwe'],
          ['ALA', 'Åland Islands'],
        ].map(function (c) {
          return { iso3: c[0], name: c[1] };
        }),
      );
    if (path === '/geo/layer-countries')
      return ok(
        [
          ['ARE', 'UAE'],
          ['SRB', 'Serbia'],
          ['MAR', 'Morocco'],
          ['MRT', 'Mauritania'],
          ['ETH', 'Ethiopia'],
          ['SAU', 'Saudi Arabia'],
          ['TZA', 'Tanzania'],
          ['SOM', 'Somalia'],
          ['SLE', 'Sierra Leone'],
        ].map(function (c, i) {
          return { code: i < 8 ? i + 1 : 10, iso3: c[0], name: c[1] };
        }),
      );
    if (path === '/countries') return ok(countries.map(zoneView));
    if (path === '/geo/zones' && method === 'GET')
      return ok(
        countries.map(zoneView).map(function (z) {
          var fs = zoneFieldsOf(z.id);
          return {
            id: z.id,
            zoneCode: z.zoneCode,
            zoneName: z.zoneName,
            label: z.zoneName || z.zoneCode,
            legacyZoneId: z.legacyZoneId,
            nameSource: z.nameSource,
            reviewStatus: z.reviewStatus,
            suggestion: z.suggestion,
            country: z.countryIso3 ? { iso3: z.countryIso3, name: z.countryName } : null,
            admin1: z.admin1
              ? { name: z.admin1, code: z.admin1Code, source: z.admin1Code ? 'geoboundaries' : null }
              : null,
            admin2: z.admin2
              ? { name: z.admin2, source: z.admin2Source === 'gb' ? 'geoboundaries' : z.admin2Source }
              : null,
            admin3: z.admin3 ? { name: z.admin3, source: 'osm' } : null,
            adminNone: z.adminNone || [],
            admin2Parts: ZONE_ADM2_PARTS[z.zoneCode]
              ? ZONE_ADM2_PARTS[z.zoneCode].map(function (p) {
                  return { name: p[0], count: p[1] };
                })
              : null,
            sites: sites.filter(function (x) {
              return x.countryId === z.id;
            }).length,
            locations: fs.length,
          };
        }),
      );
    if (path === '/geo/zones/suggest-names' && method === 'POST') {
      var zst = zrd(ZK),
        nlook = 0;
      countries.forEach(function (c) {
        var v = zoneView(c);
        if (v.suggestion) {
          nlook++;
          zst[c.id] = Object.assign(zst[c.id] || {}, { suggested: true });
        }
      });
      zwr(ZK, zst);
      return ok({ looked: nlook, results: [] });
    }
    if (path === '/geo/zones/approve' && method === 'POST') {
      var zb = reqBody;
      try {
        if (typeof zb === 'string') zb = JSON.parse(zb);
      } catch (e) {
        zb = {};
      }
      var zs2 = zrd(ZK),
        res = { approved: 0, skipped: [] };
      (zb.zoneIds || []).forEach(function (id) {
        var c = countries.filter(function (x) {
          return x.id === id;
        })[0];
        if (!c) {
          res.skipped.push({ id: id, reason: 'not found' });
          return;
        }
        var v = zoneView(c);
        if (v.nameSource === 'edited') {
          zs2[id] = Object.assign(zs2[id] || {}, { reviewStatus: 'approved' });
          res.approved++;
          return;
        }
        if (!v.suggestion || !v.suggestion.name) {
          res.skipped.push({ id: id, reason: 'no suggested name — type one with Edit' });
          return;
        }
        var clash = countries.some(function (o) {
          if (o.id === id) return false;
          var w = Object.assign(zoneView(o), zs2[o.id] ? { zoneName: zs2[o.id].zoneName || zoneView(o).zoneName } : {});
          return (
            w.zoneName &&
            w.zoneName.toLowerCase() === v.suggestion.name.toLowerCase() &&
            w.countryIso3 === v.countryIso3 &&
            (w.admin1 || '') === (v.suggestion.admin1 || '') &&
            (w.admin2 || '') === (v.suggestion.admin2 || '')
          );
        });
        if (clash) {
          res.skipped.push({
            id: id,
            reason:
              'Another zone in the same area is already called "' +
              v.suggestion.name +
              '". Edit the name to tell them apart.',
          });
          return;
        }
        zs2[id] = Object.assign(zs2[id] || {}, {
          zoneName: v.suggestion.name,
          admin1: v.suggestion.admin1,
          admin2: v.suggestion.admin2,
          nameSource: 'auto',
          reviewStatus: 'approved',
        });
        res.approved++;
      });
      zwr(ZK, zs2);
      return ok(res);
    }
    if (path === '/geo/zones/admin-from-boundaries' && method === 'POST') {
      var zs4 = zrd(ZK);
      countries.forEach(function (c) {
        if (zs4[c.id]) {
          delete zs4[c.id].admin1;
          delete zs4[c.id].admin2;
          delete zs4[c.id].admin3;
        }
      });
      zwr(ZK, zs4);
      return ok({
        countries: ['ARE', 'MAR', 'MRT', 'SRB'],
        shapes: {
          ARE: { ADM1: 7 },
          MAR: { ADM1: 12, ADM2: 75 },
          MRT: { ADM1: 13, ADM2: 57 },
          SRB: { ADM1: 25, ADM2: 145 },
        },
        zones: countries.length,
        updated: countries.length,
        skipped: [],
        osmUnavailable: [],
      });
    }
    var zpm = path.match(/^\/geo\/zones\/([^/]+)$/);
    if (zpm && method === 'PATCH') {
      var eb = reqBody;
      try {
        if (typeof eb === 'string') eb = JSON.parse(eb);
      } catch (e) {
        eb = {};
      }
      var zs3 = zrd(ZK);
      var nm = String(eb.zoneName || '').trim();
      if (!nm)
        return new Response(JSON.stringify({ success: false, error: { message: 'Type a zone name' } }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      zs3[zpm[1]] = Object.assign(zs3[zpm[1]] || {}, {
        zoneName: nm,
        admin1: eb.admin1 || null,
        admin2: eb.admin1 ? eb.admin2 || null : null,
        admin3: eb.admin1 ? eb.admin3 || null : null,
        nameSource: 'edited',
        reviewStatus: 'approved',
      });
      zwr(ZK, zs3);
      var zc0 = countries.filter(function (x) {
        return x.id === zpm[1];
      })[0];
      return ok(zc0 ? zoneView(zc0) : null);
    }
    var zfm = path.match(/^\/assignments\/zones\/([^/]+)\/fields$/);
    if (zfm) {
      var asg = zrd(FK),
        fs2 = zoneFieldsOf(zfm[1]);
      fs2.forEach(function (f) {
        f.assignedTo = Object.keys(asg)
          .filter(function (u) {
            return (asg[u] || []).indexOf(f.id) >= 0;
          })
          .map(function (u) {
            return {
              userId: u,
              name:
                (
                  DEMO_STAFF.filter(function (x) {
                    return x.id === u;
                  })[0] || {}
                ).name || 'User',
            };
          });
      });
      return ok(fs2);
    }
    var uzm = path.match(/^\/assignments\/users\/([^/]+)\/zones\/([^/]+)\/locations$/);
    if (uzm && method === 'PUT') {
      var ub = reqBody;
      try {
        if (typeof ub === 'string') ub = JSON.parse(ub);
      } catch (e) {
        ub = {};
      }
      var al = zrd(FK),
        inz = zoneFieldsOf(uzm[2]).map(function (f) {
          return f.id;
        });
      var keep = (al[uzm[1]] || []).filter(function (id) {
        return inz.indexOf(id) < 0;
      });
      var mine = (ub.fieldIds || []).filter(function (id) {
        return inz.indexOf(id) >= 0;
      });
      var before = (al[uzm[1]] || []).filter(function (id) {
        return inz.indexOf(id) >= 0;
      });
      al[uzm[1]] = keep.concat(mine);
      zwr(FK, al);
      return ok({
        fieldIds: mine,
        added: mine.filter(function (x) {
          return before.indexOf(x) < 0;
        }).length,
        removed: before.filter(function (x) {
          return mine.indexOf(x) < 0;
        }).length,
      });
    }
    var uzz = path.match(/^\/assignments\/users\/([^/]+)\/zones(?:\/([^/]+))?$/);
    if (uzz) {
      var ZAK = 'agro_demo_userzones_v1',
        zas = zrd(ZAK),
        mine0 = zas[uzz[1]] || [];
      if (method === 'POST') {
        var zb2 = reqBody;
        try {
          if (typeof zb2 === 'string') zb2 = JSON.parse(zb2);
        } catch (e) {
          zb2 = {};
        }
        var cid0 = zb2.countryId || zb2.zoneId;
        if (cid0 && mine0.indexOf(cid0) < 0) mine0.push(cid0);
        zas[uzz[1]] = mine0;
        zwr(ZAK, zas);
        return ok({ countryId: cid0 });
      }
      if (method === 'DELETE' && uzz[2]) {
        zas[uzz[1]] = mine0.filter(function (x) {
          return x !== uzz[2];
        });
        zwr(ZAK, zas);
        return ok({});
      }
      return ok(
        mine0.map(function (id) {
          var c = countries.filter(function (x) {
            return x.id === id;
          })[0];
          var v = c ? zoneView(c) : null;
          return { countryId: id, countryName: v ? v.zoneName || v.zoneCode : id, countryCode: v ? v.zoneCode : '' };
        }),
      );
    }
    var ucm = path.match(/^\/assignments\/users\/([^/]+)\/countries$/);
    if (ucm) {
      var CK = 'agro_demo_usercountries_v1',
        ucs = zrd(CK);
      if (method === 'PUT') {
        var cb = reqBody;
        try {
          if (typeof cb === 'string') cb = JSON.parse(cb);
        } catch (e) {
          cb = {};
        }
        ucs[ucm[1]] = (cb.countries || []).map(function (x) {
          return String(x).toUpperCase();
        });
        zwr(CK, ucs);
        return ok({ countries: ucs[ucm[1]] });
      }
      return ok(
        (ucs[ucm[1]] || []).map(function (i) {
          return { iso3: i, name: CNAME[i] || i };
        }),
      );
    }
    if (path === '/assignments/assignable-users') return ok(DEMO_STAFF);
    var ulm = path.match(/^\/assignments\/users\/([^/]+)\/locations$/);
    if (ulm) {
      var ulk = 'agro_demo_userloc_v1',
        ul = {};
      try {
        ul = JSON.parse(localStorage.getItem(ulk) || '{}') || {};
      } catch (e) {}
      if (method === 'PUT') {
        var ub2 = reqBody;
        try {
          if (typeof ub2 === 'string') ub2 = JSON.parse(ub2);
        } catch (e) {
          ub2 = {};
        }
        ul[ulm[1]] = (ub2 && ub2.fieldIds) || [];
        try {
          localStorage.setItem(ulk, JSON.stringify(ul));
        } catch (e) {}
        return ok({ fieldIds: ul[ulm[1]] });
      }
      return ok(
        (ul[ulm[1]] || []).map(function (id) {
          return { fieldId: id };
        }),
      );
    }
    /* Plan & usage (demo): Enterprise, like every organization that existed before plans; usage counted from the demo farm. */
    if (path === '/organization/plan' || path === '/organization/plan/billing') {
      var pst;
      try {
        pst = JSON.parse(localStorage.getItem('agro_demo_plan_v1') || 'null');
      } catch (e) {
        pst = null;
      }
      pst = pst || { billingEmail: null };
      if (path === '/organization/plan/billing' && method === 'PUT' && reqBody) {
        pst.billingEmail = reqBody.billingEmail || null;
        try {
          localStorage.setItem('agro_demo_plan_v1', JSON.stringify(pst));
        } catch (e) {}
      }
      var ED = [
        ['starter', 'Starter', 1, 25, 10, ['core']],
        ['professional', 'Professional', 3, 150, 50, ['core', 'gis', 'operations']],
        ['enterprise', 'Enterprise', null, null, null, ['core', 'gis', 'operations', 'remote_sensing', 'ai', 'api']],
        [
          'government',
          'Government & research',
          null,
          null,
          null,
          ['core', 'gis', 'operations', 'remote_sensing', 'ai', 'api'],
        ],
      ].map(function (e) {
        return { key: e[0], label: e[1], limits: { sites: e[2], fields: e[3], users: e[4] }, modules: e[5] };
      });
      return ok({
        plan: 'enterprise',
        label: 'Enterprise',
        limits: ED[2].limits,
        usage: { sites: sites.length, fields: fields.length, users: 12 },
        modules: ED[2].modules,
        renewsAt: '2027-01-01',
        billingEmail: pst.billingEmail,
        editions: ED,
      });
    }
    /* Board 48 in the demo: invitations are kept in this browser and not emailed (no mail server here);
       the screen shows each link to copy. Company domains are kept here too. */
    if (/^\/organization\/(invites(\/[^/]+)?|trusted-domains)$/.test(path)) {
      var IK = 'agro_demo_invites_v1',
        DK = 'agro_demo_domains_v1',
        rdj = function (k, d) {
          try {
            return JSON.parse(localStorage.getItem(k) || 'null') || d;
          } catch (e) {
            return d;
          }
        },
        wrj = function (k, v) {
          try {
            localStorage.setItem(k, JSON.stringify(v));
          } catch (e) {}
        };
      var inv = rdj(IK, []),
        dom = rdj(DK, []);
      if (path === '/organization/trusted-domains') {
        if (method === 'PUT') {
          var raw = (reqBody && reqBody.domains) || '';
          dom = (Array.isArray(raw) ? raw : String(raw).split(/[\s,;]+/))
            .map(function (d) {
              return String(d).trim().toLowerCase().replace(/^@/, '');
            })
            .filter(function (d) {
              return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d);
            });
          wrj(DK, dom);
        }
        return ok({ domains: dom });
      }
      if (method === 'DELETE') {
        var did = path.split('/').pop();
        inv = inv.filter(function (x) {
          return x.id !== did;
        });
        wrj(IK, inv);
        return ok({ cancelled: true });
      }
      if (method === 'POST') {
        var list = (reqBody && reqBody.emails && reqBody.emails.length ? reqBody.emails : [reqBody && reqBody.email])
          .map(function (e) {
            return String(e || '')
              .trim()
              .toLowerCase();
          })
          .filter(Boolean);
        var exp = new Date(Date.now() + 7 * 864e5).toISOString(),
          res = [];
        list.forEach(function (e) {
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
            res.push({ email: e, status: 'invalid' });
            return;
          }
          if (
            res.some(function (r) {
              return r.email === e;
            })
          )
            return;
          var id = 'inv' + Date.now() + Math.floor(Math.random() * 1e4);
          inv.unshift({
            id: id,
            email: e,
            role: reqBody.role,
            expiresAt: exp,
            createdAt: new Date().toISOString(),
            expired: false,
          });
          res.push({
            email: e,
            status: 'link_only',
            outsideDomain: dom.length > 0 && dom.indexOf(e.split('@')[1]) < 0,
            registerUrl: location.href.split('#')[0] + '#/register?invite=demo-' + id,
            expiresAt: exp,
          });
        });
        wrj(IK, inv);
        return ok({ results: res });
      }
      return ok(inv);
    }
    if (path === '/organization') {
      var orgSt;
      try {
        orgSt = JSON.parse(localStorage.getItem('agro_demo_org_v1') || 'null');
      } catch (e) {
        orgSt = null;
      }
      orgSt = orgSt || { id: 'org1', name: 'Al Maha Farm', settings: { default_site: 'c7s1' } };
      if (method === 'PUT' && reqBody) {
        if (reqBody.name) orgSt.name = String(reqBody.name).slice(0, 120);
        if (reqBody.settings && typeof reqBody.settings === 'object')
          orgSt.settings = Object.assign({}, orgSt.settings, reqBody.settings);
        try {
          localStorage.setItem('agro_demo_org_v1', JSON.stringify(orgSt));
        } catch (e) {}
      }
      return ok(orgSt);
    }
    if (path === '/gis/arcgis/connections') {
      if (
        method === 'GET' &&
        !CONN.some(function (c) {
          return c.id === 'layer77';
        })
      )
        CONN.push({
          id: 'layer77',
          name: 'Plantation_Product',
          source_url:
            'https://services1.arcgis.com/jz3ndhbYV5K9NwI8/arcgis/rest/services/Plantation_Product/FeatureServer',
          layer_index: 77,
          attribute_mapping: {},
          sync_status: 'synced',
          linked_features: 0,
          synced_features: 0,
        });
      if (method === 'POST') {
        var c = {
          id: 'layer1',
          name: REPORT.layer.name,
          source_url: ((reqBody && reqBody.url) || '').replace(/\/\d+\/?$/, ''),
          layer_index: 21,
          attribute_mapping: (reqBody && reqBody.mapping) || REPORT.mapping,
          sync_status: 'synced',
          linked_features: 0,
          synced_features: 0,
          created: !CONN.filter(function (x) {
            return x.id !== 'layer77';
          }).length,
        };
        if (reqBody && reqBody.inspection) c.inspection = reqBody.inspection;
        else if (CONN[0] && CONN[0].inspection) c.inspection = CONN[0].inspection;
        var prev = CONN.filter(function (x) {
          return x.id === c.id;
        })[0];
        if (prev) {
          c.linked_features = prev.linked_features;
          c.synced_features = prev.synced_features;
          c.last_synced_at = prev.last_synced_at;
        }
        CONN = [c].concat(
          CONN.filter(function (x) {
            return x.id === 'layer77';
          }),
        );
        gisSave();
        return ok(c);
      }
      return ok(CONN);
    }
    // Board 142 C: season numbers typed by hand (demo copy of addSeasonNumbers in plantations.service.ts).
    if (path === '/plantations/season' && method === 'POST') {
      demoPlantList();
      var own = window.__demoPlant,
        gen = demoSeasonPlant(),
        outS = [],
        now = new Date().toISOString().slice(0, 16).replace('T', ' ');
      ((reqBody && reqBody.rows) || []).forEach(function (r, i) {
        var loc = String(r.locationId || '').trim(),
          code = String(r.plantationCode || '').trim(),
          day = String(r.openedOn || '').slice(0, 10),
          K = loc.toUpperCase();
        var base = { row: i + 1, locationId: loc, plantationCode: code };
        var mine = own
          .concat(
            gen.filter(function (g) {
              return own.every(function (o) {
                return String(o.location_id).toUpperCase() !== String(g.location_id).toUpperCase();
              });
            }),
          )
          .filter(function (p) {
            return String(p.location_id || '').toUpperCase() === K;
          });
        if (!loc || !code || !day) {
          outS.push(
            Object.assign(base, { result: 'refused', reason: 'Location_ID, number and season start are needed' }),
          );
          return;
        }
        if (
          mine.some(function (p) {
            return String(p.plantation_code).toUpperCase() === code.toUpperCase();
          })
        ) {
          outS.push(Object.assign(base, { result: 'refused', reason: code + ' was already used on ' + loc }));
          return;
        }
        var later = mine.filter(function (p) {
          return p.opened_on && p.opened_on >= day;
        })[0];
        if (later) {
          outS.push(
            Object.assign(base, {
              result: 'refused',
              reason: loc + ' already has ' + later.plantation_code + ' from this date or later',
            }),
          );
          return;
        }
        var closed = [],
          dm = new Date(day + 'T00:00:00Z');
        dm.setUTCDate(dm.getUTCDate() - 1);
        var prevDay = dm.toISOString().slice(0, 10);
        mine.forEach(function (p) {
          if (p.status === 'open' && (!p.opened_on || p.opened_on < day)) {
            if (own.indexOf(p) < 0) {
              p = Object.assign({}, p, { id: 'dpc' + Date.now() + i });
              own.push(p);
            }
            p.status = 'closed';
            p.closed_on = prevDay;
            closed.push(p.plantation_code);
          }
        });
        own.push({
          id: 'dpn' + Date.now() + i,
          plantation_code: code,
          location_id: loc,
          season: r.season || null,
          status: 'open',
          opened_on: day,
          closed_on: null,
          source: 'manual',
          create_date: now,
          created_by_name: 'Demo user',
          crop_id: r.cropId || null,
        });
        outS.push(Object.assign(base, { result: 'created', closed: closed }));
      });
      demoSeasonCache.n = -1;
      demoPlantSave();
      return ok(outS);
    }
    if (path.indexOf('/plantations') === 0) {
      // Demo plantation codes (sample data, labelled DEMO-): the real rules live in plantations.service.ts.
      demoPlantList();
      var PL = window.__demoPlant,
        ROLES = [
          ['locationId', 'Location ID', 1, ['Location_ID', 'Location ID', 'LocationID']],
          [
            'plantationCode',
            'Plantation code',
            1,
            ['Plantation_Product', 'Plantation_Code', 'Plantation Code', 'Code'],
          ],
          ['season', 'Season', 0, ['Season', 'Fiscal_Year', 'Year']],
          ['status', 'Status', 0, ['Status']],
          ['openedOn', 'Opened on', 0, ['Start_Date', 'Start Date', 'Open_Date', 'Creation_Date']],
          ['closedOn', 'Closed on', 0, ['End_Date', 'End Date', 'Closed_Date']],
          ['description', 'Description', 0, ['Description']],
          ['costCentre', 'Cost centre', 0, ['Cost_Centre', 'Cost Center', 'Cost Centre']],
          ['crop', 'Crop', 0, ['Crop', 'Crop_Type']],
          ['variety', 'Variety', 0, ['Variety']],
        ];
      if (path === '/plantations/summary') {
        var lk = CONN.filter(function (c) {
            return c.id !== 'layer77';
          })[0],
          ol = {};
        PL.forEach(function (p) {
          if (p.status === 'open' && p.location_id) ol[p.location_id] = 1;
        });
        return ok({
          locations: (lk && lk.linked_features) || 0,
          withOpenPlantation: lk && lk.linked_features ? Object.keys(ol).length : 0,
          codesWithoutLocation: lk && lk.linked_features ? 0 : PL.length,
          openPlantations: PL.filter(function (p) {
            return p.status === 'open';
          }).length,
        });
      }
      if (path === '/plantations/coverage')
        return ok(
          [
            ['Weather Log', 'سجل الطقس', 'weather_logs', 'records', 'field'],
            ['Biological Control', 'المكافحة الحيوية', 'bio_record_field_setup', 'records', 'field'],
            ['Biological Control Releases', 'إطلاقات المكافحة الحيوية', 'bio_control_releases', 'records', 'field'],
            ['Bumble Bee Box Inspections', 'فحص صناديق النحل', 'bumble_bee_box_inspections', 'records', 'field'],
            ['Bumble Bee Deployments', 'نشر النحل الطنان', 'bumble_bee_deployments', 'records', 'field'],
            ['Pesticide Applications', 'تطبيقات المبيدات', 'pesticide_applications', 'records', 'field'],
            ['Pesticide — Drench', 'المبيدات — سقاية', 'pesticide_applications', 'records', 'field'],
            [
              'Pesticide — Pivots (RC-109)',
              'المبيدات — المحاور (RC-109)',
              'pesticide_applications',
              'records',
              'field',
            ],
            ['Pesticide — Spray', 'المبيدات — رش', 'pesticide_applications', 'records', 'field'],
            ['Scouting Reports', 'تقارير الكشف', 'scouting_reports', 'records', 'field'],
            ['Spray Work Orders', 'أوامر عمل الرش', 'spray_work_orders', 'records', 'pick'],
            ['Spray Work Orders', 'أوامر عمل الرش', 'spray_work_order_items', 'lines', 'field'],
            ['EC/pH Entry', 'إدخال EC/pH', 'ecph_entries', 'records', 'field'],
            ['EC/pH Farm Plots', 'EC/pH قطع المزرعة', 'ecph_entries', 'records', 'field'],
            [
              'Fertilizer Application Records',
              'سجلات تطبيق الأسمدة',
              'fertilizer_application_records',
              'records',
              'field',
            ],
            ['Fertigation Entry', 'إدخال التسميد', 'fertigation_entries', 'records', 'field'],
            ['Harvest Entry', 'إدخال الحصاد', 'harvests', 'records', 'field'],
            ['Irrigation Entry', 'إدخال الري', 'irrigation_entries', 'records', 'field'],
            ['Irrigation Monthly Records', 'سجلات الري الشهرية', 'irrigation_records', 'records', 'field'],
            ['Pump Room — Electricity', 'غرفة المضخات — الكهرباء', 'pump_room_electricity', 'records', 'pick'],
            ['Pump Room — Fogger', 'غرفة المضخات — الضباب', 'pump_room_fogger', 'records', 'pick'],
            ['Pump Room — Water', 'غرفة المضخات — المياه', 'pump_room_water', 'records', 'pick'],
            ['Germination Record', 'سجل الإنبات', 'germination_records', 'records', 'pick'],
            ['Nursery Sowing', 'بذر المشتل', 'nursery_sowing_records', 'records', 'pick'],
            ['Open Field Seeding', 'زراعة الحقول المكشوفة', 'open_field_planting', 'records', 'field'],
            ['Plantation Closing', 'إغلاق الزراعة', 'plantation_closing_records', 'records', 'field'],
            ['Plantation Opening', 'فتح الزراعة', 'plantation_opening_records', 'records', 'field'],
            ['Planting & Transplant', 'الزراعة والشتل', 'planting_records', 'records', 'field'],
            ['Manpower Records', 'سجل القوى العاملة', 'manpower_records', 'records', 'pick'],
          ].map(function (r) {
            return {
              form: r[2],
              title: r[0],
              titleAr: r[1],
              table: r[2],
              part: r[3],
              link: r[4],
              stamped: true,
              records: 0,
              withLocation: 0,
              withPlantation: 0,
            };
          }),
        );
      if (path === '/plantations/roles')
        return ok(
          ROLES.map(function (r) {
            return { role: r[0], label: r[1], required: !!r[2] };
          }),
        );
      if (path === '/plantations/import/profile') return ok(window.__demoPlantProfile || null);
      var day = function (v) {
        if (v == null || v === '') return null;
        var d =
          typeof v === 'number'
            ? v > 1e10
              ? new Date(v)
              : new Date(Math.round((v - 25569) * 864e5))
            : new Date(String(v));
        return isNaN(d) ? null : d.toISOString().slice(0, 10);
      };
      var prev = function (rows, map) {
        var hd = Object.keys(rows[0] || {}),
          nm = function (x) {
            return String(x)
              .toLowerCase()
              .replace(/[\s_-]+/g, '');
          };
        if (!map || !Object.keys(map).length) {
          map = {};
          ROLES.forEach(function (r) {
            var h = hd.filter(function (x) {
              return r[3].map(nm).indexOf(nm(x)) >= 0;
            })[0];
            if (h) map[r[0]] = h;
          });
        }
        var out = [],
          probs = [],
          seen = {};
        rows.forEach(function (r, i) {
          var code = map.plantationCode && r[map.plantationCode] != null ? String(r[map.plantationCode]).trim() : '';
          if (!code) {
            probs.push({ row: i + 1, problem: 'no plantation code' });
            return;
          }
          if (seen[code.toUpperCase()]) {
            probs.push({ row: i + 1, problem: 'plantation code ' + code + ' repeats' });
            return;
          }
          seen[code.toUpperCase()] = 1;
          var loc = map.locationId && r[map.locationId] != null ? String(r[map.locationId]).trim() : null,
            o = day(map.openedOn && r[map.openedOn]),
            c = day(map.closedOn && r[map.closedOn]);
          var ex = PL.filter(function (p) {
            return p.plantation_code.toUpperCase() === code.toUpperCase();
          })[0];
          var act = ex
            ? ex.location_id && loc && ex.location_id.toUpperCase() !== loc.toUpperCase()
              ? 'conflict'
              : 'unchanged'
            : loc
              ? 'new'
              : 'unknown_location';
          var cp =
            act === 'new' && !c
              ? PL.filter(function (p) {
                  return p.status === 'open' && p.location_id === loc;
                }).map(function (p) {
                  return p.plantation_code;
                })
              : [];
          out.push({
            row: i + 1,
            plantationCode: code,
            locationId: loc,
            season: map.season ? r[map.season] : null,
            status: c ? 'closed' : 'open',
            openedOn: o,
            closedOn: c,
            action: act,
            closesPrevious: cp,
          });
        });
        var n = function (a) {
          return out.filter(function (x) {
            return x.action === a;
          }).length;
        };
        return {
          columnMap: map,
          headers: hd,
          problems: probs,
          rows: out,
          summary: {
            new: n('new'),
            update: 0,
            unchanged: n('unchanged'),
            conflict: n('conflict'),
            unknownLocation: n('unknown_location'),
            closesPrevious: out.reduce(function (t, x) {
              return t + x.closesPrevious.length;
            }, 0),
          },
        };
      };
      if (path === '/plantations/import/preview') return ok(prev(reqBody.rows || [], reqBody.columnMap));
      if (path === '/plantations/import') {
        var pv = prev(reqBody.rows || [], reqBody.columnMap),
          closed = [],
          cr = 0;
        if (reqBody.saveProfile) window.__demoPlantProfile = pv.columnMap;
        pv.rows.forEach(function (r) {
          if (r.action !== 'new') return;
          if (reqBody.closePrevious)
            PL.forEach(function (p) {
              if (r.closesPrevious.indexOf(p.plantation_code) >= 0 && p.status === 'open') {
                p.status = 'closed';
                p.closed_on = r.openedOn || new Date().toISOString().slice(0, 10);
                closed.push(p.plantation_code);
              }
            });
          PL.push({
            id: 'dp' + (PL.length + 1),
            plantation_code: r.plantationCode,
            location_id: r.locationId,
            season: r.season,
            status: r.status,
            opened_on: r.openedOn,
            closed_on: r.closedOn,
            source: 'sage',
          });
          cr++;
        });
        gisSave();
        return ok({
          created: cr,
          updated: 0,
          unchanged: pv.summary.unchanged,
          skipped: pv.summary.conflict + pv.summary.unknownLocation,
          closed: closed,
          problems: pv.problems.length,
        });
      }
      if (/^\/plantations\/layers\/[^/]+\/keys$/.test(path)) {
        var PF = [
          'OBJECTID',
          'Location_ID',
          'Plantation_Product',
          'Season',
          'Crop',
          'Variety',
          'Status',
          'Start_Date',
          'End_Date',
          'Cost_Centre',
          'Creation_Date',
          'Modified_Date',
          'GlobalID',
        ];
        if (method === 'PUT') {
          window.__demoPlantKeys = (reqBody && reqBody.mapping) || {};
          gisSave();
          return ok(window.__demoPlantKeys);
        }
        return ok({
          fields: PF,
          mapping: window.__demoPlantKeys || {
            locationId: 'Location_ID',
            plantationCode: 'Plantation_Product',
            season: 'Season',
            status: 'Status',
            openedOn: 'Start_Date',
            closedOn: 'End_Date',
            costCentre: 'Cost_Centre',
            crop: 'Crop',
            variety: 'Variety',
          },
          roles: ROLES.map(function (r) {
            return { role: r[0], label: r[1], required: !!r[2] };
          }),
        });
      }
      if (/^\/plantations\/layers\/[^/]+\/sync$/.test(path))
        return ok({ created: 0, updated: 0, unchanged: PL.length, skipped: 0, closed: [] });
      var lq = (url.split('?')[1] || '').match(/locationId=([^&]+)/),
        lid = lq ? decodeURIComponent(lq[1]).toUpperCase() : null;
      /* Demo only: a location asked for by a form gets one sample season (DEMO- code) so the automatic plantation shows. */
      if (
        lid &&
        !PL.some(function (p) {
          return String(p.location_id || '').toUpperCase() === lid;
        })
      ) {
        var hh = 0;
        for (var hi = 0; hi < lid.length; hi++) hh = (hh * 31 + lid.charCodeAt(hi)) % 9000;
        PL.push({
          id: 'dp' + (PL.length + 1),
          plantation_code: 'DEMO-2526-' + (1000 + hh),
          location_id: decodeURIComponent(lq[1]),
          season: '2025-26',
          status: 'open',
          opened_on: '2025-09-01',
          closed_on: null,
          source: 'sage',
        });
        gisSave();
      }
      var sq = (url.split('?')[1] || '').match(/status=(open|closed)/),
        on = (url.split('?')[1] || '').match(/on=(\d{4}-\d{2}-\d{2})/);
      PL = demoPlantList();
      return ok(
        PL.filter(function (p) {
          return (
            (!lid || String(p.location_id || '').toUpperCase() === lid) &&
            (!sq || p.status === sq[1]) &&
            (!on || ((!p.opened_on || p.opened_on <= on[1]) && (!p.closed_on || p.closed_on >= on[1])))
          );
        }),
      );
    }
    if (path === '/gis/arcgis/inspect') {
      REPORT.url = (reqBody && reqBody.url) || '';
      if (reqBody && reqBody.mapping)
        for (var m in reqBody.mapping) if (reqBody.mapping[m]) REPORT.mapping[m] = reqBody.mapping[m];
      return ok(REPORT);
    }
    if (/^\/gis\/layers\/[^/]+\/sync$/.test(path)) return ok({ added: 412, updated: 0, removed: 0 });
    if (/^\/gis\/layers\/[^/]+\/auto-link$/.test(path)) {
      if (CONN[0]) {
        CONN[0].linked_features = 410;
        CONN[0].synced_features = 412;
        CONN[0].last_synced_at = new Date().toISOString();
      }
      gisSave();
      return ok({ linked: 410, created: 39, skipped: 2 });
    }
    if (path === '/gis/arcgis/link-issues')
      return ok([
        { issue: 'duplicate_feature_keys', zone_id: 'DB', farm_code: 'DB-GH-07', occurrences: 2 },
        { issue: 'feature_not_linked', zone_id: 'KE', farm_code: 'KE-PV-02', occurrences: 1 },
      ]);
    if (path === '/gis/sites/forms') {
      var sz = (q.zone_id || '').toUpperCase(),
        ss = (q.site_code || '').toUpperCase();
      return ok({
        key: sz + '|' + ss,
        site: { site_id: 'c7s1', site_name: 'Site ' + ss, zone_code: sz, zone_name: sz },
        field_count: 9,
        fields: [],
        forms: [
          {
            form_id: '7c774b7b-8363-5887-b013-736ed63651b8',
            form_key: 'harvest.entry',
            title_en: 'Harvest Entry',
            title_ar: 'إدخال الحصاد',
            record_count: 42,
          },
          {
            form_id: '3f2e6c1d-0a9b-5c4d-8e7f-1a2b3c4d5e6f',
            form_key: 'ipm.pesticide_spray',
            title_en: 'Pesticide — Spray',
            title_ar: 'المبيدات — رش',
            record_count: 17,
          },
          {
            form_id: '0b7d1c2e-6f3a-5b4c-9d8e-2f1a0b9c8d7e',
            form_key: 'ecph.entry',
            title_en: 'EC/pH Entry',
            title_ar: 'إدخال EC/pH',
            record_count: 63,
          },
        ],
      });
    }
    // Demo-only: the forms list (Layer › Pop-ups › Related records, design 29 A/B).
    if (path === '/forms' && method === 'GET')
      return ok([
        {
          form_id: '7c774b7b-8363-5887-b013-736ed63651b8',
          form_key: 'harvest.entry',
          title_en: 'Harvest Entry',
          title_ar: 'إدخال الحصاد',
          status: 'active',
          record_count: 1284,
        },
        {
          form_id: '3f2e6c1d-0a9b-5c4d-8e7f-1a2b3c4d5e6f',
          form_key: 'ipm.pesticide_spray',
          title_en: 'Pesticide — Spray',
          title_ar: 'المبيدات — رش',
          status: 'active',
          record_count: 312,
        },
        {
          form_id: '0b7d1c2e-6f3a-5b4c-9d8e-2f1a0b9c8d7e',
          form_key: 'ecph.entry',
          title_en: 'EC/pH Entry',
          title_ar: 'إدخال EC/pH',
          status: 'active',
          record_count: 2046,
        },
        {
          form_id: 'demo-irrigation.entry',
          form_key: 'irrigation.entry',
          title_en: 'Irrigation Entry',
          title_ar: 'إدخال الري',
          status: 'active',
          record_count: 930,
        },
      ]);
    // Demo-only: one record with a photo (map pop-up › Photos).
    var frm = method === 'GET' && path.match(/^\/forms\/records\/([^/]+)$/);
    if (frm)
      return ok({
        form: {},
        record: { record_id: decodeURIComponent(frm[1]) },
        values: {},
        lines: {},
        photos: {},
        comments: [],
        attachments: [
          { attachment_id: 'p1', original_name: 'field.jpg', mime_type: 'image/jpeg', url: 'login-field.jpg' },
        ],
      });
    var fdm = method === 'GET' && path.match(/^\/forms\/([^/]+)$/);
    if (fdm) {
      var FK =
        {
          'harvest.entry': ['total_quantity', 'grade', 'boxes', 'crop', 'notes', 'recorded_by'],
          'ipm.pesticide_spray': ['product_name', 'dosage', 'cost', 'target_pest', 'notes'],
          'ecph.entry': ['ec_in', 'ec_out', 'ph_in', 'ph_out', 'drain_percent'],
          'irrigation.entry': ['water_m3', 'cycles', 'duration_min', 'notes'],
        }[decodeURIComponent(fdm[1])] || [];
      return ok({
        form_key: decodeURIComponent(fdm[1]),
        fields: FK.map(function (k, i) {
          return { table_name: 't', role: 'records', field_key: k, data_type: 'text', ordinal_position: i + 1 };
        }),
      });
    }
    // Sample crop rotation for the demo: three plantings per field over two seasons (labelled DEMO-).
    if (path === '/crop-history/gaps' && method === 'GET') return ok([]);
    if (path === '/crop-history' && method === 'GET') {
      var CR = [
        ['Tomato', 'Cherry'],
        ['Cucumber', 'Beit Alpha'],
        ['Pepper', 'Bell'],
        ['Lettuce', 'Iceberg'],
        ['Melon', 'Galia'],
        ['Beans', 'Green'],
        ['Eggplant', 'Black'],
        ['Zucchini', 'Green'],
        ['Strawberry', 'Festival'],
      ];
      var hs = function (t) {
        var h = 0;
        for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0;
        return h;
      };
      var aSite = {};
      areas.forEach(function (a) {
        aSite[a.id] = a.siteId || a.site_id;
      });
      var fsel = fields
        .filter(function (f) {
          return !q.site_id || aSite[f.farmAreaId || f.farm_area_id] === q.site_id;
        })
        .slice(0, q.site_id ? 400 : 300);
      var today = new Date(),
        y0 = today.getMonth() >= 8 ? today.getFullYear() : today.getFullYear() - 1,
        d = function (y, m, dd) {
          return new Date(Date.UTC(y, m, dd)).toISOString().slice(0, 10);
        };
      var OCR = [
        ['Rhodes grass', 'Callide'],
        ['Alfalfa', 'CUF 101'],
      ];
      var out = [];
      fsel.forEach(function (f, fi) {
        var h = hs(String(f.id));
        var tc = fieldTypeCode(f),
          open = tc === 'PV' || tc === 'FP',
          uae =
            String(f.location_id || f.locationId || '')
              .toUpperCase()
              .indexOf('AE') === 0;
        if (open && !uae) return;
        if (tc === 'DF') return;
        var L = open ? OCR : CR,
          n = L.length;
        var a = L[h % n],
          b = L[(h >>> 3) % n],
          c = L[(h >>> 6) % n];
        var p1s = d(y0 - 1, 8, 1 + (h % 20)),
          p1e = d(y0, 1 + (h % 2), 10 + (h % 15)),
          p2s = d(y0, 2 + (h % 2), 1 + (h % 10)),
          p2e = d(y0, 6 + (h % 2), 5 + (h % 20)),
          p3s = d(y0, 8, 5 + (h % 25));
        var cur = h % 10 < 7,
          p3e = cur ? null : d(y0, 11, 1 + (h % 20));
        [
          [a, p1s, p1e],
          [b, p2s, p2e],
          [c, p3s, p3e],
        ].forEach(function (x, k) {
          out.push({
            id: 'ch-' + f.id + '-' + k,
            field_id: f.id,
            field_name: f.name,
            location_id: f.locationId || f.location_id || null,
            site_id: aSite[f.farmAreaId || f.farm_area_id],
            crop_name: x[0][0],
            variety_name: x[0][1],
            start_date: x[1],
            end_date: x[2],
            plantation_id:
              'DEMO-' +
              String(y0 - 1 + (k === 2 ? 1 : 0)).slice(2) +
              String(y0 + (k === 2 ? 1 : 0)).slice(2) +
              '-' +
              (1000 + fi),
            cycle_count: 1,
          });
        });
      });
      return ok(out);
    }
    // Sample flags and webhooks for the demo (a generic record has no key or address).
    if (path === '/feature-flags')
      return ok(
        [
          ['offline_queue', 'Save entries offline and send them when back online', true, 'all'],
          ['satellite_ndvi', 'Satellite indices on the map', true, 'all'],
          ['ai_assistant', 'The AI assistant panel', true, 'all'],
          ['spray_calendar', 'Spray calendar for team leaders', true, 'team_leader'],
          ['yield_predictions', 'Yield predictions (trial)', false, 'admin'],
        ].map(function (a, i) {
          return {
            id: 'ff' + (i + 1),
            key: a[0],
            description: a[1],
            enabled: a[2],
            roles: a[3] === 'all' ? [] : [a[3]],
            created_at: '2026-10-2' + i + 'T08:00:00Z',
          };
        }),
      );
    if (path === '/webhooks')
      return ok(
        [
          ['https://hooks.example.com/agro/harvest', ['harvest.created']],
          ['https://hooks.example.com/agro/phi', ['phi.alert', 'spray.approved']],
        ].map(function (a, i) {
          return {
            id: 'wh' + (i + 1),
            url: a[0],
            events: a[1],
            is_active: true,
            status: 'active',
            created_at: '2026-10-2' + i + 'T08:00:00Z',
          };
        }),
      );
    if (path === '/gis/features/forms') {
      var z = (q.zone_id || 'MH').toUpperCase(),
        code = (q.farm_code || 'MH-GH-01').toUpperCase();
      return ok({
        features: [{ feature_id: 'g1', global_id: '{9F1C-DEMO}', zone_id: z, farm_code: code }],
        fields: [
          {
            field_id: 'c7s1a0f1',
            field_name: code,
            zone_code: z,
            site_name: 'Site 1',
            farm_area_name: 'Greenhouse',
            gis_link_key: z + '|' + code,
          },
        ],
        forms: [
          {
            form_id: '7c774b7b-8363-5887-b013-736ed63651b8',
            form_key: 'harvest.entry',
            title_en: 'Harvest Entry',
            title_ar: 'إدخال الحصاد',
            record_count: 3,
            records: ROWS.slice(0, 3).map(function (r) {
              return {
                record_id: '6a' + r.id + '0000-0000-4000-8000-000000000000'.slice(0, 0) + r.id,
                record_date: r.date,
                values: { date: r.date, total_quantity: r.quantity, notes: r.notes },
              };
            }),
          },
          {
            form_id: '3f2e6c1d-0a9b-5c4d-8e7f-1a2b3c4d5e6f',
            form_key: 'ipm.pesticide_spray',
            title_en: 'Pesticide — Spray',
            title_ar: 'المبيدات — رش',
            record_count: 2,
            records: ROWS.slice(0, 2).map(function (r) {
              return {
                record_id: r.id,
                record_date: r.application_date,
                values: { product_name: r.product_name, dosage: r.dosage, cost: r.cost },
              };
            }),
          },
        ],
      });
    }
    return { success: true, data: ROWS, pagination: { total: ROWS.length, page: 1, limit: 50 } };
  }
  var isApi = function (u) {
    return /\/api\/v1\//.test(u);
  };
  var of = window.fetch;
  /* The structures layer is public, so the demo reads the real polygons straight
     from ArcGIS (read-only queries) and decodes its coded values. Offline, or if
     the service does not answer, the built-in sample polygons are used instead. */
  var LIVE_LAYER =
    'https://services1.arcgis.com/jz3ndhbYV5K9NwI8/arcgis/rest/services/Agro_Structures/FeatureServer/21';
  var LIVE = null,
    META = null;
  var DEMO_META = { name: 'Agro_Structures', drawingInfo: null, fields: [], types: [] };
  var j = function (u) {
    return of(u).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  };
  function race(p, ms) {
    return Promise.race([
      p,
      new Promise(function (_, rej) {
        setTimeout(function () {
          rej(new Error('timeout'));
        }, ms);
      }),
    ]);
  }
  function liveMeta() {
    if (META) return META;
    META = race(j(LIVE_LAYER + '?f=json'), 12000)
      .then(function (m) {
        if (!m || m.error) throw new Error('meta');
        return {
          name: m.name,
          geometryType: m.geometryType,
          objectIdField: m.objectIdField || 'OBJECTID',
          maxRecordCount: m.maxRecordCount,
          drawingInfo:
            m.drawingInfo && m.drawingInfo.renderer
              ? { renderer: m.drawingInfo.renderer, transparency: Number(m.drawingInfo.transparency) || 0 }
              : null,
          typeIdField: m.typeIdField || null,
          types: (m.types || []).map(function (t) {
            return { id: t.id, name: t.name };
          }),
          fields: (m.fields || []).map(function (f) {
            return {
              name: f.name,
              alias: f.alias || f.name,
              type: f.type,
              domain:
                f.domain && f.domain.codedValues
                  ? f.domain.codedValues.map(function (c) {
                      return { code: c.code, name: c.name };
                    })
                  : null,
            };
          }),
        };
      })
      .catch(function () {
        /* Not reachable from here (e.g. inside a page that may not call ArcGIS): the copy shipped with the app. */
        return of('./agro_structures.meta.json')
          .then(function (r) {
            if (!r.ok) throw new Error('no copy');
            return r.json();
          })
          .catch(function () {
            META = null;
            return null;
          });
      });
    return META;
  }
  /* Raw values are kept (the layer's renderer matches on its codes); labels are decoded on screen. */
  function liveLayer() {
    if (LIVE) return LIVE;
    var all = [];
    function page(off) {
      return j(
        LIVE_LAYER +
          '/query?where=1%3D1&outFields=*&outSR=4326&f=geojson&resultOffset=' +
          off +
          '&resultRecordCount=2000',
      ).then(function (fc) {
        var fs = (fc && fc.features) || [];
        all = all.concat(fs);
        var more = fc && (fc.exceededTransferLimit || (fc.properties && fc.properties.exceededTransferLimit));
        return more && fs.length && off < 50000 ? page(off + fs.length) : all;
      });
    }
    LIVE = race(page(0), 30000)
      .then(function (fs) {
        if (!fs.length) throw new Error('empty');
        fs.forEach(function (f, i) {
          if (f.id === undefined) f.id = (f.properties && f.properties.OBJECTID) || i;
        });
        return { type: 'FeatureCollection', features: fs, _live: true };
      })
      .catch(function () {
        /* The copy of the real layer shipped with the app (read from ArcGIS on the date in its name), else the samples. */
        return of('./agro_structures.geojson')
          .then(function (r) {
            if (!r.ok) throw new Error('no copy');
            return r.json();
          })
          .then(function (fc) {
            if (!fc || !(fc.features || []).length) throw new Error('empty');
            fc.features.forEach(function (f, i) {
              if (f.id === undefined) f.id = (f.properties && f.properties.OBJECTID) || i;
            });
            fc._snapshot = true;
            return fc;
          })
          .catch(function () {
            LIVE = null;
            return EMPTYFC;
          });
      });
    return LIVE;
  }
  /* Speed: pages never wait for the network. The copy shipped with the app answers at once;
     the live read runs in the background and is used from the next request once it has arrived. */
  var COPY = null,
    LIVE_OK = false,
    COPY_META = null;
  function copyLayer() {
    if (COPY) return COPY;
    COPY = of('./agro_structures.geojson')
      .then(function (r) {
        if (!r.ok) throw new Error('no copy');
        return r.json();
      })
      .then(function (fc) {
        if (!fc || !(fc.features || []).length) throw new Error('empty');
        fc.features.forEach(function (f, i) {
          if (f.id === undefined) f.id = (f.properties && f.properties.OBJECTID) || i;
          /* The shipped copy carries each feature's real Location_ID (joined by GlobalID from the live layer, 21 Dec 2026). */
        });
        fc._snapshot = true;
        return fc;
      })
      .catch(function (e) {
        COPY = null;
        throw e;
      });
    return COPY;
  }
  function copyMeta() {
    if (!COPY_META)
      COPY_META = of('./agro_structures.meta.json')
        .then(function (r) {
          if (!r.ok) throw new Error('no copy');
          return r.json();
        })
        .catch(function () {
          COPY_META = null;
          return null;
        });
    return COPY_META;
  }
  function fastLayer() {
    if (LIVE_OK) return LIVE;
    var bg = function () {
      liveLayer().then(function (fc) {
        if (fc && fc._live) LIVE_OK = true;
      });
    };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(bg, { timeout: 4000 });
    else setTimeout(bg, 1500);
    return copyLayer().catch(function () {
      return liveLayer();
    });
  }
  function jsonRes(x) {
    return new Response(JSON.stringify(x), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }

  /* Satellite imagery on this device (demo / APK have no server). The
     configuration ID is typed by the user in Settings → API keys → Satellite
     imagery and kept only in this device's storage — never in the app code.
     Tiles then come straight from Sentinel Hub (or Copernicus Data Space) with
     the same index scripts the server uses. */
  var SAT_KEY = 'agro_device_sentinel';
  var SAT_URL = {
    'sentinel-hub': 'https://services.sentinel-hub.com/ogc/',
    copernicus: 'https://sh.dataspace.copernicus.eu/ogc/',
  };
  /* With the demo proxy (worker/demo-proxy) the page carries no keys: weather and satellite go through it. */
  var PROXY = String(window.__AGRO_DEMO_PROXY__ || '').replace(/\/+$/, '');
  var PROXY_ID = '00000000-0000-4000-8000-000000000000';
  if (PROXY) SAT_URL.proxy = PROXY + '/sh/';
  function viaProxy(u) {
    if (!PROXY || String(u).indexOf('appid=proxy') < 0) return u;
    return String(u)
      .replace(/[?&]appid=proxy/, '')
      .replace('https://api.openweathermap.org/', PROXY + '/owm/')
      .replace('https://tile.openweathermap.org/map/', PROXY + '/owm-tile/');
  }
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  /* Indices, colours, value ranges and scripts come from the server's one definition
     (backend/src/services/satelliteIndices.ts), generated into SATCAT at build time. */
  var IDX = {};
  SATCAT.forEach(function (c) {
    IDX[c.key] = { rgb: c.visual || null, b: c.bands, e: c.expr, rr: c.rawRange || [-1, 1], viz: c.viz, raw: c.raw };
  });
  function vizScript(key) {
    return (IDX[key] || IDX.TRUE_COLOR).viz;
  }
  /* The index value itself (RAW=1), coloured in the browser: 16 bits over the index's own range, as the server does. */
  function rawScript(key) {
    return IDX[key].raw;
  }
  function b64(t) {
    return btoa(unescape(encodeURIComponent(t)));
  }
  /* Organisation keys built into this site at publish time (GitHub secrets); never in the code. */
  var ORG_KEYS =
    window.__AGRO_DEMO_KEYS__ ||
    (PROXY
      ? { owm: 'proxy', sat: PROXY_ID, satService: 'proxy', satLayer: window.__AGRO_DEMO_PROXY_LAYER__ || 'TRUE_COLOR' }
      : {});
  var OWM_KEY = 'agro_device_openweather';
  function owmKey() {
    try {
      return localStorage.getItem(OWM_KEY) || ORG_KEYS.owm || '';
    } catch (e) {
      return ORG_KEYS.owm || '';
    }
  }
  function satSaved() {
    try {
      var c = JSON.parse(localStorage.getItem(SAT_KEY) || 'null');
      return c && UUID.test(c.id) ? c : null;
    } catch (e) {
      return null;
    }
  }
  /* This device's configuration, else the organisation's built into the site: every device and browser has the
     satellite layer from its first load, without waiting for a check or typing an ID. */
  function satCfg() {
    var c = satSaved();
    if (c) return c;
    return ORG_KEYS.sat && UUID.test(ORG_KEYS.sat)
      ? {
          id: ORG_KEYS.sat,
          service: ORG_KEYS.satService || 'sentinel-hub',
          label: 'Organisation',
          layer: ORG_KEYS.satLayer || 'TRUE_COLOR',
        }
      : null;
  }
  function satTileUrl(u) {
    var c = satCfg();
    if (!c) return null;
    var p = {};
    (u.split('?')[1] || '').split('&').forEach(function (kv) {
      var a = kv.split('=');
      if (a[0]) p[decodeURIComponent(a[0]).toUpperCase()] = decodeURIComponent(a[1] || '');
    });
    var o = {
      SERVICE: 'WMS',
      REQUEST: 'GetMap',
      VERSION: '1.3.0',
      LAYERS: c.layer || 'TRUE_COLOR',
      STYLES: '',
      FORMAT: 'image/png',
      TRANSPARENT: 'true',
      WIDTH: p.WIDTH || '256',
      HEIGHT: p.HEIGHT || '256',
      BBOX: p.BBOX || '',
      CRS: p.CRS || p.SRS || 'EPSG:3857',
      SHOWLOGO: 'false',
      UPSAMPLING: 'BICUBIC',
      DOWNSAMPLING: 'BICUBIC',
      EVALSCRIPT: b64(
        p.RAW === '1' && IDX[p.INDEX] && !IDX[p.INDEX].rgb ? rawScript(p.INDEX) : vizScript(p.INDEX || 'TRUE_COLOR'),
      ),
    };
    if (p.TIME) o.TIME = p.TIME;
    if (p.MAXCC) o.MAXCC = p.MAXCC;
    if (p.GEOMETRY) o.GEOMETRY = p.GEOMETRY;
    if (p.PRIORITY) o.PRIORITY = p.PRIORITY;
    return (
      SAT_URL[c.service || 'sentinel-hub'] +
      'wms/' +
      c.id +
      '?' +
      Object.keys(o)
        .map(function (k) {
          return k + '=' + encodeURIComponent(o[k]);
        })
        .join('&')
    );
  }
  function satTest(id, service) {
    id = String(id || '').trim();
    if (id === 'USE_SAVED') {
      var cc = satCfg();
      id = cc ? cc.id : '';
    }
    if (!UUID.test(id))
      return Promise.resolve({
        success: false,
        message: 'The configuration ID must be a UUID (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)',
        layers: [],
        service: service,
      });
    var order =
      service === 'proxy'
        ? ['proxy']
        : service === 'copernicus'
          ? ['copernicus', 'sentinel-hub']
          : ['sentinel-hub', 'copernicus'];
    function tryOne(i, last) {
      if (i >= order.length)
        return {
          success: false,
          message: 'Could not read the configuration (' + last + ').',
          layers: [],
          service: service,
        };
      var svc = order[i];
      return of(SAT_URL[svc] + 'wms/' + id + '?SERVICE=WMS&REQUEST=GetCapabilities&VERSION=1.3.0')
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.text();
        })
        .then(function (x) {
          var re = /<Layer[^>]*>\s*<Name>([^<]+)<\/Name>\s*<Title>([^<]*)<\/Title>/g,
            m,
            ls = [];
          while ((m = re.exec(x))) ls.push({ id: m[1].trim(), title: (m[2] || m[1]).trim() });
          if (!ls.length) throw new Error('no layers');
          return {
            success: true,
            message:
              'Connected (' +
              (svc === 'copernicus'
                ? 'Copernicus Data Space'
                : svc === 'proxy'
                  ? 'organisation, through the AgroCloud proxy'
                  : 'Sentinel Hub') +
              ') · ' +
              ls.length +
              ' layers',
            layers: ls,
            service: svc,
            id: id,
          };
        })
        .catch(function (e) {
          return tryOne(i + 1, e.message || 'network');
        });
    }
    return Promise.resolve(tryOne(0, ''));
  }
  function pickLayer(ls) {
    var ids = ls.map(function (l) {
      return l.id;
    });
    return (
      ids.filter(function (x) {
        return /^TRUE[_-]?COLOR$/i.test(x);
      })[0] ||
      ids.filter(function (x) {
        return /TRUE|NATURAL|L2A|NDVI/i.test(x);
      })[0] ||
      ids[0] ||
      'TRUE_COLOR'
    );
  }
  /* Index range encoded in the PNG for the time series (value = lo + (hi-lo) * R/255). */
  function satSeries(b) {
    var c = satCfg(),
      idx = IDX[b.index];
    if (!idx || idx.rgb) return Promise.resolve([]);
    var m = String(b.geometry || '').match(/-?\d+(\.\d+)?\s+-?\d+(\.\d+)?/g) || [];
    if (!m.length) return Promise.resolve([]);
    var xs = [],
      ys = [];
    m.forEach(function (t) {
      var a = t.trim().split(/\s+/).map(Number);
      xs.push(a[0]);
      ys.push(a[1]);
    });
    var bbox = [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)];
    var rg = idx.rr || [-1, 1];
    var script =
      '//VERSION=3\nfunction setup(){return{input:' +
      JSON.stringify(idx.b.concat('dataMask')) +
      ',output:{bands:4}}}\nfunction evaluatePixel(s){const v=' +
      idx.e +
      '; if(!isFinite(v)||!s.dataMask) return [0,0,0,0]; const t=Math.max(0,Math.min(1,(v-(' +
      rg[0] +
      '))/(' +
      (rg[1] - rg[0]) +
      '))); return [t,t,t,1];}';
    var base = SAT_URL[c.service || 'sentinel-hub'];
    var wfs =
      base +
      'wfs/' +
      c.id +
      '?SERVICE=WFS&REQUEST=GetFeature&TYPENAMES=DSS2&OUTPUTFORMAT=application/json&SRSNAME=EPSG:3857&MAXFEATURES=100&BBOX=' +
      bbox.join(',') +
      '&TIME=' +
      b.from +
      '/' +
      b.to +
      '&MAXCC=' +
      (b.maxcc || 30);
    /* Every catalogue page (100 tiles each, newest first), as the scene list does. */
    var feats = [];
    function page(n) {
      return of(wfs + '&FEATURE_OFFSET=' + n * 100)
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(function (g) {
          var f = g.features || [];
          feats = feats.concat(f);
          return f.length < 100 || n >= 19 ? { features: feats } : page(n + 1);
        });
    }
    /* One image per date, at most 4 at a time and each tried 3 times: firing them all at once made the
       service refuse many, and those dates went missing from the line (a gap of months, or "1 clear date"). */
    function pool(items, n, fn) {
      var out = new Array(items.length),
        i = 0;
      function next() {
        if (i >= items.length) return Promise.resolve();
        var k = i++;
        return fn(items[k]).then(function (v) {
          out[k] = v;
          return next();
        });
      }
      var w = [];
      for (var j = 0; j < Math.min(n, items.length); j++) w.push(next());
      return Promise.all(w).then(function () {
        return out;
      });
    }
    function retry(fn, left, wait) {
      return fn().catch(function (e) {
        if (left <= 0) throw e;
        return new Promise(function (r) {
          setTimeout(r, wait);
        }).then(function () {
          return retry(fn, left - 1, wait * 2);
        });
      });
    }
    return page(0).then(function (g) {
      var dates = {};
      (g.features || []).forEach(function (f) {
        var d = String((f.properties || {}).date || '').slice(0, 10);
        if (d) dates[d] = 1;
      });
      var list = Object.keys(dates).sort();
      if (list.length > 60) {
        var st = list.length / 60,
          pick = [];
        for (var i = 0; i < 60; i++) pick.push(list[Math.floor(i * st)]);
        list = pick;
      }
      return pool(list, 4, function (d) {
        var o = {
          SERVICE: 'WMS',
          REQUEST: 'GetMap',
          VERSION: '1.3.0',
          LAYERS: c.layer || 'TRUE_COLOR',
          STYLES: '',
          FORMAT: 'image/png',
          TRANSPARENT: 'true',
          WIDTH: '64',
          HEIGHT: '64',
          CRS: 'EPSG:3857',
          BBOX: bbox.join(','),
          TIME: d + '/' + d,
          MAXCC: String(b.maxcc || 30),
          GEOMETRY: b.geometry,
          SHOWLOGO: 'false',
          EVALSCRIPT: b64(script),
        };
        var u =
          base +
          'wms/' +
          c.id +
          '?' +
          Object.keys(o)
            .map(function (k) {
              return k + '=' + encodeURIComponent(o[k]);
            })
            .join('&');
        return retry(
          function () {
            return of(u).then(function (r) {
              if (!r.ok) throw new Error('HTTP ' + r.status);
              return r.blob();
            });
          },
          2,
          800,
        )
          .then(function (bl) {
            return createImageBitmap(bl);
          })
          .then(function (im) {
            var cv =
              typeof OffscreenCanvas !== 'undefined'
                ? new OffscreenCanvas(im.width, im.height)
                : Object.assign(document.createElement('canvas'), { width: im.width, height: im.height });
            var cx = cv.getContext('2d');
            cx.drawImage(im, 0, 0);
            var px = cx.getImageData(0, 0, im.width, im.height).data,
              n = 0,
              sum = 0,
              mn = Infinity,
              mx = -Infinity;
            /* Histogram of clear pixels in bins of 0.05 over the index range (p10–p90 and area by class). */
            var bw = 0.05,
              nb = Math.round((rg[1] - rg[0]) / bw),
              hc = [];
            for (var hb = 0; hb < nb; hb++) hc.push(0);
            for (var k = 0; k < px.length; k += 4) {
              if (px[k + 3] < 200) continue;
              var v = rg[0] + ((rg[1] - rg[0]) * px[k]) / 255;
              n++;
              sum += v;
              if (v < mn) mn = v;
              if (v > mx) mx = v;
              hc[Math.max(0, Math.min(nb - 1, Math.floor((v - rg[0]) / bw)))]++;
            }
            var hist = hc
              .map(function (c, i) {
                return [
                  Math.round((rg[0] + i * bw) * 1000) / 1000,
                  Math.round((rg[0] + (i + 1) * bw) * 1000) / 1000,
                  c,
                ];
              })
              .filter(function (h) {
                return h[2] > 0;
              });
            return n
              ? Object.assign(
                  {
                    date: d,
                    mean: Math.round((sum / n) * 1000) / 1000,
                    min: Math.round(mn * 1000) / 1000,
                    max: Math.round(mx * 1000) / 1000,
                    pixels: n,
                  },
                  b.withHist ? { hist: hist } : {},
                )
              : null;
          })
          .catch(function () {
            return null;
          });
      }).then(function (rows) {
        return rows.filter(Boolean).sort(function (x, y) {
          return x.date < y.date ? -1 : 1;
        });
      });
    });
  }
  window.__devSat = { cfg: satCfg, tileUrl: satTileUrl, owm: owmKey };
  /* A configuration saved on this device earlier can go stale: its layer renamed or removed, or the
     ID no longer valid. Every image then failed and the index stayed blank on that browser only.
     It is checked once per load: a missing layer is picked again, and an ID that no longer works
     gives way to the organisation's (when there is one). */
  try {
    (function () {
      var c = satSaved();
      if (!c) return;
      satTest(c.id, c.service || 'sentinel-hub')
        .then(function (t) {
          var cur = satCfg();
          if (!cur || cur.id !== c.id) return;
          if (t && t.success) {
            var ids = (t.layers || []).map(function (l) {
              return l.id;
            });
            if (ids.indexOf(cur.layer) < 0 || t.service !== (cur.service || 'sentinel-hub')) {
              localStorage.setItem(
                SAT_KEY,
                JSON.stringify({ id: t.id, service: t.service, label: cur.label || null, layer: pickLayer(t.layers) }),
              );
              try {
                window.dispatchEvent(new Event('agro:satellite-config'));
              } catch (e) {}
            }
            return;
          }
          if (ORG_KEYS.sat && UUID.test(ORG_KEYS.sat) && ORG_KEYS.sat !== c.id) {
            satTest(ORG_KEYS.sat, ORG_KEYS.satService || 'sentinel-hub')
              .then(function (o) {
                if (o && o.success) {
                  localStorage.setItem(
                    SAT_KEY,
                    JSON.stringify({ id: o.id, service: o.service, label: 'Organisation', layer: pickLayer(o.layers) }),
                  );
                  try {
                    window.dispatchEvent(new Event('agro:satellite-config'));
                  } catch (e) {}
                }
              })
              .catch(function () {});
          }
        })
        .catch(function () {});
    })();
  } catch (e) {}
  /* First visit on a device: set up satellite imagery from the organisation's configuration ID. */
  try {
    if (!satSaved() && ORG_KEYS.sat && UUID.test(ORG_KEYS.sat)) {
      satTest(ORG_KEYS.sat, ORG_KEYS.satService || 'sentinel-hub')
        .then(function (t) {
          if (t && t.success && !satSaved())
            localStorage.setItem(
              SAT_KEY,
              JSON.stringify({ id: t.id, service: t.service, label: 'Organisation', layer: pickLayer(t.layers) }),
            );
          try {
            window.dispatchEvent(new Event('agro:satellite-config'));
          } catch (e) {}
        })
        .catch(function () {});
    }
  } catch (e) {}
  /* Full import of Agro_Structures on this device (same rules as the server):
     ZONE_ID → zone, ZONE_ID + Site_Code / SITE → site ("Not Applicable" → Unassigned),
     Structure_Type → farm area and subtype, ZONE_ID + Farm_Code → field (KeyID ZONE_ID-Farm_Code). */
  var ST_TYPES = [
    [1000, 'Greenhouse', /green/],
    [1001, 'Nethouse', /net|shade/],
    [1002, 'Glasshouse', /glass/],
    [1003, 'Retractable Roof Houses', /retract/],
    [1004, 'Cravo', /cravo/],
    [1005, 'Dates Farm', /date|palm/],
    [1006, 'PIVOT', /pivot/],
    [1007, 'Farm Plots', /plot|open|field/],
  ];
  /* Demo-only crops in the houses (capsicum, tomato, cucumber, lettuce). The open fields carry no
     demo crop: what grows there in 3D is set in the 3D settings (PIVOT, Farm Plots, Dates Farm). */
  var DEMO_HOUSE = ['Capsicum', 'Tomato', 'Cucumber', 'Lettuce'];
  function demoCrops(fc) {
    if (!fc || !fc.features) return fc;
    return Object.assign({}, fc, {
      features: fc.features.map(function (f, i) {
        var p = f.properties || {};
        if (p.Crop) return f;
        var c = stCode(p.Structure_Type, null),
          crop = null;
        if (c === 1000 || c === 1003 || c === 1002) crop = DEMO_HOUSE[i % 3];
        else if (c === 1001) crop = DEMO_HOUSE[(i + 1) % 4];
        return crop ? Object.assign({}, f, { properties: Object.assign({}, p, { Crop: crop }) }) : f;
      }),
    });
  }
  function stCode(raw, dom) {
    if (raw === null || raw === undefined || String(raw).trim() === '') return null;
    var v = String(raw).trim();
    if (
      /^\d+$/.test(v) &&
      ST_TYPES.some(function (t) {
        return t[0] === +v;
      })
    )
      return +v;
    var l = ((dom && dom[v]) || v).toLowerCase();
    var h = ST_TYPES.filter(function (t) {
      return t[2].test(l);
    })[0];
    return h ? h[0] : null;
  }
  function codedOf(meta, name) {
    var m = {};
    if (!meta) return m;
    (meta.fields || []).forEach(function (f) {
      if (f.name === name && f.domain)
        f.domain.forEach(function (c) {
          m[String(c.code)] = String(c.name);
        });
    });
    if (meta.typeIdField === name)
      (meta.types || []).forEach(function (t) {
        m[String(t.id)] = String(t.name);
      });
    return m;
  }
  var COUNTRY_Z = {
    1: ['UAE-NA', 'UAE – unassigned'],
    2: ['RS', 'Serbia'],
    3: ['MA', 'Morocco'],
    4: ['MR', 'Mauritania'],
    5: ['ET', 'Ethiopia'],
    8: ['ET', 'Ethiopia'],
    6: ['SA', 'Saudi Arabia'],
    9: ['SA', 'Saudi Arabia'],
    7: ['TZ', 'Tanzania'],
    10: ['SL', 'Sierra Leone'],
  };
  var COUNTRY_BOX = [
    ['1', [51, 22.4, 56.5, 26.4]],
    ['2', [18.8, 42.2, 23.1, 46.2]],
    ['4', [-17.2, 14.6, -4.8, 21.3]],
    ['3', [-17.2, 21.3, -0.9, 36]],
    ['6', [34.5, 16.3, 55.7, 32.2]],
    ['5', [33, 3.4, 48, 15]],
    ['7', [29.3, -11.8, 40.5, -0.9]],
    ['10', [-13.4, 6.9, -10.2, 10]],
  ];
  function countryAt(g) {
    var r = g.type === 'Polygon' ? g.coordinates[0] : (g.coordinates[0] || [])[0];
    if (!r || !r.length) return null;
    var x = 0,
      y = 0;
    r.forEach(function (c) {
      x += c[0];
      y += c[1];
    });
    x /= r.length;
    y /= r.length;
    var h = COUNTRY_BOX.filter(function (b) {
      var q = b[1];
      return x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3];
    })[0];
    return h ? h[0] : null;
  }
  /* Every field that has ZONE_ID + Farm_Code gets its shape from Agro_Structures (no new fields):
     the link is the Farm_Code, the drawing is saved in the system and kept if edited here. */
  var LINKED = null,
    AUTO_KEY = 'agro_demo_autoimport_v5';
  function autoLink() {
    if (LINKED) return LINKED;
    var already = null;
    try {
      already = localStorage.getItem(AUTO_KEY);
    } catch (e) {}
    if (already) {
      /* Imported before on this device: the shapes are saved here, so pages answer at once.
         Shapes still missing are linked quietly after the page has drawn. */
      LINKED = Promise.resolve();
      setTimeout(function () {
        linkShapes(fastLayer());
      }, 2500);
      return LINKED;
    }
    LINKED = linkShapes(fastLayer());
    LINKED = Promise.race([
      LINKED,
      new Promise(function (r) {
        setTimeout(r, 8000);
      }),
    ]);
    return LINKED;
  }
  function linkShapes(src) {
    return src
      .then(function (fc) {
        /* First run on this device: import the whole Agro_Structures layer (every feature, drawn), like
         "Import from ArcGIS". Fields link by ZONE_ID + Farm_Code; the sample fields keep their readings. */
        var done = null;
        try {
          done = localStorage.getItem(AUTO_KEY);
        } catch (e) {}
        if (!done && fc && (fc.features || []).length) {
          return Promise.resolve(fc._live ? liveMeta() : copyMeta())
            .catch(function () {
              return null;
            })
            .then(function (meta) {
              try {
                var rep = demoImport(fc, meta || DEMO_META, { buildParents: true });
                localStorage.setItem(
                  AUTO_KEY,
                  JSON.stringify({
                    at: new Date().toISOString(),
                    features: rep.features,
                    shapes: rep.shapes.imported,
                    source: fc._live ? 'live' : 'copy',
                  }),
                );
              } catch (e) {}
              return fc;
            });
        }
        return fc;
      })
      .then(function (fc) {
        var fs = (fc && fc.features) || [];
        if (!fs.length) return;
        var by = {};
        fs.forEach(function (f) {
          var p = f.properties || {},
            z = String(p.ZONE_ID || '')
              .trim()
              .toUpperCase(),
            c = String(p.Farm_Code || '')
              .trim()
              .toUpperCase();
          if (z && c && f.geometry) by[z + '|' + c] = f;
        });
        var st = geoStore(),
          now = new Date().toISOString(),
          n = 0;
        fields.forEach(function (x) {
          if (!x.gis_zone_id || !x.gis_farm_code) return;
          var e = st[x.id];
          if (e && e.geometry) return;
          var f = by[String(x.gis_zone_id).toUpperCase() + '|' + String(x.gis_farm_code).toUpperCase()];
          if (!f) return;
          var g = f.geometry;
          st[x.id] = e || { history: [] };
          st[x.id].geometry = g.type === 'Polygon' ? { type: 'MultiPolygon', coordinates: [g.coordinates] } : g;
          st[x.id].src = 'arcgis';
          st[x.id].at = now;
          var sc = stCode((f.properties || {}).Structure_Type, null);
          if (sc) st[x.id].subtype = sc;
          if (!x.gis_external_id && f.properties && f.properties.GlobalID) x.gis_external_id = f.properties.GlobalID;
          (st[x.id].history = st[x.id].history || []).push({
            id: Date.now() + n,
            operation: 'import',
            edited_at: now,
            edited_by_name: 'ArcGIS link (Farm_Code)',
            area_ha: geoArea(st[x.id].geometry),
          });
          n++;
        });
        if (n) geoSave(st);
      })
      .catch(function () {});
  }
  function demoImport(fc, meta, opt) {
    var C = JSON.parse(JSON.stringify(countries)),
      S = JSON.parse(JSON.stringify(sites)),
      A = JSON.parse(JSON.stringify(areas)),
      Fl = JSON.parse(JSON.stringify(fields));
    var st = JSON.parse(JSON.stringify(geoStore())),
      now = new Date().toISOString(),
      n = Date.now().toString(36);
    var im = null;
    try {
      im = JSON.parse(localStorage.getItem(IMP_KEY) || 'null');
    } catch (e) {}
    im = im || { countries: [], sites: [], areas: [], fields: [], moves: {} };
    var siteDom = codedOf(meta, 'SITE'),
      stDom = codedOf(meta, 'Structure_Type');
    var rep = {
      dryRun: !!opt.dryRun,
      layer: { name: 'Agro_Structures', id: 21, live: !!fc._live },
      features: 0,
      zones: { created: 0, matched: 0 },
      sites: { created: 0, matched: 0 },
      farmAreas: { created: 0, matched: 0 },
      fields: { created: 0, matched: 0, adopted: 0, moved: 0, rekeyed: 0 },
      shapes: { imported: 0, keptEdited: 0, repaired: 0 },
      parents: { farm_area: 0, site: 0, zone: 0 },
      bySubtype: {},
      issues: {
        missingKeys: 0,
        noGeometry: 0,
        duplicates: [],
        notApplicable: 0,
        unknownStructure: [],
        noFarmCode: 0,
        noZone: 0,
        noZoneByCountry: {},
        countryFromLocation: 0,
      },
      overlaps: [],
    };
    var touched = {},
      seen = {},
      unk = {},
      cz = {},
      cs = {},
      ca = {},
      seq = 0,
      uid = function (p) {
        seq++;
        return 'imp' + p + n + seq;
      };
    var hist = function (id, op) {
      st[id] = st[id] || { history: [] };
      (st[id].history = st[id].history || []).push({
        id: Date.now() + seq++,
        operation: op,
        edited_at: now,
        edited_by_name: 'Demo Manager',
        area_ha: geoArea(st[id].geometry),
      });
    };
    /* Zones whose fields have a SITE: fields without one go to "Other fields"; else the zone's default "Site 1" (never "Unassigned"). */
    var zoneHasSite = {};
    (fc.features || []).forEach(function (q) {
      var pq = q.properties || {},
        t = function (v) {
          return v === null || v === undefined ? '' : String(v).trim();
        };
      var lr = t(pq.SITE),
        lb = siteDom[lr] || lr;
      if (!/not\s*applic|^n\s*\/?\s*a$|^none$/i.test(lb) && (lb || t(pq.Site_Code)))
        zoneHasSite[(t(pq.Zone_Code) || t(pq.ZONE_ID)).toUpperCase()] = 1;
    });
    (fc.features || []).forEach(function (ft) {
      var p = ft.properties || {},
        g = ft.geometry,
        cl = function (v) {
          var t = v === null || v === undefined ? '' : String(v).trim();
          return /^<?null>?$|^none$|^n\/a$|^-$/i.test(t) ? '' : t;
        };
      if (!g || (g.type !== 'Polygon' && g.type !== 'MultiPolygon')) {
        rep.issues.noGeometry++;
        return;
      }
      var zcode = cl(p.Zone_Code).toUpperCase(),
        iso = cl(p.Country_ISO3).toUpperCase();
      /* Zones are keyed by Zone_Code (as in the real system); a feature of the shipped copy without one is no longer in the live layer. */
      if (!zcode && !fc._live) {
        rep.issues.missingKeys++;
        return;
      }
      var zone = zcode || cl(p.ZONE_ID).toUpperCase(),
        zoneName = zone,
        oid = cl(p.OBJECTID);
      if (!zone) {
        var ctry = cl(p.Country);
        if (!ctry || ctry === '0') {
          ctry = countryAt(g) || '';
          if (ctry) rep.issues.countryFromLocation++;
        }
        var cz2 = COUNTRY_Z[ctry] || ['UNASSIGNED', 'Unassigned'];
        zone = cz2[0];
        zoneName = cz2[1];
        rep.issues.noZone++;
        rep.issues.noZoneByCountry[zoneName] = (rep.issues.noZoneByCountry[zoneName] || 0) + 1;
      }
      var farm = cl(p.Farm_Code),
        ks = 'farm_code';
      if (!farm) {
        rep.issues.noFarmCode++;
        if (cl(p.Farm_Name)) {
          farm = cl(p.Farm_Name);
          ks = 'farm_name';
        } else if (cl(p.ProjectCode)) {
          farm = cl(p.ProjectCode);
          ks = 'project_code';
        } else if (oid) {
          farm = 'OID' + oid;
          ks = 'object_id';
        }
      }
      if (!farm) {
        rep.issues.missingKeys++;
        return;
      }
      farm = farm.replace(/\s+/g, ' ');
      var key = geoFieldKey(zone, farm);
      if (seen[key]) {
        rep.issues.duplicates.push(key);
        farm = farm + '-' + (cl(p.ProjectCode) || 'OID' + oid);
        key = geoFieldKey(zone, farm);
      }
      seen[key] = 1;
      rep.features++;
      var sRaw = p.SITE === null || p.SITE === undefined ? '' : String(p.SITE).trim(),
        sLab = siteDom[sRaw] || sRaw,
        sCode = cl(p.Site_Code);
      var un = /not\s*applic|^n\s*\/?\s*a$|^none$/i.test(sLab) || (!sLab && !sCode);
      if (un) rep.issues.notApplicable++;
      var sName = un
          ? zoneHasSite[zone]
            ? 'Other fields'
            : 'Site 1'
          : /^\d+$/.test(sLab)
            ? 'Site ' + sLab
            : sLab || sCode || 'Site',
        sKey = un ? '__U' : (sCode && /^\d+$/.test(sRaw) ? sCode + '-' + sRaw : sCode || sName).toUpperCase();
      var sc = stCode(p.Structure_Type, stDom),
        aName = sc
          ? ST_TYPES.filter(function (t) {
              return t[0] === sc;
            })[0][1]
          : (stDom[String(p.Structure_Type)] || p.Structure_Type || 'Other') + '';
      if (p.Structure_Type && !sc) unk[aName] = 1;
      if (sc) {
        rep.bySubtype[sc] = rep.bySubtype[sc] || { name: aName, count: 0 };
        rep.bySubtype[sc].count++;
      }
      // zone
      var z = cz[zone];
      if (!z) {
        z = C.filter(function (c) {
          return String(c.code).toUpperCase() === zone || (c.zoneCode && String(c.zoneCode).toUpperCase() === zone);
        })[0];
        if (z) rep.zones.matched++;
        else {
          z = {
            id: uid('c'),
            name: zoneName || ZONE_NAMES[zone] || zone,
            code: zone,
            zoneCode: zcode || null,
            country: ISO_COUNTRY[iso] || zoneCountry(zone),
          };
          C.push(z);
          im.countries.push(z);
          rep.zones.created++;
        }
        cz[zone] = z;
      }
      // site
      var sk = z.id + '|' + sKey,
        s = cs[sk];
      if (!s) {
        s = S.filter(function (x) {
          return (
            x.countryId === z.id &&
            ((!un && x.gis_site_code && x.gis_site_code.toUpperCase() === sKey) ||
              x.name.toLowerCase() === sName.toLowerCase() ||
              (un && !x.gis_site_code && x.name === 'Unassigned'))
          );
        })[0];
        if (s && un && s.name === 'Unassigned') s.name = sName;
        if (s) {
          rep.sites.matched++;
          if (!un && !s.gis_site_code) s.gis_site_code = sKey;
        } else {
          s = {
            id: uid('s'),
            name: sName,
            countryId: z.id,
            country_id: z.id,
            location: zone,
            gis_site_code: un ? null : sKey,
          };
          S.push(s);
          im.sites.push(s);
          rep.sites.created++;
        }
        st[s.id] = st[s.id] || { history: [] };
        if (!st[s.id].subtype) st[s.id].subtype = un ? 9 : 1;
        cs[sk] = s;
      }
      // farm area
      var ak = s.id + '|' + (sc || aName),
        a = ca[ak];
      if (!a) {
        a = A.filter(function (x) {
          return (
            x.siteId === s.id &&
            ((sc && st[x.id] && st[x.id].subtype === sc) || x.name.toLowerCase() === aName.toLowerCase())
          );
        })[0];
        if (a) rep.farmAreas.matched++;
        else {
          a = { id: uid('a'), name: aName, siteId: s.id, site_id: s.id };
          A.push(a);
          im.areas.push(a);
          rep.farmAreas.created++;
        }
        st[a.id] = st[a.id] || { history: [] };
        if (!st[a.id].subtype) st[a.id].subtype = sc;
        ca[ak] = a;
      }
      // field
      var gid = cl(p.GlobalID),
        f =
          (gid &&
            Fl.filter(function (x) {
              return x.gis_external_id === gid;
            })[0]) ||
          Fl.filter(function (x) {
            var gz = x.gis_zone_id && String(x.gis_zone_id).toUpperCase();
            return (
              gz &&
              (gz === zone || ZONE_CODE_OF[gz] === zone || gz === cl(p.ZONE_ID).toUpperCase()) &&
              String(x.gis_farm_code || '').toUpperCase() === farm.toUpperCase()
            );
          })[0];
      var lid = cl(p.Location_ID);
      if (f) {
        rep.fields.matched++;
        touched[f.id] = 1;
        if (!f.location_created_at && p.created_date) {
          f.location_created_at = new Date(p.created_date).toISOString();
          if (!/^imp/.test(f.id)) (im.cd = im.cd || {})[f.id] = f.location_created_at;
        }
        if (lid && f.location_id !== lid) {
          f.location_id = lid;
          if (!/^imp/.test(f.id)) (im.loc = im.loc || {})[f.id] = lid;
        }
        if (f.farmAreaId !== a.id) {
          f.farmAreaId = a.id;
          f.farm_area_id = a.id;
          im.moves[f.id] = a.id;
          rep.fields.moved++;
        }
      } else {
        var nm = cl(p.Farm_Name) || farm;
        if (
          Fl.some(function (x) {
            return x.farmAreaId === a.id && x.name.toLowerCase() === nm.toLowerCase();
          })
        )
          nm = farm;
        f = {
          id: uid('f'),
          name: nm,
          farmAreaId: a.id,
          farm_area_id: a.id,
          area: null,
          gis_zone_id: zone,
          gis_farm_code: farm,
          gis_external_id: gid || null,
          location_id: lid || null,
          location_created_at: p.created_date ? new Date(p.created_date).toISOString() : null,
        };
        Fl.push(f);
        im.fields.push(f);
        rep.fields.created++;
        touched[f.id] = 1;
      }
      st[f.id] = st[f.id] || { history: [] };
      if (sc) st[f.id].subtype = sc;
      if (st[f.id].geometry && st[f.id].src === 'agrocloud' && !opt.overwrite) {
        rep.shapes.keptEdited++;
        return;
      }
      st[f.id].geometry = g.type === 'Polygon' ? { type: 'MultiPolygon', coordinates: [g.coordinates] } : g;
      st[f.id].src = 'arcgis';
      st[f.id].at = now;
      hist(f.id, 'import');
      rep.shapes.imported++;
    });
    rep.issues.unknownStructure = Object.keys(unk);
    /* A whole-layer import keeps only what the layer has: fields it did not bring go, then empty farm areas, sites and zones. */
    if (opt.buildParents && rep.features) {
      var gone = {},
        keep = function (list, ok) {
          return list.filter(function (x) {
            if (ok(x)) return true;
            gone[x.id] = 1;
            return false;
          });
        };
      Fl = keep(Fl, function (f) {
        return touched[f.id];
      });
      A = keep(A, function (a) {
        return Fl.some(function (f) {
          return f.farmAreaId === a.id;
        });
      });
      S = keep(S, function (x) {
        return A.some(function (a) {
          return a.siteId === x.id;
        });
      });
      C = keep(C, function (c) {
        return S.some(function (x) {
          return x.countryId === c.id;
        });
      });
      rep.removedSamples = Object.keys(gone).length;
      im.hide = (im.hide || []).concat(
        Object.keys(gone).filter(function (id) {
          return !/^imp/.test(id);
        }),
      );
      ['countries', 'sites', 'areas', 'fields'].forEach(function (k) {
        im[k] = (im[k] || []).filter(function (x) {
          return !gone[x.id];
        });
      });
    }
    if (opt.buildParents) {
      var pad = { farm_area: 0.00003, site: 0.0001, zone: 0.0002 };
      [
        [
          'farm_area',
          A,
          function (x) {
            return Fl.filter(function (f) {
              return f.farmAreaId === x.id;
            });
          },
        ],
        [
          'site',
          S,
          function (x) {
            return A.filter(function (a) {
              return a.siteId === x.id;
            });
          },
        ],
        [
          'zone',
          C,
          function (x) {
            return S.filter(function (s) {
              return s.countryId === x.id;
            });
          },
        ],
      ].forEach(function (step) {
        step[1].forEach(function (par) {
          var e = st[par.id];
          if (e && e.geometry && e.src !== 'arcgis') return;
          var kids = step[2](par)
            .map(function (k) {
              return st[k.id] && st[k.id].geometry;
            })
            .filter(Boolean);
          if (!kids.length) return;
          var bb = [180, 90, -180, -90];
          kids.forEach(function (g) {
            var b = geoBBox(g);
            bb = [Math.min(bb[0], b[0]), Math.min(bb[1], b[1]), Math.max(bb[2], b[2]), Math.max(bb[3], b[3])];
          });
          var d = pad[step[0]];
          st[par.id] = st[par.id] || { history: [] };
          st[par.id].geometry = geoRect(bb[0] - d, bb[1] - d, bb[2] - bb[0] + 2 * d, bb[3] - bb[1] + 2 * d);
          st[par.id].src = 'arcgis';
          st[par.id].at = now;
          hist(par.id, 'import');
          rep.parents[step[0]]++;
        });
      });
    }
    if (!opt.dryRun) {
      [
        [countries, C],
        [sites, S],
        [areas, A],
        [fields, Fl],
      ].forEach(function (pr) {
        pr[0].splice.apply(pr[0], [0, pr[0].length].concat(pr[1]));
      });
      geoSave(st);
      try {
        localStorage.setItem(IMP_KEY, JSON.stringify(im));
      } catch (e) {}
    }
    return rep;
  }
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    // Weather (OpenWeatherMap) straight from the browser. Key: the one saved on this device, else the
    // organisation key built into this site from the GitHub secret DEMO_OPENWEATHER_API_KEY.
    /* Weather now on a grid over the map view (Open-Meteo, as the server does). */
    if (isApi(url) && /\/weather\/grid\?/.test(url)) {
      var qg = {};
      (url.split('?')[1] || '').split('&').forEach(function (kv) {
        var a4 = kv.split('=');
        if (a4[0]) qg[a4[0]] = decodeURIComponent(a4[1] || '');
      });
      var bb = (qg.bbox || '').split(',').map(Number);
      if (
        bb.length !== 4 ||
        bb.some(function (x) {
          return !isFinite(x);
        })
      )
        return Promise.resolve(jsonRes({ success: false, error: { message: 'bbox' } }));
      var midL = (((bb[1] + bb[3]) / 2) * Math.PI) / 180,
        nx = 16,
        ny = Math.max(4, Math.min(15, Math.round((nx * (bb[3] - bb[1])) / ((bb[2] - bb[0]) * Math.cos(midL) || 1))));
      var r4 = function (v) {
          return Math.round(v * 1e4) / 1e4;
        },
        lons = [],
        lats = [],
        la = [],
        lo = [];
      for (var gi = 0; gi < nx; gi++) lons.push(r4(bb[0] + ((bb[2] - bb[0]) * gi) / (nx - 1)));
      for (var gj = 0; gj < ny; gj++) lats.push(r4(bb[1] + ((bb[3] - bb[1]) * gj) / (ny - 1)));
      lats.forEach(function (y) {
        lons.forEach(function (x) {
          la.push(y);
          lo.push(x);
        });
      });
      var gu =
        'https://api.open-meteo.com/v1/forecast?latitude=' +
        la.join(',') +
        '&longitude=' +
        lo.join(',') +
        '&current=temperature_2m,precipitation,wind_speed_10m,wind_direction_10m,cloud_cover,relative_humidity_2m,pressure_msl&daily=precipitation_sum&forecast_days=1&past_days=0&wind_speed_unit=ms&timezone=UTC';
      return of(gu)
        .then(function (r) {
          if (!r.ok) throw new Error('Open-Meteo ' + r.status);
          return r.json();
        })
        .then(function (body) {
          var list = Array.isArray(body) ? body : [body],
            num = function (v) {
              return typeof v === 'number' && isFinite(v) ? v : null;
            };
          var g = {
            nx: nx,
            ny: ny,
            lats: lats,
            lons: lons,
            time: null,
            temp: [],
            rain: [],
            rain24: [],
            u: [],
            v: [],
            wind: [],
            clouds: [],
            humidity: [],
            pressure: [],
          };
          for (var k = 0; k < nx * ny; k++) {
            var c = (list[k] || {}).current || {};
            if (!g.time && c.time) g.time = c.time;
            var sp = num(c.wind_speed_10m),
              dr = num(c.wind_direction_10m),
              rad = dr == null ? null : (dr * Math.PI) / 180;
            g.temp.push(num(c.temperature_2m));
            g.rain.push(num(c.precipitation));
            g.rain24.push(num((((list[k] || {}).daily || {}).precipitation_sum || [])[0]));
            g.wind.push(sp);
            g.u.push(sp == null || rad == null ? null : Math.round(-sp * Math.sin(rad) * 100) / 100);
            g.v.push(sp == null || rad == null ? null : Math.round(-sp * Math.cos(rad) * 100) / 100);
            g.clouds.push(num(c.cloud_cover));
            g.humidity.push(num(c.relative_humidity_2m));
            g.pressure.push(num(c.pressure_msl));
          }
          return jsonRes(ok(g));
        })
        .catch(function () {
          return new Response(
            JSON.stringify({ success: false, error: { message: 'The weather service is not reachable' } }),
            { status: 502, headers: { 'Content-Type': 'application/json' } },
          );
        });
    }
    /* The map's weather card for one place (as the server's /weather/point): now, hours, days, rain, ET0, spray window. */
    if (isApi(url) && /\/weather\/point\?/.test(url)) {
      var qp = {};
      (url.split('?')[1] || '').split('&').forEach(function (kv) {
        var a6 = kv.split('=');
        if (a6[0]) qp[a6[0]] = decodeURIComponent(a6[1] || '');
      });
      var pu =
        'https://api.open-meteo.com/v1/forecast?latitude=' +
        encodeURIComponent(qp.lat) +
        '&longitude=' +
        encodeURIComponent(qp.lon) +
        '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day&hourly=temperature_2m,weather_code,precipitation,wind_speed_10m,relative_humidity_2m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,et0_fao_evapotranspiration&timezone=auto&forecast_days=7&wind_speed_unit=kmh';
      return of(pu)
        .then(function (r) {
          if (!r.ok) throw new Error('Open-Meteo ' + r.status);
          return r.json();
        })
        .then(function (b) {
          var nm = function (v) {
              return typeof v === 'number' && isFinite(v) ? v : null;
            },
            c = b.current || {},
            h = b.hourly || {},
            d = b.daily || {};
          var all = (h.time || []).map(function (t, i) {
            return {
              time: t,
              temp: nm((h.temperature_2m || [])[i]),
              code: nm((h.weather_code || [])[i]),
              isDay: (h.is_day || [])[i] !== 0,
              rain: nm((h.precipitation || [])[i]),
              wind: nm((h.wind_speed_10m || [])[i]),
              humidity: nm((h.relative_humidity_2m || [])[i]),
            };
          });
          var hk = c.time ? String(c.time).slice(0, 13) : null,
            fi = 0;
          if (hk) {
            all.forEach(function (x, i) {
              if (!fi && x.time.slice(0, 13) === hk) fi = i;
            });
          }
          var hrs = all.slice(fi, fi + 30);
          var ok1 = function (x) {
              return (
                x.isDay &&
                (x.rain || 0) === 0 &&
                x.wind != null &&
                x.wind >= 3 &&
                x.wind <= 15 &&
                x.temp != null &&
                x.temp >= 10 &&
                x.temp <= 30
              );
            },
            spray = null;
          for (var i = 0; i < hrs.length && !spray; i++) {
            var j = i;
            while (j < hrs.length && ok1(hrs[j])) j++;
            if (j - i >= 2) spray = { start: hrs[i].time, end: j < hrs.length ? hrs[j].time : hrs[j - 1].time };
            else if (j > i) i = j;
          }
          var days = (d.time || []).map(function (t, i) {
            return {
              date: t,
              code: nm((d.weather_code || [])[i]),
              min: nm((d.temperature_2m_min || [])[i]),
              max: nm((d.temperature_2m_max || [])[i]),
              rain: nm((d.precipitation_sum || [])[i]),
              et0: nm((d.et0_fao_evapotranspiration || [])[i]),
            };
          });
          var r3 = days.slice(0, 3).reduce(function (s2, x) {
            return s2 + (x.rain || 0);
          }, 0);
          return jsonRes(
            ok({
              time: c.time || null,
              timezone: b.timezone || null,
              now: {
                temp: nm(c.temperature_2m),
                feels: nm(c.apparent_temperature),
                humidity: nm(c.relative_humidity_2m),
                wind: nm(c.wind_speed_10m),
                code: nm(c.weather_code),
                isDay: c.is_day !== 0,
              },
              hours: hrs.slice(0, 24),
              days: days,
              rain3: Math.round(r3 * 10) / 10,
              et0Today: days[0] ? days[0].et0 : null,
              spray: spray,
            }),
          );
        })
        .catch(function () {
          return new Response(
            JSON.stringify({ success: false, error: { message: 'The weather service is not reachable' } }),
            { status: 502, headers: { 'Content-Type': 'application/json' } },
          );
        });
    }
    /* Hour by hour weather (time series), as the server does: forecast service for the last 90 days, archive before. */
    if (isApi(url) && /\/weather\/hourly\?/.test(url)) {
      var qh = {};
      (url.split('?')[1] || '').split('&').forEach(function (kv) {
        var a5 = kv.split('=');
        if (a5[0]) qh[a5[0]] = decodeURIComponent(a5[1] || '');
      });
      var td = new Date().toISOString().slice(0, 10),
        rec = (Date.parse(td) - Date.parse(qh.from)) / 864e5 <= 90;
      var hu =
        (rec ? 'https://api.open-meteo.com/v1/forecast' : 'https://archive-api.open-meteo.com/v1/archive') +
        '?latitude=' +
        encodeURIComponent(qh.lat) +
        '&longitude=' +
        encodeURIComponent(qh.lon) +
        '&start_date=' +
        encodeURIComponent(qh.from) +
        '&end_date=' +
        encodeURIComponent(qh.to > td ? td : qh.to) +
        '&hourly=temperature_2m,precipitation,relative_humidity_2m,wind_speed_10m&wind_speed_unit=ms&timezone=UTC';
      return of(hu)
        .then(function (r) {
          if (!r.ok) throw new Error('Open-Meteo ' + r.status);
          return r.json();
        })
        .then(function (b) {
          var h = b.hourly || {},
            n = function (v) {
              return typeof v === 'number' && isFinite(v) ? v : null;
            };
          return jsonRes(
            ok(
              (h.time || [])
                .map(function (t, i) {
                  return {
                    time: t,
                    temp: n((h.temperature_2m || [])[i]),
                    rain: n((h.precipitation || [])[i]),
                    humidity: n((h.relative_humidity_2m || [])[i]),
                    wind: n((h.wind_speed_10m || [])[i]),
                  };
                })
                .filter(function (r) {
                  return r.temp != null || r.rain != null;
                }),
            ),
          );
        })
        .catch(function () {
          return new Response(
            JSON.stringify({ success: false, error: { message: 'The weather service is not reachable' } }),
            { status: 502, headers: { 'Content-Type': 'application/json' } },
          );
        });
    }
    /* ET0 and rain for the irrigation water balance (past 14 days + 7-day forecast), as the server's /weather/et0. */
    if (isApi(url) && /\/weather\/et0\?/.test(url)) {
      var qe = {};
      (url.split('?')[1] || '').split('&').forEach(function (kv) {
        var a4 = kv.split('=');
        if (a4[0]) qe[a4[0]] = decodeURIComponent(a4[1] || '');
      });
      var eu =
        'https://api.open-meteo.com/v1/forecast?latitude=' +
        encodeURIComponent(qe.lat) +
        '&longitude=' +
        encodeURIComponent(qe.lon) +
        '&daily=et0_fao_evapotranspiration,precipitation_sum&past_days=14&forecast_days=7&timezone=auto';
      return of(eu)
        .then(function (r) {
          if (!r.ok) throw new Error('Open-Meteo ' + r.status);
          return r.json();
        })
        .then(function (b) {
          var dd = b.daily || {},
            n = function (v) {
              return typeof v === 'number' && isFinite(v) ? v : null;
            };
          return jsonRes(
            ok(
              (dd.time || [])
                .map(function (t, i) {
                  return {
                    date: t,
                    et0: n((dd.et0_fao_evapotranspiration || [])[i]),
                    rain: n((dd.precipitation_sum || [])[i]),
                  };
                })
                .filter(function (r) {
                  return r.et0 != null;
                }),
            ),
          );
        })
        .catch(function () {
          return new Response(
            JSON.stringify({ success: false, error: { message: 'The weather service is not reachable' } }),
            { status: 502, headers: { 'Content-Type': 'application/json' } },
          );
        });
    }
    /* Daily weather history for the time series: Open-Meteo archive (free, no key), as the server does. */
    if (isApi(url) && /\/weather\/daily\?/.test(url)) {
      var qd = {};
      (url.split('?')[1] || '').split('&').forEach(function (kv) {
        var a3 = kv.split('=');
        if (a3[0]) qd[a3[0]] = decodeURIComponent(a3[1] || '');
      });
      var au =
        'https://archive-api.open-meteo.com/v1/archive?latitude=' +
        encodeURIComponent(qd.lat) +
        '&longitude=' +
        encodeURIComponent(qd.lon) +
        '&start_date=' +
        encodeURIComponent(qd.from) +
        '&end_date=' +
        encodeURIComponent(qd.to) +
        '&daily=temperature_2m_mean,precipitation_sum&hourly=soil_moisture_0_to_7cm&timezone=UTC';
      return of(au)
        .then(function (r) {
          if (!r.ok) throw new Error('Open-Meteo ' + r.status);
          return r.json();
        })
        .then(function (b) {
          var dd = b.daily || {},
            soil = {};
          ((b.hourly || {}).time || []).forEach(function (t, i) {
            var v = (b.hourly.soil_moisture_0_to_7cm || [])[i];
            if (typeof v === 'number') {
              var k = String(t).slice(0, 10);
              soil[k] = soil[k] || [0, 0];
              soil[k][0] += v;
              soil[k][1]++;
            }
          });
          var num = function (v) {
            return typeof v === 'number' && isFinite(v) ? v : null;
          };
          var rows = (dd.time || [])
            .map(function (dt, i) {
              return {
                date: dt,
                temp: num((dd.temperature_2m_mean || [])[i]),
                rain: num((dd.precipitation_sum || [])[i]),
                soil: soil[dt] ? Math.round((soil[dt][0] / soil[dt][1]) * 1000) / 1000 : null,
              };
            })
            .filter(function (r) {
              return r.temp != null || r.rain != null || r.soil != null;
            });
          return jsonRes(ok(rows));
        })
        .catch(function () {
          return new Response(
            JSON.stringify({ success: false, error: { message: 'The weather history service is not reachable' } }),
            { status: 502, headers: { 'Content-Type': 'application/json' } },
          );
        });
    }
    /* The chat's model on the public site: the keys are Hostinger environment variables on the site's own
       server (/api/ai). This page only shows whether one is connected; it never takes or keeps a key. */
    var aiM =
      isApi(url) && url.match(/\/settings\/ai(\/test|\/key|\/models|\/local|\/local\/models|\/local\/test)?(\?|$)/);
    if (aiM) {
      var am = (init && init.method) || 'GET',
        sub = aiM[1] || '';
      var onHost =
        'AgroCloud AI is built into the system and needs no key. A company model server (optional) is set on the server: Hostinger → Websites → eliteagrocloud.com → Environment variables (LOCAL_AI_URL, LOCAL_AI_MODEL).';
      return of('/api/ai/providers')
        .then(
          function (r) {
            return r.ok ? r.json() : { providers: [] };
          },
          function () {
            return { providers: [] };
          },
        )
        .then(function (j) {
          var pv = (j && j.providers) || [],
            lo = pv.filter(function (x) {
              return x.id === 'agrocloud';
            })[0];
          if (am !== 'GET' && sub !== '/test' && sub !== '/local/test')
            return new Response(JSON.stringify({ success: false, error: { message: onHost } }), {
              status: 400,
              headers: { 'Content-Type': 'application/json' },
            });
          if (sub === '/test')
            return jsonRes(
              ok({
                success: true,
                message: 'AgroCloud AI (built in) is working' + (lo ? '; model server: ' + lo.model : ''),
              }),
            );
          if (sub === '/local/test')
            return jsonRes(
              ok({ ok: !!lo, success: !!lo, message: lo ? 'Connected on the server: ' + lo.model : onHost }),
            );
          if (sub === '/local') return jsonRes(ok({ url: lo ? '(set on the server)' : '', model: lo ? lo.model : '' }));
          return jsonRes(
            ok({
              provider: 'agrocloud',
              model: lo ? lo.model : 'built in',
              hasKey: true,
              keyMasked: 'not needed',
              source: 'built in',
            }),
          );
        });
    }
    var owmM = isApi(url) && url.match(/\/(settings\/openweather(\/test|\/key)?|weather\/(status|current))(\?|$)/);
    if (owmM) {
      var meth = (init && init.method) || 'GET',
        ob = {};
      try {
        ob = init && init.body ? JSON.parse(init.body) : {};
      } catch (e) {}
      var mask = function (k) {
        return k ? k.slice(0, 4) + '••••' + k.slice(-4) : null;
      };
      var owmTry = function (k) {
        return of(
          viaProxy(
            'https://api.openweathermap.org/data/2.5/weather?lat=24.45&lon=54.38&units=metric&appid=' +
              encodeURIComponent(k),
          ),
        )
          .then(function (r) {
            return r.ok
              ? { success: true, message: 'Connected to OpenWeatherMap' }
              : {
                  success: false,
                  message:
                    r.status === 401
                      ? 'This key is not valid (yet). New keys can take up to 2 hours to work.'
                      : 'OpenWeatherMap answered ' + r.status,
                };
          })
          .catch(function () {
            return { success: false, message: 'OpenWeatherMap is not reachable' };
          });
      };
      if (owmM[1] === 'settings/openweather/key') {
        try {
          localStorage.removeItem(OWM_KEY);
        } catch (e) {}
        return Promise.resolve(jsonRes(ok({ hasKey: !!owmKey(), keyMasked: mask(owmKey()) })));
      }
      if (owmM[1] === 'settings/openweather/test') {
        var tk = ob.apiKey === 'USE_SAVED' ? owmKey() : String(ob.apiKey || '').trim();
        return (tk ? owmTry(tk) : Promise.resolve({ success: false, message: 'Enter an API key first' })).then(
          function (t) {
            return jsonRes(ok(t));
          },
        );
      }
      if (owmM[1] === 'settings/openweather' && meth === 'PUT') {
        var nk = String(ob.apiKey || '').trim();
        if (nk) {
          try {
            localStorage.setItem(OWM_KEY, nk);
          } catch (e) {}
        }
        return Promise.resolve(jsonRes(ok({ hasKey: !!owmKey(), keyMasked: mask(owmKey()) })));
      }
      if (owmM[1] === 'settings/openweather')
        return Promise.resolve(
          jsonRes(
            ok({
              hasKey: !!owmKey(),
              keyMasked: mask(owmKey()),
              source: localStorage.getItem(OWM_KEY) ? 'device' : owmKey() ? 'organisation' : null,
            }),
          ),
        );
      if (owmM[1] === 'weather/status') return Promise.resolve(jsonRes(ok({ configured: !!owmKey() })));
      var k2 = owmKey();
      if (!k2)
        return Promise.resolve(
          new Response(JSON.stringify({ success: false, error: { message: 'No OpenWeatherMap key' } }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          }),
        );
      var qw = {};
      (url.split('?')[1] || '').split('&').forEach(function (kv) {
        var a = kv.split('=');
        if (a[0]) qw[a[0]] = decodeURIComponent(a[1] || '');
      });
      if (!qw.lat || !qw.lon) return Promise.resolve(jsonRes(ok(null)));
      return of(
        viaProxy(
          'https://api.openweathermap.org/data/2.5/weather?units=metric&lat=' +
            encodeURIComponent(qw.lat) +
            '&lon=' +
            encodeURIComponent(qw.lon) +
            '&appid=' +
            encodeURIComponent(k2),
        ),
      )
        .then(function (r) {
          if (!r.ok) throw new Error('OpenWeatherMap ' + r.status);
          return r.json();
        })
        .then(function (w) {
          var m = w.main || {};
          return jsonRes(
            ok({
              date: new Date().toISOString().slice(0, 10),
              temperature: { max: m.temp_max, min: m.temp_min, avg: m.temp, feelsLike: m.feels_like },
              humidity: m.humidity,
              rainfall: (w.rain && w.rain['1h']) || 0,
              pressure: m.pressure,
              windSpeed: (w.wind || {}).speed,
              windDirection: (w.wind || {}).deg,
              clouds: (w.clouds || {}).all,
              description: ((w.weather || [])[0] || {}).description || '',
              icon: ((w.weather || [])[0] || {}).icon || '',
            }),
          );
        })
        .catch(function (e) {
          return new Response(JSON.stringify({ success: false, error: { message: e.message } }), {
            status: 502,
            headers: { 'Content-Type': 'application/json' },
          });
        });
    }
    if (
      isApi(url) &&
      /\/settings\/sentinelhub(\/test)?(\?|$)/.test(url) &&
      init &&
      init.method &&
      init.method !== 'GET'
    ) {
      var sb = {};
      try {
        sb = init.body ? JSON.parse(init.body) : {};
      } catch (e) {}
      if (init.method === 'DELETE') {
        try {
          localStorage.removeItem(SAT_KEY);
        } catch (e) {}
        return Promise.resolve(jsonRes({ success: true }));
      }
      return satTest(sb.instanceId, sb.service || 'sentinel-hub').then(function (t) {
        if (/\/test(\?|$)/.test(url))
          return jsonRes(ok({ success: t.success, message: t.message, layers: t.layers, service: t.service }));
        if (!t.success)
          return new Response(JSON.stringify({ success: false, error: { message: t.message } }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          });
        try {
          localStorage.setItem(
            SAT_KEY,
            JSON.stringify({ id: t.id, service: t.service, label: sb.label || null, layer: pickLayer(t.layers) }),
          );
          window.dispatchEvent(new Event('agro:satellite-config'));
        } catch (e) {}
        var c3 = satCfg();
        return jsonRes(
          ok({
            configured: true,
            idMasked: c3.id.slice(0, 4) + '••••-••••-' + c3.id.slice(-4),
            service: c3.service,
            label: c3.label,
            layers: t.layers,
          }),
        );
      });
    }
    if (isApi(url) && /\/satellite\/stats(\?|$)/.test(url) && satCfg()) {
      /* Real time series: the index over the area for each acquisition date, computed on this device from Sentinel-2 (WMS, clipped to the area). */
      var sb2 = {};
      try {
        sb2 = init && init.body ? JSON.parse(init.body) : {};
      } catch (e) {}
      return satSeries(sb2)
        .then(function (rows) {
          return jsonRes(ok(rows));
        })
        .catch(function (e) {
          return new Response(
            JSON.stringify({ success: false, error: { message: 'Sentinel-2: ' + (e.message || 'not reachable') } }),
            { status: 502, headers: { 'Content-Type': 'application/json' } },
          );
        });
    }
    if (isApi(url) && /\/satellite\/scenes(\?|$)/.test(url) && satCfg()) {
      /* Real acquisition dates from the catalogue (WFS); the sample list if it does not answer. */
      var c4 = satCfg(),
        qq = {};
      (url.split('?')[1] || '').split('&').forEach(function (kv) {
        var a2 = kv.split('=');
        if (a2[0]) qq[a2[0]] = decodeURIComponent(a2[1] || '');
      });
      var bb = (qq.bbox || '').split(',').map(Number);
      var wfs =
        SAT_URL[c4.service] +
        'wfs/' +
        c4.id +
        '?SERVICE=WFS&REQUEST=GetFeature&TYPENAMES=DSS2&OUTPUTFORMAT=application/json&SRSNAME=EPSG:4326&MAXFEATURES=100&BBOX=' +
        [bb[1], bb[0], bb[3], bb[2]].join(',') +
        '&TIME=' +
        qq.from +
        '/' +
        qq.to +
        '&MAXCC=' +
        (qq.maxcc || 100);
      /* 100 tiles per page, newest first: the pages are read until the period is complete (as the server does). */
      var all = [];
      function page(n) {
        return of(wfs + '&FEATURE_OFFSET=' + n * 100)
          .then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
          })
          .then(function (g) {
            var f = g.features || [];
            all = all.concat(f);
            return f.length < 100 || n >= 19 ? { features: all } : page(n + 1);
          });
      }
      return page(0)
        .then(function (g) {
          var by = {};
          (g.features || []).forEach(function (f) {
            var pr = f.properties || {};
            var d = String(pr.date || '').slice(0, 10);
            if (!d) return;
            var cl = Number(pr.cloudCoverPercentage);
            if (!by[d])
              by[d] = { date: d, cloud: isFinite(cl) ? Math.round(cl) : null, tiles: 0, time: pr.time || null };
            by[d].tiles++;
            if (isFinite(cl) && (by[d].cloud === null || cl < by[d].cloud)) by[d].cloud = Math.round(cl);
          });
          return jsonRes(
            ok(
              Object.keys(by)
                .sort()
                .reverse()
                .map(function (k) {
                  return by[k];
                }),
            ),
          );
        })
        .catch(function () {
          return jsonRes(body(url, 'GET', null));
        });
    }
    if (isApi(url) && /\/geo\/import\/arcgis(\?|$)/.test(url) && init && init.method === 'POST') {
      var ib = {};
      try {
        ib = init.body ? JSON.parse(init.body) : {};
      } catch (e) {}
      return Promise.all([liveLayer(), liveMeta()]).then(function (r) {
        var fc = r[0] || EMPTYFC,
          rp = demoImport(fc, r[1] || DEMO_META, ib);
        rp.layer.source = fc._live ? 'live' : fc._snapshot ? 'copy' : 'none';
        return jsonRes(ok(rp));
      });
    }
    if (isApi(url) && /\/geo\/layers(\?|$)/.test(url) && (!init || !init.method || init.method === 'GET')) {
      return autoLink().then(function () {
        return jsonRes(body(url, 'GET', null));
      });
    }
    if (
      isApi(url) &&
      /\/(countries|sites|farm-areas|ipm\/field-overview|geo\/model)(\?|$)/.test(url) &&
      (!init || !init.method || init.method === 'GET')
    ) {
      return autoLink().then(function () {
        return jsonRes(body(url, 'GET', null));
      });
    }
    if (isApi(url) && /\/reports\/(harvest|shared\/)/.test(url)) {
      return autoLink().then(function () {
        return jsonRes(body(url, 'GET', null));
      });
    }
    if (isApi(url) && /\/fields(\?|$)/.test(url) && (!init || !init.method || init.method === 'GET')) {
      return autoLink().then(function () {
        return jsonRes(body(url, 'GET', null));
      });
    }
    if (isApi(url) && /\/gis\/layers\/[^/]+\/attributes/.test(url)) {
      /* The shipped copy of Agro_Structures as an attribute table, with each feature's real Location_ID. */
      return fastLayer().then(function (fc) {
        var q = {};
        (url.split('?')[1] || '').split('&').forEach(function (p) {
          var kv = p.split('=');
          if (kv[0]) q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
        });
        var c0 = CONN.filter(function (c) {
            return c.id !== 'layer77';
          })[0],
          linked = !!(c0 && c0.linked_features),
          cnt = {};
        var FE = demoFeatEdits();
        var all = ((fc && fc.features) || []).map(function (f) {
          var a = {};
          for (var k in f.properties) a[k] = f.properties[k];
          if (!a.Location_ID) a.Location_ID = a.Farm_Code || null;
          a = demoApplyEdits(a, a.OBJECTID != null ? a.OBJECTID : f.id);
          if (a.Location_ID)
            cnt[String(a.Location_ID).toUpperCase()] = (cnt[String(a.Location_ID).toUpperCase()] || 0) + 1;
          return {
            id: String(a.OBJECTID != null ? a.OBJECTID : f.id),
            attributes: a,
            linkedFieldId: linked && a.Farm_Name ? 'f' + a.OBJECTID : null,
            linkedName: linked && a.Farm_Name ? a.Farm_Name : null,
          };
        });
        var dup = function (r) {
          return r.attributes.Location_ID && cnt[String(r.attributes.Location_ID).toUpperCase()] > 1;
        };
        var qq = (q.q || '').toUpperCase(),
          rows = all.filter(function (r) {
            if (qq) {
              var hit = false;
              for (var k in r.attributes)
                if (
                  String(r.attributes[k] == null ? '' : r.attributes[k])
                    .toUpperCase()
                    .indexOf(qq) >= 0
                )
                  hit = true;
              if (!hit) return false;
            }
            return q.filter === 'unlinked' ? !r.linkedFieldId : q.filter === 'duplicates' ? dup(r) : true;
          });
        var lim = Number(q.limit) || 25,
          off = Number(q.offset) || 0,
          ln = all.filter(function (r) {
            return r.linkedFieldId;
          }).length;
        var flds = Object.keys((all[0] || {}).attributes || {}),
          cells = {},
          nEd = 0;
        for (var fx in FE) {
          cells[fx] = {};
          for (var ff in FE[fx]) {
            cells[fx][ff] = { by: FE[fx][ff].by, at: FE[fx][ff].at };
            nEd++;
          }
        }
        return jsonRes(
          ok({
            locationField: 'Location_ID',
            fields: flds,
            locked: flds.filter(function (f) {
              return DEMO_LOCKED.test(f);
            }),
            edits: { ready: true, total: nEd, cells: cells },
            rows: rows.slice(off, off + lim),
            total: rows.length,
            counts: { features: all.length, linked: ln, unlinked: all.length - ln, duplicates: all.filter(dup).length },
            lastSyncedAt: (c0 && c0.last_synced_at) || null,
            limit: lim,
            offset: off,
          }),
        );
      });
    }
    if (
      isApi(url) &&
      /\/plantations\/layers\/layer77\/keys(\?|$)/.test(url) &&
      (!init || !init.method || init.method === 'GET')
    ) {
      /* The real fields of Plantation_Product (layer 77), read from ArcGIS by this browser; the sample list when it does not answer. */
      return of(
        'https://services1.arcgis.com/jz3ndhbYV5K9NwI8/arcgis/rest/services/Plantation_Product/FeatureServer/77?f=json',
      )
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(function (m) {
          var fs = ((m && m.fields) || [])
            .filter(function (f) {
              return !/OID|Geometry|Blob|Raster/.test(f.type || '');
            })
            .map(function (f) {
              return f.name;
            });
          if (!fs.length) throw new Error('no fields');
          var base = body(url, 'GET', null).data,
            nm = function (x) {
              return String(x)
                .toLowerCase()
                .replace(/[\s_-]+/g, '');
            },
            cand = {
              locationId: ['Location_ID', 'LocationID', 'Location Id'],
              plantationCode: [
                'Plantation_Code',
                'PlantationCode',
                'Plantation_Product',
                'Plantation_No',
                'Plantation',
                'Code',
              ],
              season: ['Season', 'Fiscal_Year', 'Year'],
              status: ['Status'],
              openedOn: ['Start_Date', 'Open_Date', 'Planting_Date', 'Creation_Date'],
              closedOn: ['End_Date', 'Close_Date', 'Closed_Date'],
              description: ['Description'],
              costCentre: ['Cost_Centre', 'Cost_Center'],
              crop: ['Crop', 'Crop_Type'],
              variety: ['Variety'],
            };
          var saved = window.__demoPlantKeys,
            mp = {};
          if (saved) {
            for (var k in saved) if (fs.indexOf(saved[k]) >= 0) mp[k] = saved[k];
          }
          for (var r in cand) {
            if (mp[r]) continue;
            var hit = fs.filter(function (f) {
              return cand[r].map(nm).indexOf(nm(f)) >= 0;
            })[0];
            if (
              hit &&
              Object.keys(mp)
                .map(function (x) {
                  return mp[x];
                })
                .indexOf(hit) < 0
            )
              mp[r] = hit;
          }
          return jsonRes(ok({ fields: fs, mapping: mp, roles: base.roles, live: true }));
        })
        .catch(function () {
          return jsonRes(body(url, 'GET', null));
        });
    }
    // Tasks › a worker › Map: the shapes of the tasks' Location_IDs and of the other locations of their sites (structures layer copy).
    if (isApi(url) && /\/tasks\/locations(\?|$)/.test(url)) {
      return fastLayer()
        .then(function (fc) {
          var q =
              (url.split('?')[1] || '').split('&').filter(function (p) {
                return p.indexOf('ids=') === 0;
              })[0] || '',
            want = {};
          decodeURIComponent(q.slice(4))
            .split(',')
            .forEach(function (x) {
              x = x.trim().toUpperCase();
              if (x) want[x] = 1;
            });
          var fs = (fc && fc.features) || [],
            sites = {};
          fs.forEach(function (f) {
            var pr = f.properties || {};
            if (want[String(pr.Location_ID || '').toUpperCase()])
              sites[(pr.Zone_Code || '') + '|' + (pr.SITE || '')] = 1;
          });
          var rows = fs
            .filter(function (f) {
              var pr = f.properties || {};
              return (
                pr.Location_ID &&
                f.geometry &&
                (want[String(pr.Location_ID).toUpperCase()] || sites[(pr.Zone_Code || '') + '|' + (pr.SITE || '')])
              );
            })
            .slice(0, 600)
            .map(function (f) {
              var pr = f.properties;
              return {
                location_id: String(pr.Location_ID),
                geometry: f.geometry,
                area_ha: pr.Area_ha != null ? Number(pr.Area_ha) : null,
                field_name: pr.Farm_Name || null,
                structure_type: pr.Structure_Type != null ? String(pr.Structure_Type) : null,
              };
            });
          return jsonRes(ok(rows));
        })
        .catch(function () {
          return jsonRes(ok([]));
        });
    }
    if (isApi(url) && /\/plantations\/locations/.test(url)) {
      return fastLayer().then(function (fc) {
        return jsonRes(ok(demoLocations(fc, url)));
      });
    }
    // Dashboards by role: the demo keeps no records, so every count is zero and every location has no record yet.
    if (isApi(url) && /\/role-dashboards\/(field|farm|executive)(\?|$)/.test(url)) {
      return fastLayer().then(function (fc) {
        var kind = url.match(/role-dashboards\/(\w+)/)[1],
          seen = {},
          locs = [];
        ((fc && fc.features) || []).forEach(function (f) {
          var pr = f.properties || {},
            id = pr.Location_ID || pr.Farm_Code;
          if (!id || seen[id] || !f.geometry) return;
          seen[id] = 1;
          locs.push({
            fieldId: 'demo-' + id,
            name: pr.Farm_Name || id,
            locationId: id,
            shape: f.geometry,
            freshness: 'none',
            lastRecord: null,
            today: [],
            forms: [
              { key: 'ecph', label: 'EC/pH', done: false },
              { key: 'irrigation', label: 'Irrigation', done: false },
              { key: 'fertigation', label: 'Fertigation', done: false },
            ],
          });
        });
        if (kind === 'field')
          return jsonRes(
            ok({
              locations: locs.slice(0, 6),
              returned: [],
              tasks: [],
              week: { submitted: 0, approved: 0, returned: 0 },
            }),
          );
        if (kind === 'farm')
          return jsonRes(
            ok({
              counts: {
                toReview: 0,
                oldestWaiting: null,
                returned: 0,
                locations: locs.length,
                noDataToday: locs.length,
                openTasks: 0,
                lateTasks: 0,
              },
              queue: [],
              locations: locs.slice(0, 400),
              operations: {
                harvestKg: 0,
                harvestPrevKg: 0,
                waterM3: 0,
                waterPrevM3: 0,
                ecIn: null,
                ecOut: null,
                pestHigh: 0,
              },
              gisChanges: [],
              team: [],
            }),
          );
        return jsonRes(
          ok({
            totals: {
              harvestKg: 0,
              tPerHa: null,
              waterM3: 0,
              m3PerHa: null,
              costPerKg: null,
              onTimeShare: null,
              reviewed: 0,
            },
            farms: [],
            alerts: [],
          }),
        );
      });
    }
    if (isApi(url) && /\/gis\/layers\/demo-struct\/features(\?|$)/.test(url)) {
      return fastLayer().then(function (fc) {
        return jsonRes(ok(demoCrops(fc)));
      });
    }
    // Any saved structures layer (GIS configuration map viewer): the same polygons, each with its feature id like the server's.
    if (isApi(url) && /\/gis\/layers\/(?!demo-struct|layer77)[^/]+\/features(\?|$)/.test(url)) {
      return fastLayer().then(function (fc) {
        return jsonRes(
          ok({
            type: 'FeatureCollection',
            features: ((fc && fc.features) || []).map(function (f, i) {
              var a = f.properties || {};
              return {
                type: 'Feature',
                id: 'g' + i,
                geometry: f.geometry,
                properties: Object.assign({}, demoApplyEdits(a, a.OBJECTID != null ? a.OBJECTID : i), {
                  _externalId: String(a.OBJECTID != null ? a.OBJECTID : i),
                }),
              };
            }),
          }),
        );
      });
    }
    /* The layer name says where the polygons came from (the shipped copy first, live once it has arrived). */
    if (isApi(url) && /\/gis\/layers(\?|$)/.test(url) && (!init || !init.method || init.method === 'GET')) {
      return fastLayer().then(function (fc) {
        var live = fc && fc._live;
        return jsonRes(
          ok([
            {
              id: 'demo-struct',
              name: live
                ? 'Agro_Structures (ArcGIS Online · live)'
                : fc && fc._snapshot
                  ? 'Agro_Structures (ArcGIS copy · 15 Nov 2026)'
                  : 'Agro_Structures (ArcGIS not reachable)',
              sourceType: 'arcgis_feature_service',
              featureCount: ((fc && fc.features) || []).length,
              isVisible: true,
              style: { color: '#1f7a4d', fillOpacity: 0.25 },
            },
          ]),
        );
      });
    }
    if (isApi(url) && /\/gis\/layers\/demo-struct\/metadata(\?|$)/.test(url)) {
      /* Live symbology only together with the live polygons; the sample polygons keep the sample legend. */
      return fastLayer()
        .then(function (fc) {
          return fc && fc._live ? liveMeta() : fc && fc._snapshot ? copyMeta() : null;
        })
        .then(function (m) {
          return jsonRes(ok(m || DEMO_META));
        });
    }
    if (isApi(url)) {
      var m = (init && init.method) || 'GET';
      var b = null;
      try {
        b = init && init.body ? JSON.parse(init.body) : null;
      } catch (e) {}
      var rb = body(url, m, b);
      return Promise.resolve(
        new Response(JSON.stringify(rb), {
          status: rb && rb.success === false && rb.error && rb.error.code === 'DEMO' ? 400 : 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );
    }
    if (/socket\.io/.test(url)) return Promise.reject(new TypeError('demo: offline'));
    return of.apply(this, arguments);
  };
  var oo = XMLHttpRequest.prototype.open,
    os = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) {
    this.__u = String(u);
    this.__m = m;
    return oo.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function (data) {
    if (!isApi(this.__u)) return os.apply(this, arguments);
    var x = this,
      b = null;
    try {
      b = data ? JSON.parse(data) : null;
    } catch (e) {}
    var t = JSON.stringify(body(x.__u, x.__m, b));
    ['readyState', 'status', 'responseText', 'response', 'statusText'].forEach(function (k) {
      Object.defineProperty(x, k, {
        configurable: true,
        get: function () {
          return { readyState: 4, status: 200, responseText: t, response: t, statusText: 'OK' }[k];
        },
      });
    });
    x.getAllResponseHeaders = function () {
      return 'content-type: application/json\r\n';
    };
    x.getResponseHeader = function (h) {
      return /content-type/i.test(h) ? 'application/json' : null;
    };
    setTimeout(function () {
      x.onreadystatechange && x.onreadystatechange();
      x.dispatchEvent(new Event('readystatechange'));
      x.onload && x.onload();
      x.dispatchEvent(new Event('load'));
      x.onloadend && x.onloadend();
      x.dispatchEvent(new Event('loadend'));
    }, 30);
  };
})();

(function () {
  /* Demo only: there is no server here, so satellite tiles are drawn in the browser
     from a smooth pseudo-random field coloured with the same legend as the real index. */
  var CAT = null;
  function cat() {
    if (!CAT) {
      try {
        CAT = JSON.parse(localStorage.getItem('__satcat') || 'null');
      } catch (e) {}
    }
    return CAT;
  }
  function h(x, y, s) {
    var n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function noise(x, y, s) {
    var xi = Math.floor(x),
      yi = Math.floor(y),
      xf = x - xi,
      yf = y - yi;
    var u = xf * xf * (3 - 2 * xf),
      v = yf * yf * (3 - 2 * yf);
    var a = h(xi, yi, s),
      b = h(xi + 1, yi, s),
      c = h(xi, yi + 1, s),
      d = h(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function field(x, y, s, res) {
    res = res || 1;
    var B = Math.max(420, res * 20);
    /* fields: blocks of ~400 m with their own crop vigour, plus soft variation inside */
    var bx = Math.floor(x / B),
      by = Math.floor(y / (B * 0.9)),
      edge = Math.abs(((x / B) % 1) - 0.5) > 0.47 || Math.abs(((y / (B * 0.9)) % 1) - 0.5) > 0.47 ? 0.25 : 0;
    var blk = h(bx, by, Math.floor(s));
    var v = 0.55 * blk + 0.25 * noise(x / 9000, y / 9000, s) + 0.2 * noise(x / (B / 3), y / (B / 3), s + 2) - edge;
    return Math.max(0, Math.min(1, v));
  }
  function hex(c) {
    return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  }
  function ramp(leg, v) {
    if (v <= leg[0].value) return hex(leg[0].color);
    for (var i = 1; i < leg.length; i++) {
      if (v <= leg[i].value) {
        var t = (v - leg[i - 1].value) / (leg[i].value - leg[i - 1].value);
        var a = hex(leg[i - 1].color),
          b = hex(leg[i].color);
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      }
    }
    return hex(leg[leg.length - 1].color);
  }
  var RANGE = {
    NDVI: [-0.1, 0.85],
    NDRE: [-0.1, 0.6],
    EVI: [-0.1, 0.9],
    SAVI: [-0.1, 0.7],
    NDWI: [-0.7, 0.3],
    NDMI: [-0.4, 0.5],
    NDII: [-0.4, 0.5],
    MSI: [0.3, 1.8],
    BSI: [-0.4, 0.4],
  };
  /* No configuration ID on this device: an empty (transparent) tile, never invented imagery. */
  var BLANK =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
  function tile() {
    return BLANK;
  }
  window.__SATCAT = window.__AGRO_SATCAT_FULL__ || [];
  var d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true,
    enumerable: true,
    get: function () {
      return d.get.call(this);
    },
    set: function (v) {
      if (typeof v === 'string' && v.indexOf('/satellite/wms') >= 0) {
        try {
          v = (window.__devSat && window.__devSat.tileUrl(v)) || tile(v);
        } catch (e) {}
      } else if (typeof v === 'string') {
        var w = wxTile(v);
        if (w) v = w;
      }
      d.set.call(this, v);
    },
  });
  /* Weather map tiles (GIS map weather layers): OpenWeatherMap straight from the browser with the device or organisation key. */
  function wxTile(u) {
    var m = String(u).match(
      /\/weather\/tiles\/(temp_new|wind_new|precipitation_new|clouds_new|pressure_new)\/(\d+)\/(\d+)\/(\d+)(\.png)?/,
    );
    if (!m) return null;
    var k = window.__devSat && window.__devSat.owm ? window.__devSat.owm() : '';
    return k
      ? window.__AGRO_DEMO_PROXY__ && k === 'proxy'
        ? String(window.__AGRO_DEMO_PROXY__).replace(/\/+$/, '') +
          '/owm-tile/' +
          m[1] +
          '/' +
          m[2] +
          '/' +
          m[3] +
          '/' +
          m[4] +
          '.png'
        : 'https://tile.openweathermap.org/map/' +
          m[1] +
          '/' +
          m[2] +
          '/' +
          m[3] +
          '/' +
          m[4] +
          '.png?appid=' +
          encodeURIComponent(k)
      : BLANK;
  }
  var of = window.fetch;
  window.fetch = function (u, o) {
    var s = typeof u === 'string' ? u : (u && u.url) || '';
    if (s.indexOf('/satellite/wms') >= 0) {
      var live = window.__devSat && window.__devSat.tileUrl(s);
      return of(live || tile(s));
    }
    var w = wxTile(s);
    if (w) return of(w);
    return of.apply(this, arguments);
  };
})();
