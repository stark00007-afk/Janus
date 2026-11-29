
// ============================================
// JANUS Alpha 0.7
// Infrastructure Record Management
// ============================================

const JANUS_Records = (() => {

    function normalize(value) {
        return String(value || "").trim().toLowerCase();
    }

    function validate(record) {

        const errors = [];

        if (!record.id) errors.push("Missing record ID");
        if (!record.title) errors.push("Missing title");
        if (!record.category) errors.push("Missing category");
        if (!record.description) errors.push("Missing description");
        if (!record.location) errors.push("Missing location");
        if (!record.date) errors.push("Missing date");

        return {
            valid: errors.length === 0,
            errors
        };
    }

    function findById(records, id) {
        return records.find(
            record => record.id === id
        ) || null;
    }

    function search(records, query) {

        const term = normalize(query);

        if (!term) return [...records];

        return records.filter(record => {

            const searchable = [
                record.id,
                record.title,
                record.description,
                record.category,
                record.location,
                record.source
            ].map(normalize).join(" ");

            return searchable.includes(term);
        });
    }

    function filterByCategory(records, category) {

        if (!category || category === "all") {
            return [...records];
        }

        return records.filter(
            record => record.category === category
        );
    }

    function findDuplicates(records) {

        const seen = new Map();
        const duplicates = [];

        records.forEach(record => {

            const key = [
                normalize(record.title),
                normalize(record.location),
                normalize(record.date)
            ].join("|");

            if (seen.has(key)) {

                duplicates.push({
                    firstRecord: seen.get(key),
                    possibleDuplicate: record.id || "Unknown",
                    matchKey: key
                });

            } else {
                seen.set(key, record.id || "Unknown");
            }
        });

        return duplicates;
    }

    function getSummary(records) {

        return {
            total: records.length,

            valid: records.filter(
                record => validate(record).valid
            ).length,

            invalid: records.filter(
                record => !validate(record).valid
            ).length,

            possibleDuplicates: findDuplicates(records).length
        };
    }

    return {
        validate,
        findById,
        search,
        filterByCategory,
        findDuplicates,
        getSummary
    };

})();

console.log("JANUS Record Management loaded.");
