// ============================================================
// NAGPUR DISTRICT LST — 2017 TO 2025
// SUMMER | 30 METERS | LANDSAT 8 + 9
// ============================================================

// ------------------------------------------------------------
// 1. STUDY AREA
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

var START_MONTH = 3;   // March
var START_DAY = 1;

var END_MONTH = 9;     // September 1 = end of August
var END_DAY = 1;


// ------------------------------------------------------------
// 3. LANDSAT CLOUD MASK
// ------------------------------------------------------------

function maskLandsat(image) {

  var qa = image.select('QA_PIXEL');

  // Remove:
  // Bit 1 = Dilated Cloud
  // Bit 2 = Cirrus
  // Bit 3 = Cloud
  // Bit 4 = Cloud Shadow
  // Bit 5 = Snow

  var mask = qa.bitwiseAnd(1 << 1).eq(0)
    .and(qa.bitwiseAnd(1 << 2).eq(0))
    .and(qa.bitwiseAnd(1 << 3).eq(0))
    .and(qa.bitwiseAnd(1 << 4).eq(0))
    .and(qa.bitwiseAnd(1 << 5).eq(0));

  // Remove saturated pixels
  var saturation = image.select('QA_RADSAT').eq(0);

  // Surface temperature band
  var lst = image.select('ST_B10')
    .multiply(0.00341802)
    .add(149.0)
    .subtract(273.15)
    .rename('LST');

  // Keep only physically valid LST
  var validLST = lst.gt(-20).and(lst.lt(70));

  return lst
    .updateMask(mask)
    .updateMask(saturation)
    .updateMask(validLST)
    .copyProperties(image, ['system:time_start']);
}


// ------------------------------------------------------------
// 4. FUNCTION TO GET LANDSAT COLLECTION
// ------------------------------------------------------------

function getLandsat(year) {

  var startDate = ee.Date.fromYMD(
    year,
    START_MONTH,
    START_DAY
  );

  var endDate = ee.Date.fromYMD(
    year,
    END_MONTH,
    END_DAY
  );

  var landsat8 = ee.ImageCollection(
    'LANDSAT/LC08/C02/T1_L2'
  );

  var landsat9 = ee.ImageCollection(
    'LANDSAT/LC09/C02/T1_L2'
  );

  var collection = landsat8
    .merge(landsat9)
    .filterBounds(region)
    .filterDate(startDate, endDate)
    .filter(ee.Filter.lt('CLOUD_COVER', 70))
    .map(maskLandsat);

  return collection;
}


// ------------------------------------------------------------
// 5. CHECK IMAGE COUNT
// ------------------------------------------------------------

print('==============================');
print('LST IMAGE COUNTS');
print('==============================');

for (var y = START_YEAR; y <= END_YEAR; y++) {

  var collection = getLandsat(y);

  print(
    'Summer ' + y + ' image count:',
    collection.size()
  );
}


// ------------------------------------------------------------
// 6. CREATE YEARLY LST COMPOSITES
// ------------------------------------------------------------

for (var year = START_YEAR; year <= END_YEAR; year++) {

  var collection = getLandsat(year);

  // Median composite reduces clouds and temporary noise
  var lst = collection
    .median()
    .clip(region)
    .rename('LST');

  // ----------------------------------------------------------
  // Display first year only
  // ----------------------------------------------------------

  if (year === START_YEAR) {

    Map.addLayer(
      lst,
      {
        min: 20,
        max: 55,
        palette: [
          '040274',
          '2c7bb6',
          '00a6ca',
          '00ccbc',
          '90eb9d',
          'ffff8c',
          'f9d057',
          'f29e2e',
          'e76818',
          'd7191c'
        ]
      },
      'LST Summer ' + year
    );
  }


  // ----------------------------------------------------------
  // EXPORT
  // ----------------------------------------------------------

  Export.image.toDrive({

    image: lst,

    description:
      'LST_' + year + '_Summer_Nagpur',

    folder:
      'Nagpur_LST_2017_2025',

    fileNamePrefix:
      'LST_' + year + '_Summer_Nagpur',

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