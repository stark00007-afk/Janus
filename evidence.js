 
(() => {
  "use strict";

  const VALID_STATUSES = [
    "Unverified",
    "Under Review",
    "Verified",
    "Rejected"
  ];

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

    const completed = Object.values(checks).filter(Boolean).length;
    const total = Object.keys(checks).length;

    return {
      checks,
      completed,
      total,
      completeness: Math.round((completed / total) * 100)
    };
  }

  function getEvidenceStatus(record) {
    if (
      record.is_demo === true ||
      record.verification === "Demonstration only"
    ) {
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
        record => getEvidenceStatus(record) === "Verified"
      ).length,

      unverified: records.filter(
        record => getEvidenceStatus(record) === "Unverified"
      ).length,

      underReview: records.filter(
        record => getEvidenceStatus(record) === "Under Review"
      ).length,

      rejected: records.filter(
        record => getEvidenceStatus(record) === "Rejected"
      ).length,

      demonstration: records.filter(
        record => getEvidenceStatus(record) === "Demonstration"
      ).length
    };
  }

  window.JANUS_Evidence = {
    checkRecord,
    isValidUrl,
    getEvidenceStatus,
    getSummary,
    validStatuses: [...VALID_STATUSES]
  };

  console.log("JANUS Evidence Management System loaded.");
})();
