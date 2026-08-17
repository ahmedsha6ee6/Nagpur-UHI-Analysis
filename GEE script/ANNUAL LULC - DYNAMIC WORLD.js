// ============================================================
// ANNUAL LULC - DYNAMIC WORLD
// NAGPUR DISTRICT
// 2017–2025
// Export resolution: 30 m
// ============================================================


// ------------------------------------------------------------
// 1. LOAD NAGPUR DISTRICT
// ------------------------------------------------------------

var nagpur = ee.FeatureCollection(
  'projects/deft-effect-503713-e4/assets/Nagpur_District'
);

var region = nagpur.geometry();

Map.centerObject(nagpur, 9);

Map.addLayer(
  nagpur,
  {color: 'red'},
  'Nagpur District'
);


// ------------------------------------------------------------
// 2. SETTINGS
// ------------------------------------------------------------

var START_YEAR = 2017;
var END_YEAR = 2025;


// Dynamic World classes
var CLASS_NAMES = [
  'water',
  'trees',
  'grass',
  'flooded_vegetation',
  'crops',
  'shrub_and_scrub',
  'built',
  'bare',
  'snow_and_ice'
];


// ------------------------------------------------------------
// 3. LULC COLOUR PALETTE
// ------------------------------------------------------------

var LULC_PALETTE = [
  '419BDF',  // 0 Water
  '397D49',  // 1 Trees
  '88B053',  // 2 Grass
  '7A87C6',  // 3 Flooded vegetation
  'E49635',  // 4 Crops
  'DFC35A',  // 5 Shrub & scrub
  'C4281B',  // 6 Built
  'A59B8F',  // 7 Bare
  'B39FE1'   // 8 Snow & ice
];


// ------------------------------------------------------------
// 4. FUNCTION TO CREATE ANNUAL LULC
// ------------------------------------------------------------

function createAnnualLULC(year) {

  var startDate = ee.Date.fromYMD(
    year,
    1,
    1
  );

  var endDate = ee.Date.fromYMD(
    year + 1,
    1,
    1
  );


  // Load Dynamic World

  var dw = ee.ImageCollection(
    'GOOGLE/DYNAMICWORLD/V1'
  )
  .filterBounds(region)
  .filterDate(
    startDate,
    endDate
  );


  print(
    'Dynamic World image count - ' + year,
    dw.size()
  );


  // ----------------------------------------------------------
  // Annual median probability
  // ----------------------------------------------------------

  var probabilities =
    dw.select(CLASS_NAMES)
      .median();


  // ----------------------------------------------------------
  // Select class with highest probability
  // ----------------------------------------------------------

  var lulc =
    probabilities
      .toArray()
      .arrayArgmax()
      .arrayGet([0])
      .rename('LULC')
      .clip(region)
      .toByte();


  return lulc;
}


// ------------------------------------------------------------
// 5. DISPLAY 2017 FOR CHECKING
// ------------------------------------------------------------

var lulc2017 =
  createAnnualLULC(2017);

Map.addLayer(
  lulc2017,
  {
    min: 0,
    max: 8,
    palette: LULC_PALETTE
  },
  'LULC 2017'
);

print(
  'LULC 2017',
  lulc2017
);


// ------------------------------------------------------------
// 6. EXPORT 2017–2025
// ------------------------------------------------------------

for (
  var year = START_YEAR;
  year <= END_YEAR;
  year++
) {

  var lulc =
    createAnnualLULC(year);


  Export.image.toDrive({

    image: lulc,

    description:
      'LULC_' +
      year +
      '_Nagpur',

    folder:
      'Nagpur_LULC_Annual_2017_2025',

    fileNamePrefix:
      'LULC_' +
      year +
      '_Nagpur',

    region:
      region,

    // OUR FINAL WORKING RESOLUTION
    scale:
      30,

    maxPixels:
      1e13,

    fileFormat:
      'GeoTIFF',

    formatOptions: {
      cloudOptimized: true
    }

  });
}