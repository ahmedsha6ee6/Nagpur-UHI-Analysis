// ============================================================
// NAGPUR DISTRICT LST
// WINTER | 2017–2025 | 30 m
// LANDSAT 8 + LANDSAT 9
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


// ------------------------------------------------------------
// 3. LANDSAT CLOUD / SHADOW MASK
// ------------------------------------------------------------

function maskLandsat(image) {

  var qa = image.select('QA_PIXEL');

  // Bits:
  // 1 = Dilated cloud
  // 2 = Cirrus
  // 3 = Cloud
  // 4 = Cloud shadow
  // 5 = Snow

  var mask =
    qa.bitwiseAnd(1 << 1).eq(0)
    .and(qa.bitwiseAnd(1 << 2).eq(0))
    .and(qa.bitwiseAnd(1 << 3).eq(0))
    .and(qa.bitwiseAnd(1 << 4).eq(0))
    .and(qa.bitwiseAnd(1 << 5).eq(0));

  // Remove saturated pixels
  var saturation =
    image.select('QA_RADSAT').eq(0);

  return image
    .updateMask(mask)
    .updateMask(saturation);
}


// ------------------------------------------------------------
// 4. CONVERT ST_B10 TO CELSIUS
// ------------------------------------------------------------

function convertLST(image) {

  var lst = image
    .select('ST_B10')
    .multiply(0.00341802)
    .add(149.0)
    .subtract(273.15)
    .rename('LST');

  // Keep physically reasonable values
  var valid =
    lst.gt(-20)
       .and(lst.lt(70));

  return lst
    .updateMask(valid)
    .copyProperties(
      image,
      ['system:time_start']
    );
}


// ------------------------------------------------------------
// 5. GET LANDSAT 8 + 9 WINTER COLLECTION
// ------------------------------------------------------------

function getLandsatWinter(year) {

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


  var landsat8 =
    ee.ImageCollection(
      'LANDSAT/LC08/C02/T1_L2'
    );

  var landsat9 =
    ee.ImageCollection(
      'LANDSAT/LC09/C02/T1_L2'
    );


  var collection =
    landsat8
      .merge(landsat9)
      .filterBounds(region)
      .filterDate(
        startDate,
        endDate
      )
      .filter(
        ee.Filter.lt(
          'CLOUD_COVER',
          70
        )
      )
      .map(maskLandsat)
      .map(convertLST);


  return collection;
}


// ------------------------------------------------------------
// 6. CREATE WINTER LST
// ------------------------------------------------------------

function createLSTWinter(year) {

  var collection =
    getLandsatWinter(year);


  var lst =
    collection
      .median()
      .clip(region)
      .rename('LST')
      .toFloat();


  return lst;
}


// ------------------------------------------------------------
// 7. CHECK IMAGE COUNTS
// ------------------------------------------------------------

print(
  '=============================='
);

print(
  'LANDSAT WINTER IMAGE COUNTS'
);

print(
  '=============================='
);


for (
  var year = START_YEAR;
  year <= END_YEAR;
  year++
) {

  print(
    'Winter ' +
    year +
    ' (' +
    year +
    '-' +
    (year + 1) +
    ') images:',
    getLandsatWinter(year).size()
  );

}


// ------------------------------------------------------------
// 8. DISPLAY 2017–2018 WINTER
// ------------------------------------------------------------

var lst2017 =
  createLSTWinter(2017);


Map.addLayer(
  lst2017,
  {
    min: 15,
    max: 40,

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
  'LST Winter 2017-2018'
);


// ------------------------------------------------------------
// 9. PRINT 2017 LST
// ------------------------------------------------------------

print(
  'Winter 2017–2018 LST:',
  lst2017
);


// ------------------------------------------------------------
// 10. EXPORT 2017–2025
// ------------------------------------------------------------

for (
  var year = START_YEAR;
  year <= END_YEAR;
  year++
) {

  var lst =
    createLSTWinter(year);


  Export.image.toDrive({

    image: lst,

    description:
      'LST_' +
      year +
      '_Winter_Nagpur',

    folder:
      'Nagpur_LST_Winter_2017_2025',

    fileNamePrefix:
      'LST_' +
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