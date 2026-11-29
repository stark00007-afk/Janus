
// ============================================
// JANUS Alpha 0.5
// Evidence Management System
// ============================================

const JANUS_Evidence = (() => {

    const VALID_STATUSES = [
        "Unverified",
        "Under Review",
        "Verified",
        "Rejected"
    ];

    function checkRecord(record) {

        const checks = {
            hasId: Boolean(record.id),
            hasTitle: Boolean(record.title),
            hasDescription: Boolean(record.description),
            hasLocation: Boolean(record.location),
            hasDate: Boolean(record.date),
            hasSource: Boolean(record.source),
            hasSourceUrl: isValidUrl(record.source_url),
            isNotDemo: record.is_demo !== true
        };

        const completed = Object.values(checks)
            .filter(Boolean).length;

        return {
            checks,
            completed,
            total: Object.keys(checks).length,
            completeness: Math.round(
                completed / Object.keys(checks).length * 100
            )
        };
    }

    function isValidUrl(value) {

        if (!value) return false;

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

        if (record.is_demo === true) {
            return "Demonstration";
        }

        if (!VALID_STATUSES.includes(record.verification)) {
            return "Unverified";
        }

        return record.verification;
    }

    function getSummary(records) {

        return {
            total: records.length,

            verified: records.filter(
                r => getEvidenceStatus(r) === "Verified"
            ).length,

            unverified: records.filter(
                r => getEvidenceStatus(r) === "Unverified"
            ).length,

            underReview: records.filter(
                r => getEvidenceStatus(r) === "Under Review"
            ).length,

            rejected: records.filter(
                r => getEvidenceStatus(r) === "Rejected"
            ).length,

            demonstration: records.filter(
                r => r.is_demo === true
            ).length
        };
    }

    return {
        checkRecord,
        isValidUrl,
        getEvidenceStatus,
        getSummary,
        validStatuses: [...VALID_STATUSES]
    };

})();

console.log("JANUS Evidence Management System loaded.");
