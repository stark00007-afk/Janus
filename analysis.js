 
(() => {
  "use strict";

  const evidence =
    typeof JANUS_Evidence !== "undefined"
      ? JANUS_Evidence
      : window.JANUS_Evidence;

  function countBy(records, field) {
    const result = {};

    records.forEach(record => {
      const value = record[field] || "Unspecified";
      result[value] = (result[value] || 0) + 1;
    });

    return result;
  }

  function getCompleteness(records) {
    if (!records.length || !evidence ||
        typeof evidence.checkRecord !== "function") {
      return 0;
    }

    const scores = records.map(record => {
      const result = evidence.checkRecord(record);
      return Number(result?.completeness) || 0;
    });

    return Math.round(
      scores.reduce((total, score) => total + score, 0) /
      scores.length
    );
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
      let status = "Unverified";

      if (record.is_demo === true ||
          record.verification === "Demonstration only") {
        status = "Demonstration";
      } else if (
        evidence &&
        typeof evidence.getEvidenceStatus === "function"
      ) {
        status = evidence.getEvidenceStatus(record);
      } else {
        status = record.verification || "Unverified";
      }

      if (Object.prototype.hasOwnProperty.call(distribution, status)) {
        distribution[status]++;
      } else {
        distribution.Unverified++;
      }
    });

    return distribution;
  }

  function getQualityWarnings(records) {
    const warnings = [];

    records.forEach(record => {
      const missing = [];

      if (!record.id) missing.push("ID");
      if (!record.title) missing.push("Title");
      if (!record.description) missing.push("Description");
      if (!record.location) missing.push("Location");
      if (!record.date) missing.push("Date");
      if (!record.source) missing.push("Source");

      if (missing.length) {
        warnings.push({
          recordId: record.id || "Unknown",
          title: record.title || "Untitled",
          issue: "Missing information",
          details: missing
        });
      }

      if (
        record.source_url &&
        evidence &&
        typeof evidence.isValidUrl === "function" &&
        !evidence.isValidUrl(record.source_url)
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

    const warnings = getQualityWarnings(records);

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
        warnings,
        warningCount: warnings.length
      },

      limitations: [
        "Analysis describes only supplied records.",
        "Missing information does not prove a record is false.",
        "Evidence completeness does not establish factual accuracy.",
        "No infrastructure risk or priority score is inferred."
      ]
    };
  }

  window.JANUS_Analysis = {
    analyze,
    countBy,
    getCompleteness,
    getQualityWarnings,
    getVerificationDistribution
  };

  console.log("JANUS Analysis Engine loaded.");
})();
