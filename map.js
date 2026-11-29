
// ============================================
// JANUS Alpha 0.8
// Geographic Data Management
// ============================================

const JANUS_Map = (() => {

    function validateCoordinates(latitude, longitude) {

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
                validateCoordinates(
                    record.latitude,
                    record.longitude
                )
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
            !validateCoordinates(
                record.latitude,
                record.longitude
            )
        );
    }

    function getCategoryLocations(records, category) {

        return prepareLocations(records).filter(record =>
            record.category === category
        );
    }

    function getBounds(records) {

        const locations = prepareLocations(records);

        if (locations.length === 0) {
            return null;
        }

        return {
            north: Math.max(...locations.map(r => r.latitude)),
            south: Math.min(...locations.map(r => r.latitude)),
            east: Math.max(...locations.map(r => r.longitude)),
            west: Math.min(...locations.map(r => r.longitude))
        };
    }

    function getSummary(records) {

        const mapped = prepareLocations(records);

        return {
            totalRecords: records.length,
            mappedRecords: mapped.length,
            unmappedRecords: records.length - mapped.length,
            locations: mapped
        };
    }

    return {
        validateCoordinates,
        prepareLocations,
        getUnmappedRecords,
        getCategoryLocations,
        getBounds,
        getSummary
    };

})();

console.log("JANUS Geographic Data Module loaded.");
