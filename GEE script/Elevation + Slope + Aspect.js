// ============================================================
// SRTM DEM - NAGPUR DISTRICT
// Elevation + Slope + Aspect
// Native resolution: ~30 m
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
// 2. LOAD SRTM DEM
// ------------------------------------------------------------

var dem = ee.Image('USGS/SRTMGL1_003')
  .select('elevation')
  .clip(region);


// ------------------------------------------------------------
// 3. ELEVATION
// ------------------------------------------------------------

var elevation = dem.rename('Elevation');

Map.addLayer(
  elevation,
  {
    min: 200,
    max: 500,
    palette: [
      '006400',
      '7FFF00',
      'FFFF00',
      'FFA500',
      'FF0000'
    ]
  },
  'Elevation'
);


// ------------------------------------------------------------
// 4. SLOPE
// ------------------------------------------------------------

var slope = ee.Terrain.slope(dem)
  .rename('Slope');

Map.addLayer(
  slope,
  {
    min: 0,
    max: 30,
    palette: [
      'FFFFFF',
      'FFFF00',
      'FFA500',
      'FF0000'
    ]
  },
  'Slope'
);


// ------------------------------------------------------------
// 5. ASPECT
// ------------------------------------------------------------

var aspect = ee.Terrain.aspect(dem)
  .rename('Aspect');

Map.addLayer(
  aspect,
  {
    min: 0,
    max: 360,
    palette: [
      '0000FF',
      '00FFFF',
      '00FF00',
      'FFFF00',
      'FF0000',
      'FF00FF',
      '0000FF'
    ]
  },
  'Aspect'
);


// ------------------------------------------------------------
// 6. PRINT INFORMATION
// ------------------------------------------------------------

print('DEM:', dem);
print('Elevation:', elevation);
print('Slope:', slope);
print('Aspect:', aspect);


// ------------------------------------------------------------
// 7. EXPORT DEM / ELEVATION
// ------------------------------------------------------------

Export.image.toDrive({

  image: elevation,

  description:
    'Elevation_Nagpur',

  folder:
    'Nagpur_Terrain',

  fileNamePrefix:
    'Elevation_Nagpur',

  region:
    region,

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


// ------------------------------------------------------------
// 8. EXPORT SLOPE
// ------------------------------------------------------------

Export.image.toDrive({

  image: slope,

  description:
    'Slope_Nagpur',

  folder:
    'Nagpur_Terrain',

  fileNamePrefix:
    'Slope_Nagpur',

  region:
    region,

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


// ------------------------------------------------------------
// 9. EXPORT ASPECT
// ------------------------------------------------------------

Export.image.toDrive({

  image: aspect,

  description:
    'Aspect_Nagpur',

  folder:
    'Nagpur_Terrain',

  fileNamePrefix:
    'Aspect_Nagpur',

  region:
    region,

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