 
/*
 * JANUS Evidence Engine v1.1.0
 * Evidence validation and verification intelligence.
 */

window.JANUS_Evidence = (() => {

    "use strict";

    const VALID_STATUSES = Object.freeze([
        "Unverified",
        "Under Review",
        "Verified",
        "Rejected"
    ]);

    function isValidUrl(value) {
        if (typeof value !== "string" || !value.trim()) {
            return false;
        }

        try {
            const url = new URL(value);

            return (
                url.protocol === "https:" ||
                url.protocol === "http:"
            );
        } catch {
            return false;
        }
    }

    function getEvidenceStatus(record) {
        if (!record || typeof record !== "object") {
            return "Unverified";
        }

        if (record.is_demo === true) {
            return "Demonstration only";
        }

        const status = String(
            record.verification || "Unverified"
        ).trim();

        return VALID_STATUSES.includes(status)
            ? status
            : "Unverified";
    }

    function checkRecord(record) {

        const warnings = [];

        if (!record || typeof record !== "object") {
            return {
                valid: false,
                status: "Invalid",
                warnings: ["Invalid record structure"],
                completeness: 0,
                missingFields: [],
                hasSourceUrl: false,
                isDemo: false
            };
        }

        const requiredFields = [
            "id",
            "title",
            "description",
            "location",
            "date",
            "source",
            "category"
        ];

        const missingFields = [];

        requiredFields.forEach(field => {

            const value = record[field];

            if (
                value !== undefined &&
                value !== null &&
                String(value).trim() !== ""
            ) {
                return;
            }

            missingFields.push(field);
            warnings.push("Missing field: " + field);

        });

        const hasSourceUrl = isValidUrl(record.source_url);
        const isDemo = record.is_demo === true;

        if (!hasSourceUrl) {
            warnings.push("Invalid or missing source URL");
        }

        if (
            record.verification &&
            !VALID_STATUSES.includes(record.verification)
        ) {
            warnings.push("Unknown verification status");
        }

        if (isDemo) {
            warnings.push(
                "Fictional demonstration record; not a real observation."
            );
        }

        const completeness = Math.round(
            (
                requiredFields.length - missingFields.length
            ) / requiredFields.length * 100
        );

        return {
            valid: missingFields.length === 0 && hasSourceUrl,
            status: getEvidenceStatus(record),
            warnings,
            completeness,
            missingFields,
            hasSourceUrl,
            isDemo
        };
    }

    function getSummary(records = []) {

        if (!Array.isArray(records)) {
            records = [];
        }

        const results = records.map(checkRecord);

        const totalRecords = results.length;

        const count = status =>
            results.filter(item => item.status === status).length;

        const sourceCoverage = totalRecords
            ? Math.round(
                results.filter(item => item.hasSourceUrl).length /
                totalRecords * 100
            )
            : 0;

        const completenessAverage = totalRecords
            ? Math.round(
                results.reduce(
                    (sum, item) => sum + item.completeness,
                    0
                ) / totalRecords
            )
            : 0;

        return {
            total: totalRecords,
            totalRecords,

            verified: count("Verified"),
            verifiedRecords: count("Verified"),

            unverified: count("Unverified"),
            unverifiedRecords: count("Unverified"),

            underReview: count("Under Review"),
            underReviewRecords: count("Under Review"),

            rejected: count("Rejected"),
            rejectedRecords: count("Rejected"),

            demonstration: count("Demonstration only"),
            demonstrationRecords: count("Demonstration only"),

            invalid: results.filter(item => !item.valid).length,

            incompleteRecords: results.filter(
                item => item.missingFields.length > 0
            ).length,

            averageCompleteness: completenessAverage,
            completenessAverage,
            sourceCoverage,

            records: results
        };
    }

    return Object.freeze({
        checkRecord,
        isValidUrl,
        getEvidenceStatus,
        getSummary,
        getRecordStatus: record => getEvidenceStatus(record),
        getCompleteness: record => checkRecord(record).completeness,
        getWarnings: record => checkRecord(record).warnings,
        validStatuses: VALID_STATUSES
    });

})();
