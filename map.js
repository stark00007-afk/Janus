 
/*
 * JANUS Geographic Intelligence Engine
 * Version 1.2.0
 * Leaflet + OpenStreetMap
 * No API key required.
 */

window.JANUS_Map = (() => {

  let mapInstance = null;
  let markerLayer = null;
  let tileLayer = null;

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

  function prepareLocations(records = []) {
    if (!Array.isArray(records)) return [];

    return records.filter(validateCoordinates);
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

  function updateMap(records = []) {
    if (!mapInstance || !markerLayer) return false;

    markerLayer.clearLayers();

    const locations = prepareLocations(records);

    locations.forEach(record => {
      const marker = L.marker([
        record.latitude,
        record.longitude
      ]);

      const popup = document.createElement("div");
      const heading = document.createElement("strong");

      heading.textContent = record.title || "Untitled record";

      const description = document.createElement("p");
      description.textContent =
        (record.category || "Unspecified") +
        " — " +
        (record.location || "Unknown location");

      popup.append(heading, description);

      marker.bindPopup(popup);
      marker.addTo(markerLayer);
    });

    if (locations.length > 0) {
      mapInstance.fitBounds(
        L.latLngBounds(
          locations.map(record => [
            record.latitude,
            record.longitude
          ])
        ),
        { padding: [30, 30], maxZoom: 10 }
      );
    } else {
      mapInstance.setView([22.5, 79], 4);
    }

    return true;
  }

  function initialize(records = []) {
    const container = document.getElementById("janus-map");

    if (!container || !window.L) {
      console.error("JANUS: Leaflet or map container unavailable.");
      return false;
    }

    if (mapInstance) {
      destroyMap();
    }

    mapInstance = L.map(container, {
      zoomControl: true,
      scrollWheelZoom: false
    }).setView([22.5, 79], 4);

    tileLayer = L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }
    );

    tileLayer.addTo(mapInstance);

    markerLayer = L.layerGroup().addTo(mapInstance);

    updateMap(records);

    setTimeout(() => {
      if (mapInstance) mapInstance.invalidateSize();
    }, 300);

    return true;
  }

  function destroyMap() {
    if (mapInstance) {
      mapInstance.remove();
      mapInstance = null;
      markerLayer = null;
      tileLayer = null;
    }
  }

  return Object.freeze({
    validateCoordinates,
    prepareLocations,
    getSummary,
    initialize,
    updateMap,
    destroyMap
  });

})();
