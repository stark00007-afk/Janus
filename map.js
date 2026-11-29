 
/*
 * JANUS Geographic Intelligence Engine
 * Version 1.0.0
 *
 * Geographic validation, map rendering and location summaries.
 * Only records with valid numeric coordinates are mapped.
 */

window.JANUS_Map = (() => {

  let mapInstance = null;
  let markerLayer = null;

  const CONFIG = window.JANUS_Config || {};

  function validateCoordinates(record = {}) {

    const latitude = record.latitude;
    const longitude = record.longitude;

    if (
      latitude === null ||
      latitude === undefined ||
      longitude === null ||
      longitude === undefined ||
      latitude === "" ||
      longitude === ""
    ) {
      return false;
    }

    return (
      typeof latitude === "number" &&
      typeof longitude === "number" &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      Math.abs(latitude) <= 90 &&
      Math.abs(longitude) <= 180
    );

  }

  function prepareLocations(records = []) {

    if (!Array.isArray(records)) return [];

    return records
      .filter(validateCoordinates)
      .map(record => ({
        id: record.id,
        title: record.title || "Untitled record",
        category: record.category || "Unspecified",
        location: record.location || "Unknown location",
        latitude: record.latitude,
        longitude: record.longitude,
        isDemo: record.is_demo === true
      }));

  }

  function getUnmappedRecords(records = []) {

    return records.filter(
      record => !validateCoordinates(record)
    );

  }

  function getBounds(locations) {

    if (!locations.length) return null;

    return locations.map(location => [
      location.latitude,
      location.longitude
    ]);

  }

  function getSummary(records = []) {

    const locations = prepareLocations(records);

    return {

      totalRecords: records.length,

      mappedRecords: locations.length,

      unmappedRecords: records.length - locations.length,

      locations

    };

  }

  function initialize(records = []) {

    const container = document.getElementById("janus-map");

    if (!container) return false;

    if (!window.L) {

      container.textContent =
        "Map library unavailable. Geographic data remains accessible in the dataset.";

      return false;

    }

    if (mapInstance) {

      mapInstance.remove();

      mapInstance = null;
      markerLayer = null;

    }

    mapInstance = L.map(container, {
      zoomControl: true,
      scrollWheelZoom: false
    }).setView([20, 0], 2);

    L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
      }
    ).addTo(mapInstance);

    markerLayer = L.layerGroup().addTo(mapInstance);

    updateMap(records);

    return true;

  }

  function updateMap(records = []) {

    if (!mapInstance || !markerLayer) return false;

    markerLayer.clearLayers();

    const locations = prepareLocations(records);

    locations.forEach(location => {

      const marker = L.circleMarker(
        [location.latitude, location.longitude],
        {
          radius: 8,
          color: location.isDemo ? "#a78bfa" : "#38bdf8",
          fillColor: location.isDemo ? "#a78bfa" : "#38bdf8",
          fillOpacity: 0.8,
          weight: 2
        }
      );

      const popup = document.createElement("div");

      const title = document.createElement("strong");
      title.textContent = location.title;

      const category = document.createElement("p");
      category.textContent = "Category: " + location.category;

      const place = document.createElement("p");
      place.textContent = "Location: " + location.location;

      const id = document.createElement("small");
      id.textContent = "Record: " + location.id;

      popup.append(title, category, place, id);

      if (location.isDemo) {

        const warning = document.createElement("p");
        warning.textContent = "Fictional demonstration record";
        popup.appendChild(warning);

      }

      marker.bindPopup(popup);

      marker.addTo(markerLayer);

    });

    const bounds = getBounds(locations);

    if (bounds && bounds.length > 0) {

      mapInstance.fitBounds(bounds, {
        padding: [30, 30],
        maxZoom: 10
      });

    }

    return true;

  }

  function destroyMap() {

    if (mapInstance) {

      mapInstance.remove();

      mapInstance = null;
      markerLayer = null;

    }

  }

  return Object.freeze({

    validateCoordinates,
    prepareLocations,
    getUnmappedRecords,
    getBounds,
    getSummary,
    initialize,
    updateMap,
    destroyMap

  });

})();
