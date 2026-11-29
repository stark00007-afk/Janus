 
/*
 * JANUS Geographic Intelligence Engine
 * Version 1.1.0
 */

window.JANUS_Map = (() => {

  let mapInstance = null;
  let markerLayer = null;
  let activeTileLayer = null;
  let fallbackUsed = false;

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

  function getSummary(records = []) {
    const safeRecords = Array.isArray(records) ? records : [];
    const locations = prepareLocations(safeRecords);

    return {
      totalRecords: safeRecords.length,
      mappedRecords: locations.length,
      unmappedRecords: safeRecords.length - locations.length,
      locations
    };
  }

  function createTileLayer(provider) {
    if (provider === "carto") {
      return L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        {
          subdomains: "abcd",
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        }
      );
    }

    return L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }
    );
  }

  function addTileLayer() {
    fallbackUsed = false;

    activeTileLayer = createTileLayer("carto");
    activeTileLayer.addTo(mapInstance);

    let tileErrors = 0;

    activeTileLayer.on("tileerror", () => {
      tileErrors += 1;

      if (tileErrors >= 3 && !fallbackUsed) {
        fallbackUsed = true;

        mapInstance.removeLayer(activeTileLayer);

        activeTileLayer = createTileLayer("osm");
        activeTileLayer.addTo(mapInstance);
      }
    });
  }

  function createPopup(location) {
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
      warning.textContent =
        "Fictional demonstration record — not a real observation.";
      popup.appendChild(warning);
    }

    return popup;
  }

  function updateMap(records = []) {
    if (!mapInstance || !markerLayer) return false;

    markerLayer.clearLayers();

    const locations = prepareLocations(records);

    locations.forEach(location => {
      L.circleMarker(
        [location.latitude, location.longitude],
        {
          radius: 8,
          color: location.isDemo ? "#a78bfa" : "#38bdf8",
          fillColor: location.isDemo ? "#a78bfa" : "#38bdf8",
          fillOpacity: 0.85,
          weight: 2
        }
      )
        .bindPopup(createPopup(location))
        .addTo(markerLayer);
    });

    if (locations.length > 0) {
      const bounds = L.latLngBounds(
        locations.map(location => [
          location.latitude,
          location.longitude
        ])
      );

      mapInstance.fitBounds(bounds, {
        padding: [30, 30],
        maxZoom: 10
      });
    } else {
      mapInstance.setView([22.5, 79], 4);
    }

    return true;
  }

  function initialize(records = []) {
    const container = document.getElementById("janus-map");

    if (!container || !window.L) {
      return false;
    }

    if (mapInstance) {
      destroyMap();
    }

    mapInstance = L.map(container, {
      zoomControl: true,
      scrollWheelZoom: false
    }).setView([22.5, 79], 4);

    addTileLayer();

    markerLayer = L.layerGroup().addTo(mapInstance);

    updateMap(records);

    requestAnimationFrame(() => {
      if (mapInstance) {
        mapInstance.invalidateSize();
      }
    });

    return true;
  }

  function destroyMap() {
    if (mapInstance) {
      mapInstance.remove();
      mapInstance = null;
      markerLayer = null;
      activeTileLayer = null;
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
