 
/*
 * JANUS Evidence Engine v1.0.0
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
            return "Demonstration";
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
                completeness: 0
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

        let completed = 0;

        requiredFields.forEach(field => {

            const value = record[field];

            if (
                value !== undefined &&
                value !== null &&
                String(value).trim() !== ""
            ) {
                completed++;
            } else {
                warnings.push(
                    "Missing field: " + field
                );
            }

        });

        if (!isValidUrl(record.source_url)) {
            warnings.push("Invalid or missing source URL");
        }

        if (
            record.verification &&
            !VALID_STATUSES.includes(record.verification)
        ) {
            warnings.push("Unknown verification status");
        }

        const completeness = Math.round(
            (completed / requiredFields.length) * 100
        );

        return {
            valid: warnings.length === 0,
            status: getEvidenceStatus(record),
            warnings,
            completeness
        };
    }

    function getSummary(records) {

        if (!Array.isArray(records)) {
            records = [];
        }

        const summary = {
            total: records.length,
            verified: 0,
            unverified: 0,
            underReview: 0,
            rejected: 0,
            demonstration: 0,
            invalid: 0,
            averageCompleteness: 0
        };

        let completenessTotal = 0;

        records.forEach(record => {

            const result = checkRecord(record);

            completenessTotal += result.completeness;

            switch (result.status) {

                case "Verified":
                    summary.verified++;
                    break;

                case "Under Review":
                    summary.underReview++;
                    break;

                case "Rejected":
                    summary.rejected++;
                    break;

                case "Demonstration":
                    summary.demonstration++;
                    break;

                default:
                    summary.unverified++;
            }

            if (!result.valid) {
                summary.invalid++;
            }

        });

        summary.averageCompleteness = records.length
            ? Math.round(completenessTotal / records.length)
            : 0;

        return summary;
    }

    return Object.freeze({
        checkRecord,
        isValidUrl,
        getEvidenceStatus,
        getSummary,
        validStatuses: VALID_STATUSES
    });

})();
