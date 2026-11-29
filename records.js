 
/*
 * JANUS Records Engine
 * Version 1.0.0
 *
 * Record validation, searching, filtering and summaries.
 */

window.JANUS_Records = (() => {

  function normalize(records) {

    if (!Array.isArray(records)) return [];

    return records.filter(record =>
      record &&
      typeof record === "object" &&
      !Array.isArray(record)
    );
  }

  function validate(record = {}) {

    const required = [
      "id",
      "title",
      "category",
      "description",
      "location",
      "date"
    ];

    const missing = required.filter(field =>
      record[field] === null ||
      record[field] === undefined ||
      String(record[field]).trim() === ""
    );

    return {
      valid: missing.length === 0,
      missing,
      id: record.id || null
    };
  }

  function search(records, query = "") {

    const items = normalize(records);
    const term = String(query).trim().toLowerCase();

    if (!term) return items;

    return items.filter(record => {

      const searchable = [
        record.id,
        record.title,
        record.description,
        record.category,
        record.location,
        record.source,
        record.verification
      ];

      return searchable.some(value =>
        String(value || "")
          .toLowerCase()
          .includes(term)
      );

    });
  }

  function filterByCategory(records, category) {

    const items = normalize(records);

    if (!category || category === "All") {
      return items;
    }

    return items.filter(record =>
      String(record.category || "").toLowerCase() ===
      String(category).toLowerCase()
    );
  }

  function filterByStatus(records, status) {

    const items = normalize(records);

    if (!status || status === "All") {
      return items;
    }

    return items.filter(record =>
      String(record.verification || "").toLowerCase() ===
      String(status).toLowerCase()
    );
  }

  function getSummary(records) {

    const items = normalize(records);

    const categories = {};
    const statuses = {};

    items.forEach(record => {

      const category = record.category || "Unspecified";
      const status = record.verification || "Unspecified";

      categories[category] = (categories[category] || 0) + 1;
      statuses[status] = (statuses[status] || 0) + 1;

    });

    const validRecords = items.filter(
      record => validate(record).valid
    ).length;

    return {

      totalRecords: items.length,

      validRecords,

      invalidRecords: items.length - validRecords,

      categories,

      statuses,

      demonstrationRecords: items.filter(
        record => record.is_demo === true
      ).length

    };

  }

  function getRecord(records, id) {

    return normalize(records).find(
      record => String(record.id) === String(id)
    ) || null;

  }

  function sortRecords(records, field = "date", direction = "desc") {

    const items = [...normalize(records)];

    return items.sort((a, b) => {

      const first = String(a[field] || "");
      const second = String(b[field] || "");

      const comparison = first.localeCompare(
        second,
        undefined,
        { numeric: true }
      );

      return direction === "asc"
        ? comparison
        : -comparison;

    });

  }

  return Object.freeze({

    normalize,
    validate,
    search,
    filterByCategory,
    filterByStatus,
    getSummary,
    getRecord,
    sortRecords

  });

})();
