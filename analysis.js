
// ============================================
// JANUS Alpha 0.6
// Infrastructure Data Analysis Engine
// ============================================

const JANUS_Analysis = (() => {

    function countBy(records, field) {
        const result = {};

        records.forEach(record => {
            const value = record[field] || "Unspecified";
            result[value] = (result[value] || 0) + 1;
        });

        return result;
    }

    function getCompleteness(records) {

        if (records.length === 0) return 0;

        const scores = records.map(record => {
            if (window.JANUS_Evidence) {
                return JANUS_Evidence.checkRecord(record).completeness;
            }
            return 0;
        });

        const average = scores.reduce(
            (total, score) => total + score, 0
        ) / scores.length;

        return Math.round(average);
    }

    function getVerificationDistribution(records) {

        const distribution = {
            Verified: 0,
            "Under Review": 0,
            Unverified: 0,
            Rejected: 0,
            Demonstration: 0
        };

        records.forEach(record => {

            const status = window.JANUS_Evidence
                ? JANUS_Evidence.getEvidenceStatus(record)
                : "Unverified";

            distribution[status] =
                (distribution[status] || 0) + 1;
        });

        return distribution;
    }

    function getQualityWarnings(records) {

        const warnings = [];

        records.forEach(record => {

            const missing = [];

            if (!record.id) missing.push("ID");
            if (!record.title) missing.push("title");
            if (!record.description) missing.push("description");
            if (!record.location) missing.push("location");
            if (!record.date) missing.push("date");
            if (!record.source) missing.push("source");

            if (missing.length > 0) {
                warnings.push({
                    recordId: record.id || "Unknown",
                    title: record.title || "Untitled",
                    issue: "Missing information",
                    details: missing
                });
            }

            if (
                record.source_url &&
                window.JANUS_Evidence &&
                !JANUS_Evidence.isValidUrl(record.source_url)
            ) {
                warnings.push({
                    recordId: record.id || "Unknown",
                    title: record.title || "Untitled",
                    issue: "Invalid source URL",
                    details: ["Check the source URL"]
                });
            }

        });

        return warnings;
    }

    function analyze(records) {

        if (!Array.isArray(records)) {
            throw new TypeError("Expected an array of records.");
        }

        return {
            generatedAt: new Date().toISOString(),

            dataset: {
                totalRecords: records.length,
                categories: countBy(records, "category"),
                locations: countBy(records, "location")
            },

            evidence: {
                completenessAverage: getCompleteness(records),
                verification: getVerificationDistribution(records)
            },

            quality: {
                warnings: getQualityWarnings(records),
                warningCount: getQualityWarnings(records).length
            },

            limitations: [
                "Analysis describes only the records currently supplied.",
                "Missing information does not prove that a record is false.",
                "Evidence completeness does not establish factual accuracy.",
                "No infrastructure risk or priority score is inferred."
            ]
        };
    }

    return {
        analyze,
        countBy,
        getCompleteness,
        getQualityWarnings,
        getVerificationDistribution
    };

})();

console.log("JANUS Analysis Engine loaded.");
