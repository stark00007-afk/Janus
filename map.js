 /*
 * JANUS Mapping Engine
 * Version 1.0.0
 */

window.JANUS_Map = (() => {

  let map = null;
  let markers = [];

  const MAP_ELEMENT_ID = "janus-map";

  function clearMarkers() {
    markers.forEach(marker => {
      if (map) map.removeLayer(marker);
    });

    markers = [];
  }

  function destroyMap() {
    clearMarkers();

    if (map) {
      map.remove();
      map = null;
    }
  }

  function getValidCoordinates(record) {
    const latitude = Number(record.latitude);
    const longitude = Number(record.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 ||
      Math.abs(longitude) > 180
    ) {
      return null;
    }

    return [latitude, longitude];
  }

  function createPopup(record) {
    const container = document.createElement("div");

    const title = document.createElement("strong");
    title.textContent = record.title || "Untitled record";

    const category = document.createElement("p");
    category.textContent = `Category: ${record.category || "Unspecified"}`;

    const location = document.createElement("p");
    location.textContent = `Location: ${record.location || "Unspecified"}`;

    const status = document.createElement("p");
    status.textContent = `Status: ${record.verification || "Unverified"}`;

    container.append(title, category, location, status);

    if (record.is_demo === true) {
      const demo = document.createElement("p");
      demo.textContent = "Demonstration data — not a real observation.";
      container.appendChild(demo);
    }

    return container;
  }

  function initialize(records = []) {

    const element = document.getElementById(MAP_ELEMENT_ID);

    if (!element) {
      console.warn("JANUS Map: map container not found.");
      return false;
    }

    if (!window.L) {
      console.error("JANUS Map: Leaflet library is unavailable.");
      element.textContent = "Map unavailable. Check the Leaflet library connection.";
      return false;
    }

    destroyMap();

    map = window.L.map(element).setView([22.5, 79], 4);

    window.L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19
      }
    ).addTo(map);

    const safeRecords = Array.isArray(records) ? records : [];

    safeRecords.forEach(record => {

      if (!record || typeof record !== "object") return;

      const coordinates = getValidCoordinates(record);

      if (!coordinates) return;

      const marker = window.L.marker(coordinates)
        .addTo(map)
        .bindPopup(createPopup(record));

      markers.push(marker);
    });

    if (markers.length > 0) {
      const group = window.L.featureGroup(markers);
      map.fitBounds(group.getBounds().pad(0.15));
    }

    requestAnimationFrame(() => {
      if (map) map.invalidateSize();
    });

    return true;
  }

  function getSummary(records = []) {

    const safeRecords = Array.isArray(records) ? records : [];

    const mapped = safeRecords.filter(record =>
      record && getValidCoordinates(record)
    ).length;

    return {
      totalRecords: safeRecords.length,
      mappedRecords: mapped,
      unmappedRecords: safeRecords.length - mapped
    };
  }

  return Object.freeze({
    initialize,
    destroyMap,
    getSummary
  });

})();
