 
/*
 * JANUS Evidence Engine
 * Version 1.0.0
 */

window.JANUS_Evidence = (() => {

  const STATUSES = [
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

    const completed = Object.values(checks).filter(Boolean).length;

    const completeness = Math.round(
      completed / Object.keys(checks).length * 100
    );

    const warnings = [];

    if (missingFields.length) {
      warnings.push("Required information is missing.");
    }

    if (!hasSourceUrl) {
      warnings.push("No source URL has been provided.");
    }

    if (isDemo) {
      warnings.push("Fictional demonstration record.");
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

    const count = status =>
      results.filter(item => item.status === status).length;

    return {
      totalRecords,
      verifiedRecords: count("Verified"),
      unverifiedRecords: count("Unverified"),
      underReviewRecords: count("Under Review"),
      rejectedRecords: count("Rejected"),
      demonstrationRecords: count("Demonstration only"),

      incompleteRecords: results.filter(
        item => !item.isComplete
      ).length,

      completenessAverage: totalRecords
        ? Math.round(
            results.reduce(
              (sum, item) => sum + item.completeness, 0
            ) / totalRecords
          )
        : 0,

      sourceCoverage: totalRecords
        ? Math.round(
            results.filter(item => item.hasSourceUrl).length /
            totalRecords * 100
          )
        : 0,

      records: results
    };
  }

  return Object.freeze({
    checkRecord,
    getSummary,
    getRecordStatus: record => checkRecord(record).status,
    getCompleteness: record => checkRecord(record).completeness,
    getWarnings: record => checkRecord(record).warnings
  });

})();
