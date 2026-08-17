// ============================================================
// NAGPUR DISTRICT NDWI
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

var START_MONTH = 9;
var START_DAY = 1;

var END_MONTH = 3;
var END_DAY = 1;

var MAX_CLOUD_PROBABILITY = 40;


// ------------------------------------------------------------
// 3. MASK EDGES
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

  return image.updateMask(
    cloudProbability.lt(MAX_CLOUD_PROBABILITY)
  );
}


// ------------------------------------------------------------
// 5. SENTINEL-2 WINTER COLLECTION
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

  var s2 =
    ee.ImageCollection(
      'COPERNICUS/S2_SR_HARMONIZED'
    )
    .filterBounds(region)
    .filterDate(startDate, endDate)
    .filter(
      ee.Filter.lt(
        'CLOUDY_PIXEL_PERCENTAGE',
        80
      )
    )
    .map(maskEdges);

  var clouds =
    ee.ImageCollection(
      'COPERNICUS/S2_CLOUD_PROBABILITY'
    )
    .filterBounds(region)
    .filterDate(startDate, endDate);

  var joined =
    ee.Join.saveFirst('cloud_mask').apply({

      primary: s2,

      secondary: clouds,

      condition: ee.Filter.equals({
        leftField: 'system:index',
        rightField: 'system:index'
      })

    });

  return ee.ImageCollection(joined)
    .map(maskClouds);
}


// ------------------------------------------------------------
// 6. CREATE NDWI
// ------------------------------------------------------------

function createNDWIWinter(year) {

  var collection =
    getSentinel2Winter(year);

  var ndwiCollection =
    collection.map(function(image) {

      var ndwi =
        image
          .normalizedDifference(['B3', 'B8'])
          .rename('NDWI');

      return ndwi.copyProperties(
        image,
        ['system:time_start']
      );

    });

  return ndwiCollection
    .median()
    .clip(region)
    .rename('NDWI')
    .toFloat();
}


// ------------------------------------------------------------
// 7. IMAGE COUNTS
// ------------------------------------------------------------

for (
  var year = START_YEAR;
  year <= END_YEAR;
  year++
) {

  print(
    'Winter ' + year +
    ' (' + year + '-' + (year + 1) + ') images:',
    getSentinel2Winter(year).size()
  );

}


// ------------------------------------------------------------
// 8. DISPLAY 2017 WINTER
// ------------------------------------------------------------

var ndwi2017 =
  createNDWIWinter(2017);

Map.addLayer(
  ndwi2017,
  {
    min: -0.5,
    max: 0.5,
    palette: [
      '8c510a',
      'd8b365',
      'f6e8c3',
      'c7eae5',
      '5ab4ac',
      '01665e'
    ]
  },
  'NDWI Winter 2017-2018'
);


// ------------------------------------------------------------
// 9. EXPORT 2017–2025
// ------------------------------------------------------------

for (
  var year = START_YEAR;
  year <= END_YEAR;
  year++
) {

  var ndwi =
    createNDWIWinter(year);

  Export.image.toDrive({

    image: ndwi,

    description:
      'NDWI_' +
      year +
      '_Winter_Nagpur',

    folder:
      'Nagpur_NDWI_Winter_2017_2025',

    fileNamePrefix:
      'NDWI_' +
      year +
      '_Winter_Nagpur',

    region: region,

    scale: 30,

    crs: 'EPSG:4326',

    maxPixels: 1e13,

    fileFormat: 'GeoTIFF',

    formatOptions: {
      cloudOptimized: true
    }

  });
}