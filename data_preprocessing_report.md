# Data Preprocessing Report
**Project:** Deep Learning-Based Temporal Urban Heat Island (UHI) Change Detection Using Satellite Imagery  
**Study Area:** Nagpur District

## 1. Introduction
This report explains the critical transformations your dataset underwent to transition from **Raw Satellite Imagery** (as captured by satellites in space) to **Processed Data** (the ready-to-use `.tif` files in your `PROCESSED_30M` folder). Understanding this pipeline is crucial for defending your methodology to your mentor.

---

## 2. Key Terminology Explained

### What is a CRS (Coordinate Reference System)?
Imagine trying to peel an orange and flatten the skin onto a table—it tears and distorts. The Earth is a 3D sphere, but maps and computer screens are 2D flat surfaces. A **CRS** is the mathematical formula used to flatten the Earth.
*   **The Problem:** If you don't flatten the Earth correctly for your specific location, your map will be distorted (distances will be wrong, shapes will be stretched). 
*   **The Solution:** For this project, the data was projected into **EPSG:32644 (UTM Zone 44N)**. This is a specific metric projection designed exactly for central India (including Nagpur). Because of this CRS, every pixel in your data represents exactly 30x30 meters in the real world.

### What is Spatial Resolution?
Spatial resolution refers to the size of one pixel on the ground. 
*   **The Problem:** Different satellites have different cameras. Landsat captures temperature at 100m resolution, but captures colors at 30m resolution. Elevation data might be at 90m resolution. A Deep Learning model (like a CNN) will crash if you try to stack a 100x100 pixel image on top of a 50x50 pixel image.
*   **The Solution:** During preprocessing, all data was **Resampled** (mathematically stretched or shrunk) to a uniform **30m resolution**. This guarantees that pixel (x=50, y=100) in your Elevation map perfectly aligns with pixel (x=50, y=100) in your Temperature map.

---

## 3. The Transformation Journey: Raw to Processed

Here is exactly what was done to the raw data in Google Earth Engine before it reached your Google Drive:

### Step 1: Cloud Masking & Compositing
*   **Raw Data:** Satellites take pictures every few days, but often the city is covered in clouds, shadows, or sensor errors.
*   **Processing:** The Earth Engine script grabbed *all* the images over a season (e.g., all of Summer 2018), threw away any pixels covered by clouds, and took the "Median" average of the clear pixels. This creates a single, perfect, cloud-free composite image for that season.

### Step 2: Band Math (Index Calculation)
*   **Raw Data:** Satellites do not have an "NDVI" camera or an "Urban Heat" camera. They only have sensors for raw light wavelengths (Red, Green, Blue, Near-Infrared, Thermal).
*   **Processing:** Mathematical formulas were applied to the raw light bands to create your indices:
    *   **NDVI (Vegetation):** `(Near Infrared - Red) / (Near Infrared + Red)`
    *   **NDBI (Buildings):** `(Shortwave Infrared - Near Infrared) / (Shortwave Infrared + Near Infrared)`
    *   **LST (Temperature):** Complex physics algorithms converting raw thermal radiation into actual degrees Celsius.

### Step 3: Clipping to the Study Area
*   **Raw Data:** A satellite image captures a massive 185km x 185km square chunk of the Earth, which includes areas far outside your study zone.
*   **Processing:** A digital cookie-cutter (a shapefile of the Nagpur district boundary) was used to **Clip** the data. Everything outside Nagpur was deleted, saving massive amounts of storage space and computational power.

### Step 4: Exporting as GeoTIFFs
*   **Raw Data:** Stored in Google's massive cloud servers.
*   **Processing:** The final grids were exported as `.tif` (GeoTIFF) files. A GeoTIFF is just like a normal `.png` or `.jpeg` image, except it has geographic coordinates hidden in its metadata, allowing Python libraries (like `rasterio`) to know exactly where in the world the image belongs.

## 4. Conclusion
By using the `PROCESSED_30M` data, you are bypassing months of tedious data-cleaning. Your Deep Learning models are receiving pristine, mathematically aligned, cloud-free data, allowing the neural networks to focus entirely on learning the relationships between vegetation, buildings, and heat.
