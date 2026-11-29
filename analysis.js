 
/*
 * JANUS Analysis Engine
 * Version 1.0.0
 *
 * Dataset analysis, quality assessment and research intelligence.
 * Statistical completeness is not proof of factual accuracy.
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

    if (!records.length || !Evidence) {
      return 0;
    }

    const summary = Evidence.getSummary(records);

    return summary.completenessAverage;
  }

  function analyzeDataset(records = []) {

    const safeRecords = Array.isArray(records)
      ? records
      : [];

    const totalRecords = safeRecords.length;

    const evidence = Evidence
      ? Evidence.getSummary(safeRecords)
      : {
          totalRecords,
          completenessAverage: 0,
          sourceCoverage: 0,
          verifiedRecords: 0,
          demonstrationRecords: 0,
          incompleteRecords: totalRecords,
          records: []
        };

    const categories = countBy(
      safeRecords,
      "category"
    );

    const verification = countBy(
      safeRecords,
      "verification"
    );

    const qualityWarnings = [];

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

    if (missingSource > 0) {

      qualityWarnings.push({
        title: "Source information incomplete",
        details: [
          `${missingSource} record(s) have no source URL.`,
          "Add traceable references before relying on these records."
        ]
      });

    }

    if (missingLocation > 0) {

      qualityWarnings.push({
        title: "Location information incomplete",
        details: [
          `${missingLocation} record(s) have no location information.`
        ]
      });

    }

    if (missingDates > 0) {

      qualityWarnings.push({
        title: "Date information incomplete",
        details: [
          `${missingDates} record(s) have no recorded date.`
        ]
      });

    }

    if (demonstrationRecords > 0) {

      qualityWarnings.push({
        title: "Demonstration data detected",
        details: [
          `${demonstrationRecords} record(s) are marked as fictional demonstrations.`,
          "Demonstration records must not be treated as real-world observations."
        ]
      });

    }

    if (evidence.completenessAverage < 70 && totalRecords > 0) {

      qualityWarnings.push({
        title: "Low dataset completeness",
        details: [
          "The dataset has a completeness score below 70%.",
          "Review missing fields and improve source documentation."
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
        warnings: qualityWarnings,
        warningCount: qualityWarnings.length,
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
