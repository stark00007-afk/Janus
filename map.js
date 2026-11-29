 
(() => {
  "use strict";

  let mapInstance = null;
  let markerLayer = null;

  function validateCoordinates(latitude, longitude) {
    if (
      latitude === null || latitude === "" ||
      longitude === null || longitude === ""
    ) {
      return false;
    }

    const lat = Number(latitude);
    const lon = Number(longitude);

    return (
      Number.isFinite(lat) &&
      Number.isFinite(lon) &&
      lat >= -90 &&
      lat <= 90 &&
      lon >= -180 &&
      lon <= 180
    );
  }

  function prepareLocations(records) {
    return records
      .filter(record =>
        validateCoordinates(record.latitude, record.longitude)
      )
      .map(record => ({
        id: record.id,
        title: record.title,
        category: record.category,
        location: record.location,
        latitude: Number(record.latitude),
        longitude: Number(record.longitude),
        verification: record.verification || "Unverified",
        isDemo: record.is_demo === true
      }));
  }

  function getUnmappedRecords(records) {
    return records.filter(record =>
      !validateCoordinates(record.latitude, record.longitude)
    );
  }

  function getCategoryLocations(records, category) {
    return prepareLocations(records).filter(
      record => record.category === category
    );
  }

  function getBounds(records) {
    const locations = prepareLocations(records);

    if (!locations.length) return null;

    return {
      north: Math.max(...locations.map(r => r.latitude)),
      south: Math.min(...locations.map(r => r.latitude)),
      east: Math.max(...locations.map(r => r.longitude)),
      west: Math.min(...locations.map(r => r.longitude))
    };
  }

  function getSummary(records) {
    const locations = prepareLocations(records);

    return {
      totalRecords: records.length,
      mappedRecords: locations.length,
      unmappedRecords: records.length - locations.length,
      locations
    };
  }

  function createPopup(location) {
    const wrapper = document.createElement("div");

    const title = document.createElement("strong");
    title.textContent = location.title || "Untitled observation";

    const details = document.createElement("p");
    details.textContent =
      `${location.category || "Uncategorized"} · ${location.location || "Location unspecified"}`;

    const status = document.createElement("small");
    status.textContent = location.isDemo
      ? "Demonstration record — not real-world evidence"
      : `Evidence status: ${location.verification}`;

    wrapper.append(title, details, status);

    return wrapper;
  }

  function initialize(records) {
    const container = document.getElementById("janus-map");

    if (!container) {
      console.warn("JANUS map container not found.");
      return false;
    }

    if (typeof L === "undefined") {
      container.textContent =
        "Map library unavailable. Check your internet connection.";
      return false;
    }

    if (mapInstance) {
      mapInstance.remove();
      mapInstance = null;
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

  function updateMap(records) {
    if (!mapInstance || !markerLayer) return;

    markerLayer.clearLayers();

    const locations = prepareLocations(records);

    locations.forEach(location => {
      const marker = L.circleMarker(
        [location.latitude, location.longitude],
        {
          radius: 8,
          color: location.isDemo ? "#a78bfa" : "#55a8ff",
          weight: 2,
          fillColor: location.isDemo ? "#a78bfa" : "#55a8ff",
          fillOpacity: 0.85
        }
      );

      marker.bindPopup(createPopup(location));
      marker.addTo(markerLayer);
    });

    if (locations.length === 1) {
      mapInstance.setView(
        [locations[0].latitude, locations[0].longitude],
        8
      );
    } else if (locations.length > 1) {
      const bounds = L.latLngBounds(
        locations.map(location => [
          location.latitude,
          location.longitude
        ])
      );

      mapInstance.fitBounds(bounds, { padding: [30, 30] });
    }
  }

  function destroyMap() {
    if (mapInstance) {
      mapInstance.remove();
      mapInstance = null;
      markerLayer = null;
    }
  }

  window.JANUS_Map = {
    validateCoordinates,
    prepareLocations,
    getUnmappedRecords,
    getCategoryLocations,
    getBounds,
    getSummary,
    initialize,
    updateMap,
    destroyMap
  };

  console.log("JANUS Geographic Intelligence Engine loaded.");
})();
