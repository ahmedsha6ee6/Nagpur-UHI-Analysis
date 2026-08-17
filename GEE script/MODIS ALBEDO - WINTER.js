// ============================================================
// MODIS ALBEDO - WINTER
// NAGPUR DISTRICT
// MCD43A3 V6.1
// Reference years: 2017–2025
// Winter YYYY = Sep YYYY – Feb YYYY+1
// Native resolution: 500 m
// Export grid: 30 m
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


// ------------------------------------------------------------
// 3. MODIS QUALITY MASK
// ------------------------------------------------------------

function maskAlbedoQuality(image) {

  var qa = image.select(
    'BRDF_Albedo_Band_Mandatory_Quality_shortwave'
  );

  var good = qa.bitwiseAnd(1).eq(0);

  return image
    .updateMask(good)
    .select('Albedo_WSA_shortwave')
    .multiply(0.001)
    .copyProperties(image, ['system:time_start']);
}


// ------------------------------------------------------------
// 4. CREATE WINTER ALBEDO
// ------------------------------------------------------------

function createWinterAlbedo(year) {

  var startDate = ee.Date.fromYMD(
    year,
    9,
    1
  );

  var endDate = ee.Date.fromYMD(
    year + 1,
    3,
    1
  );


  var albedo = ee.ImageCollection(
    'MODIS/061/MCD43A3'
  )
  .filterBounds(region)
  .filterDate(
    startDate,
    endDate
  )
  .map(maskAlbedoQuality);


  print(
    'Winter Albedo images - ' + year,
    albedo.size()
  );


  // Seasonal median

  var seasonalAlbedo =
    albedo
      .median()
      .rename('Albedo')
      .clip(region);


  return seasonalAlbedo;
}


// ------------------------------------------------------------
// 5. DISPLAY WINTER 2017
// ------------------------------------------------------------

var albedoWinter2017 =
  createWinterAlbedo(2017);


Map.addLayer(
  albedoWinter2017,
  {
    min: 0,
    max: 0.6,
    palette: [
      '0000FF',
      '00FFFF',
      '00FF00',
      'FFFF00',
      'FF0000'
    ]
  },
  'Albedo Winter 2017'
);


// ------------------------------------------------------------
// 6. EXPORT WINTER 2017–2025
// ------------------------------------------------------------

for (
  var year = START_YEAR;
  year <= END_YEAR;
  year++
) {

  var albedo =
    createWinterAlbedo(year);


  Export.image.toDrive({

    image: albedo,

    description:
      'Albedo_Winter_' +
      year +
      '_Nagpur',

    folder:
      'Nagpur_Albedo_Winter_2017_2025',

    fileNamePrefix:
      'Albedo_Winter_' +
      year +
      '_Nagpur',

    region:
      region,

    // Our common working grid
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