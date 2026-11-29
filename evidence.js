 
/*
 * JANUS Evidence Engine
 * Version 1.0.0
 *
 * Evaluates evidence completeness and record verification status.
 * Completeness does not establish factual accuracy.
 */

window.JANUS_Evidence = (() => {

  const CONFIG = window.JANUS_Config || {};

  const STATUSES = CONFIG.evidence?.statuses || [
    "Unverified",
    "Under Review",
    "Verified",
    "Rejected",
    "Demonstration only"
  ];

  const REQUIRED_FIELDS = [
    "id",
    "title",
    "category",
    "description",
    "location",
    "date",
    "source"
  ];

  function hasValue(value) {
    return value !== null &&
      value !== undefined &&
      String(value).trim() !== "";
  }

  function checkRecord(record = {}) {

    const missingFields = REQUIRED_FIELDS.filter(
      field => !hasValue(record[field])
    );

    const isDemo = record.is_demo === true ||
      record.verification === "Demonstration only";

    const hasSource = hasValue(record.source);

    const hasSourceUrl = hasValue(record.source_url);

    const status = isDemo
      ? "Demonstration only"
      : (STATUSES.includes(record.verification)
          ? record.verification
          : "Unverified");

    const checks = {
      hasId: hasValue(record.id),
      hasTitle: hasValue(record.title),
      hasCategory: hasValue(record.category),
      hasDescription: hasValue(record.description),
      hasLocation: hasValue(record.location),
      hasDate: hasValue(record.date),
      hasSource,
      hasSourceUrl,
      isDemo
    };

    const completedChecks = Object.values(checks)
      .filter(Boolean).length;

    const completeness = Math.round(
      (completedChecks / Object.keys(checks).length) * 100
    );

    const warnings = [];

    if (missingFields.length) {
      warnings.push("Required information is missing.");
    }

    if (!hasSourceUrl) {
      warnings.push("No source URL has been provided.");
    }

    if (isDemo) {
      warnings.push("This is a fictional demonstration record.");
    }

    if (status === "Verified" && !hasSourceUrl) {
      warnings.push(
        "Verification status requires review because no source URL is available."
      );
    }

    return {
      id: record.id || null,
      status,
      isDemo,
      completeness,
      missingFields,
      checks,
      warnings,
      hasSource,
      hasSourceUrl,
      isComplete: missingFields.length === 0
    };
  }

  function getSummary(records = []) {

    const results = records.map(checkRecord);

    const totalRecords = results.length;

    const countStatus = status =>
      results.filter(item => item.status === status).length;

    const completenessAverage = totalRecords
      ? Math.round(
          results.reduce(
            (total, item) => total + item.completeness,
            0
          ) / totalRecords
        )
      : 0;

    const sourceCoverage = totalRecords
      ? Math.round(
          results.filter(item => item.hasSourceUrl).length /
          totalRecords * 100
        )
      : 0;

    return {
      totalRecords,
      verifiedRecords: countStatus("Verified"),
      unverifiedRecords: countStatus("Unverified"),
      underReviewRecords: countStatus("Under Review"),
      rejectedRecords: countStatus("Rejected"),
      demonstrationRecords: countStatus("Demonstration only"),

      incompleteRecords: results.filter(
        item => !item.isComplete
      ).length,

      completenessAverage,
      sourceCoverage,
      records: results
    };
  }

  function getRecordStatus(record) {
    return checkRecord(record).status;
  }

  function getCompleteness(record) {
    return checkRecord(record).completeness;
  }

  function getWarnings(record) {
    return checkRecord(record).warnings;
  }

  return Object.freeze({
    checkRecord,
    getSummary,
    getRecordStatus,
    getCompleteness,
    getWarnings
  });

})();
