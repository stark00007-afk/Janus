 
/*
 * JANUS Analysis Engine
 * Version 1.0.0
 */

window.JANUS_Analysis = (() => {

  const Evidence = window.JANUS_Evidence;

  function countBy(records, field) {

    const result = {};

    records.forEach(record => {
      const value = record[field] || "Unspecified";
      result[value] = (result[value] || 0) + 1;
    });

    return result;
  }

  function getCompleteness(records) {

    if (!records.length || !Evidence) return 0;

    return Evidence.getSummary(records).completenessAverage;
  }

  function analyzeDataset(records = []) {

    const safeRecords = Array.isArray(records) ? records : [];

    const totalRecords = safeRecords.length;

    const evidence = Evidence.getSummary(safeRecords);

    const categories = countBy(safeRecords, "category");
    const verification = countBy(safeRecords, "verification");

    const missingSource = safeRecords.filter(
      record => !record.source_url
    ).length;

    const missingLocation = safeRecords.filter(
      record => !record.location
    ).length;

    const missingDates = safeRecords.filter(
      record => !record.date
    ).length;

    const demonstrationRecords = safeRecords.filter(
      record =>
        record.is_demo === true ||
        record.verification === "Demonstration only"
    ).length;

    const warnings = [];

    if (missingSource > 0) {
      warnings.push({
        title: "Source information incomplete",
        details: [
          `${missingSource} record(s) have no source URL.`,
          "Add traceable references before relying on these records."
        ]
      });
    }

    if (missingLocation > 0) {
      warnings.push({
        title: "Location information incomplete",
        details: [
          `${missingLocation} record(s) have no location information.`
        ]
      });
    }

    if (missingDates > 0) {
      warnings.push({
        title: "Date information incomplete",
        details: [
          `${missingDates} record(s) have no recorded date.`
        ]
      });
    }

    if (demonstrationRecords > 0) {
      warnings.push({
        title: "Demonstration data detected",
        details: [
          `${demonstrationRecords} record(s) are fictional demonstrations.`,
          "Do not treat these as real-world observations."
        ]
      });
    }

    if (evidence.completenessAverage < 70 && totalRecords > 0) {
      warnings.push({
        title: "Low dataset completeness",
        details: [
          "Dataset completeness is below 70%.",
          "Review missing fields and source documentation."
        ]
      });
    }

    const mappedRecords = safeRecords.filter(record =>
      typeof record.latitude === "number" &&
      typeof record.longitude === "number" &&
      Number.isFinite(record.latitude) &&
      Number.isFinite(record.longitude) &&
      Math.abs(record.latitude) <= 90 &&
      Math.abs(record.longitude) <= 180
    ).length;

    return {
      dataset: {
        totalRecords,
        categories,
        verification,
        mappedRecords,
        unmappedRecords: totalRecords - mappedRecords
      },

      evidence: {
        completenessAverage: evidence.completenessAverage,
        sourceCoverage: evidence.sourceCoverage,
        verifiedRecords: evidence.verifiedRecords,
        unverifiedRecords: evidence.unverifiedRecords,
        demonstrationRecords: evidence.demonstrationRecords,
        incompleteRecords: evidence.incompleteRecords
      },

      quality: {
        score: evidence.completenessAverage,
        warnings,
        warningCount: warnings.length,
        missingSource,
        missingLocation,
        missingDates
      },

      generatedAt: new Date().toISOString()
    };
  }

  return Object.freeze({
    countBy,
    getCompleteness,
    analyzeDataset,
    analyze: analyzeDataset
  });

})();
