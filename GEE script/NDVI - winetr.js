// ============================================================
// NAGPUR DISTRICT NDVI
// WINTER | 2017–2025 | 30 m
// SENTINEL-2 SURFACE REFLECTANCE
// ============================================================


// ------------------------------------------------------------
// 1. NAGPUR DISTRICT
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

// Winter:
// September 1 → March 1 of following year

var START_MONTH = 9;
var START_DAY = 1;

var END_MONTH = 3;
var END_DAY = 1;

var MAX_CLOUD_PROBABILITY = 40;


// ------------------------------------------------------------
// 3. MASK IMAGE EDGES
// ------------------------------------------------------------

function maskEdges(image) {

  var edgeMask1 = image.select('B8A').mask();
  var edgeMask2 = image.select('B9').mask();

  return image
    .updateMask(edgeMask1)
    .updateMask(edgeMask2);
}


// ------------------------------------------------------------
// 4. CLOUD PROBABILITY MASK
// ------------------------------------------------------------

function maskClouds(image) {

  var cloudProbability =
    ee.Image(image.get('cloud_mask'))
      .select('probability');

  var cloudMask =
    cloudProbability.lt(MAX_CLOUD_PROBABILITY);

  return image.updateMask(cloudMask);
}


// ------------------------------------------------------------
// 5. GET SENTINEL-2 COLLECTION
// ------------------------------------------------------------

function getSentinel2Winter(year) {

  var startDate = ee.Date.fromYMD(
    year,
    START_MONTH,
    START_DAY
  );

  var endDate = ee.Date.fromYMD(
    year + 1,
    END_MONTH,
    END_DAY
  );


  // Sentinel-2 Surface Reflectance
  var s2 =
    ee.ImageCollection(
      'COPERNICUS/S2_SR_HARMONIZED'
    )
    .filterBounds(region)
    .filterDate(
      startDate,
      endDate
    )
    .filter(
      ee.Filter.lt(
        'CLOUDY_PIXEL_PERCENTAGE',
        80
      )
    )
    .map(maskEdges);


  // Sentinel-2 Cloud Probability
  var clouds =
    ee.ImageCollection(
      'COPERNICUS/S2_CLOUD_PROBABILITY'
    )
    .filterBounds(region)
    .filterDate(
      startDate,
      endDate
    );


  // Match Sentinel-2 images with
  // their cloud-probability images

  var joined =
    ee.Join.saveFirst('cloud_mask').apply({

      primary: s2,

      secondary: clouds,

      condition:
        ee.Filter.equals({
          leftField: 'system:index',
          rightField: 'system:index'
        })
    });


  // Apply cloud mask

  var masked =
    ee.ImageCollection(joined)
      .map(maskClouds);


  return masked;
}


// ------------------------------------------------------------
// 6. CREATE NDVI
// ------------------------------------------------------------

function createNDVIWinter(year) {

  var collection =
    getSentinel2Winter(year);


  var ndviCollection =
    collection.map(function(image) {

      // NDVI = (NIR - RED) / (NIR + RED)
      // Sentinel-2:
      // B8 = NIR
      // B4 = RED

      var ndvi =
        image
          .normalizedDifference(
            ['B8', 'B4']
          )
          .rename('NDVI');


      return ndvi.copyProperties(
        image,
        ['system:time_start']
      );

    });


  // Seasonal median composite

  var ndvi =
    ndviCollection
      .median()
      .clip(region)
      .rename('NDVI')
      .toFloat();


  return ndvi;
}


// ------------------------------------------------------------
// 7. CHECK IMAGE COUNTS
// ------------------------------------------------------------

print(
  '=============================='
);

print(
  'SENTINEL-2 WINTER IMAGE COUNTS'
);

print(
  '=============================='
);


for (
  var year = START_YEAR;
  year <= END_YEAR;
  year++
) {

  var collection =
    getSentinel2Winter(year);


  print(
    'Winter ' +
    year +
    ' (' +
    year +
    '-' +
    (year + 1) +
    ') images:',
    collection.size()
  );
}


// ------------------------------------------------------------
// 8. DISPLAY 2017–2018 WINTER
// ------------------------------------------------------------

var ndvi2017 =
  createNDVIWinter(2017);


Map.addLayer(
  ndvi2017,
  {
    min: -0.2,
    max: 0.8,

    palette: [
      '8c510a',
      'd8b365',
      'f6e8c3',
      'c7eae5',
      '5ab4ac',
      '01665e'
    ]
  },
  'NDVI Winter 2017-2018'
);


// ------------------------------------------------------------
// 9. EXPORT 2017–2025
// ------------------------------------------------------------

for (
  var year = START_YEAR;
  year <= END_YEAR;
  year++
) {

  var ndvi =
    createNDVIWinter(year);


  Export.image.toDrive({

    image: ndvi,

    description:
      'NDVI_' +
      year +
      '_Winter_Nagpur',

    folder:
      'Nagpur_NDVI_Winter_2017_2025',

    fileNamePrefix:
      'NDVI_' +
      year +
      '_Winter_Nagpur',

    region:
      region,

    scale:
      30,

    crs:
      'EPSG:4326',

    maxPixels:
      1e13,

    fileFormat:
      'GeoTIFF',

    formatOptions: {
      cloudOptimized: true
    }

  });
}