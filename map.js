 
/*
 * JANUS Geographic Intelligence Engine
 * Version: 1.2.0
 *
 * Mapping provider: OpenStreetMap
 * Library: Leaflet
 * API key: NOT REQUIRED
 */

window.JANUS_Map = (() => {

  "use strict";

  let mapInstance = null;
  let markerLayer = null;
  let tileLayer = null;

  // ==========================================
  // 1. COORDINATE VALIDATION
  // ==========================================

  function validateCoordinates(record = {}) {

    return (
      typeof record.latitude === "number" &&
      typeof record.longitude === "number" &&
      Number.isFinite(record.latitude) &&
      Number.isFinite(record.longitude) &&
      Math.abs(record.latitude) <= 90 &&
      Math.abs(record.longitude) <= 180
    );

  }

  // ==========================================
  // 2. PREPARE GEOGRAPHIC RECORDS
  // ==========================================

  function prepareLocations(records = []) {

    if (!Array.isArray(records)) {
      return [];
    }

    return records.filter(validateCoordinates);

  }

  // ==========================================
  // 3. MAP SUMMARY
  // ==========================================

  function getSummary(records = []) {

    const safeRecords = Array.isArray(records)
      ? records
      : [];

    const locations = prepareLocations(safeRecords);

    return {
      totalRecords: safeRecords.length,
      mappedRecords: locations.length,
      unmappedRecords:
        safeRecords.length - locations.length,
      locations: locations
    };

  }

  // ==========================================
  // 4. CREATE MAP MARKERS
  // ==========================================

  function updateMap(records = []) {

    if (!mapInstance || !markerLayer) {
      return false;
    }

    markerLayer.clearLayers();

    const locations = prepareLocations(records);

    locations.forEach(record => {

      const marker = L.marker([
        record.latitude,
        record.longitude
      ]);

      const popup = document.createElement("div");

      const heading = document.createElement("strong");

      heading.textContent =
        record.title || "Untitled record";

      const category = document.createElement("p");

      category.textContent =
        "Category: " +
        (record.category || "Unspecified");

      const location = document.createElement("p");

      location.textContent =
        "Location: " +
        (record.location || "Unknown location");

      popup.append(
        heading,
        category,
        location
      );

      if (record.is_demo === true) {

        const warning = document.createElement("p");

        warning.textContent =
          "Fictional demonstration record.";

        popup.appendChild(warning);

      }

      marker.bindPopup(popup);

      marker.addTo(markerLayer);

    });

    // Fit map to available coordinates

    if (locations.length > 0) {

      const bounds = L.latLngBounds(
        locations.map(record => [
          record.latitude,
          record.longitude
        ])
      );

      mapInstance.fitBounds(bounds, {
        padding: [30, 30],
        maxZoom: 10
      });

    } else {

      // Default view: India

      mapInstance.setView(
        [22.5, 79],
        4
      );

    }

    return true;

  }

  // ==========================================
  // 5. INITIALIZE MAP
  // ==========================================

  function initialize(records = []) {

    const container =
      document.getElementById("janus-map");

    if (!container) {

      console.error(
        "JANUS Map: Map container not found."
      );

      return false;

    }

    if (!window.L) {

      console.error(
        "JANUS Map: Leaflet library not loaded."
      );

      return false;

    }

    // Remove previous map instance

    if (mapInstance) {
      destroyMap();
    }

    // Create Leaflet map

    mapInstance = L.map(container, {
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true
    });

    mapInstance.setView(
      [22.5, 79],
      4
    );

    // ========================================
    // OPENSTREETMAP TILE PROVIDER
    // No API key required.
    // No CARTO.
    // ========================================

    tileLayer = L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }
    );

    tileLayer.addTo(mapInstance);

    // Create marker layer

    markerLayer = L.layerGroup();

    markerLayer.addTo(mapInstance);

    // Load records

    updateMap(records);

    // Fix mobile layout rendering

    setTimeout(() => {

      if (mapInstance) {
        mapInstance.invalidateSize();
      }

    }, 300);

    console.log(
      "JANUS Map initialized successfully."
    );

    return true;

  }

  // ==========================================
  // 6. DESTROY MAP
  // ==========================================

  function destroyMap() {

    if (mapInstance) {

      mapInstance.remove();

      mapInstance = null;
      markerLayer = null;
      tileLayer = null;

    }

  }

  // ==========================================
  // 7. PUBLIC API
  // ==========================================

  return Object.freeze({

    validateCoordinates,
    prepareLocations,
    getSummary,
    initialize,
    updateMap,
    destroyMap

  });

})();
