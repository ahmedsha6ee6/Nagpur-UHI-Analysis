# Deep Learning-Based Temporal UHI Change Detection
**Study Area:** Nagpur District (2017–2025)

## 📌 Project Overview
This repository contains the data collection, Google Earth Engine (GEE) scripts, and preprocessing methodology for analyzing the Urban Heat Island (UHI) effect in Nagpur District over a 9-year period. 

Currently, this repository focuses solely on Phase 1 & 2 (Data Collection and Preprocessing). Deep Learning modeling (CNN & Vision Transformers) will be added in future updates.

## 📂 Repository Structure
```text
├── Module_1_GEE_Data_Collection/
│   ├── GEE_LULC_Extraction.js     # Earth Engine script for Dynamic World LULC
│   ├── GEE_LST_Extraction.js      # Earth Engine script for Landsat LST
│   └── GEE_Indices_Extraction.js  # Earth Engine script for NDVI, NDBI, etc.
├── Module_2_Data_Preprocessing/
│   └── Preprocessing_Alignment.ipynb # Colab script: CRS changes, clipping, & 30m grid harmonization
├── docs/
│   └── data_preprocessing_report.md  # Detailed explanation of transformations & CRS
└── README.md
```

## 🛰️ Data Preprocessing Methodology
To prepare the raw satellite imagery for Deep Learning, the following preprocessing pipeline was executed in Google Earth Engine:

1. **Cloud Masking & Compositing:** All raw imagery across summer and winter seasons (2017-2025) was filtered for clouds and aggregated using a median composite.
2. **Coordinate Reference System (CRS):** All spatial data was projected to **EPSG:32644 (UTM Zone 44N)** to ensure accurate metric measurements across central India.
3. **Spatial Alignment:** All datasets (Elevation, LST, Vegetation Indices) were resampled to a universal **30-meter resolution** (grid size: 4936x4280) so that pixels stack perfectly for Convolutional Neural Networks (CNNs).
4. **Clipping:** All raster layers were masked precisely to the Nagpur District administrative boundary.

## 💾 Data Availability
Due to GitHub's file size limitations, the final processed 102 `.tif` files (amounting to several gigabytes) are not hosted in this repository. 
*   To generate the data yourself, run the JavaScript files located in the `data_scripts/` folder in the [Google Earth Engine Code Editor](https://code.earthengine.google.com/).

## 👥 Team
*   **[Your Name]** - Data Engineering & Preprocessing
*   **[Teammate Names]** - [Their Roles]
