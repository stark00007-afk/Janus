 
(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const config = window.JANUS_Config;
  const evidence = window.JANUS_Evidence;
  const analysis = window.JANUS_Analysis;
  const records = window.JANUS_Records;
  const geo = window.JANUS_Map;

  let allRecords = [];
  let categoryChart = null;
  let verificationChart = null;

  function show(id, message) {
    const element = $(id);
    if (element) element.textContent = message;
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  // =========================================
  // DASHBOARD STATISTICS
  // =========================================

  function renderStats(data) {
    const container = $("stats");
    if (!container) return;

    const evidenceSummary = evidence.getSummary(data);
    const mapSummary = geo.getSummary(data);
    const categories = new Set(
      data.map(r => r.category).filter(Boolean)
    ).size;

    const values = [
      ["Total Records", data.length],
      ["Categories", categories],
      ["Verified Records", evidenceSummary.verified],
      ["Mapped Records", mapSummary.mappedRecords]
    ];

    container.replaceChildren();

    values.forEach(([label, value]) => {
      const card = createElement("article", "stat-card");
      card.append(
        createElement("h3", "", label),
        createElement("p", "", value)
      );
      container.append(card);
    });
  }

  // =========================================
  // CHARTS
  // =========================================

  function renderCharts(data) {
    if (typeof Chart === "undefined") {
      show("record-summary", "Chart library unavailable.");
      return;
    }

    const categoryCounts = {};

    data.forEach(record => {
      const category = record.category || "Uncategorized";
      categoryCounts[category] =
        (categoryCounts[category] || 0) + 1;
    });

    const distribution = evidence.getSummary(data);

    const statusCounts = {
      "Verified": distribution.verified,
      "Under Review": distribution.underReview,
      "Unverified": distribution.unverified,
      "Rejected": distribution.rejected,
      "Demonstration": distribution.demonstration
    };

    const categoryCanvas = $("categoryChart");
    const statusCanvas = $("verificationChart");

    if (categoryCanvas) {
      if (categoryChart) categoryChart.destroy();

      categoryChart = new Chart(categoryCanvas, {
        type: "doughnut",
        data: {
          labels: Object.keys(categoryCounts),
          datasets: [{
            data: Object.values(categoryCounts),
            backgroundColor: [
              "#55a8ff",
              "#9b8cff",
              "#43d6a0",
              "#efbd6a",
              "#e47777"
            ],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: { color: "#a5b6cc" }
            }
          }
        }
      });
    }

    if (statusCanvas) {
      if (verificationChart) verificationChart.destroy();

      verificationChart = new Chart(statusCanvas, {
        type: "bar",
        data: {
          labels: Object.keys(statusCounts),
          datasets: [{
            label: "Records",
            data: Object.values(statusCounts),
            backgroundColor: [
              "#43d6a0",
              "#efbd6a",
              "#55a8ff",
              "#e47777",
              "#9b8cff"
            ],
            borderRadius: 5
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: {
              ticks: { color: "#a5b6cc" },
              grid: { display: false }
            },
            y: {
              beginAtZero: true,
              ticks: {
                color: "#a5b6cc",
                precision: 0
              }
            }
          },
          plugins: {
            legend: { display: false }
          }
        }
      });
    }
  }

  // =========================================
  // EVIDENCE REGISTRY
  // =========================================

  function renderEvidence(data) {
    const summary = evidence.getSummary(data);

    show(
      "evidence-summary",
      `Total: ${summary.total} | Verified: ${summary.verified} | Under review: ${summary.underReview} | Unverified: ${summary.unverified} | Rejected: ${summary.rejected} | Demonstration: ${summary.demonstration}`
    );
  }

  // =========================================
  // DATA QUALITY
  // =========================================

  function renderAnalysis(data) {
    const result = analysis.analyze(data);
    const container = $("analysis-summary");

    if (!container) return;

    container.replaceChildren();

    const completeness = createElement(
      "p",
      "",
      `Average evidence-field completeness: ${result.evidence.completenessAverage}%`
    );

    const total = createElement(
      "p",
      "",
      `Records analysed: ${result.dataset.totalRecords}`
    );

    const warningHeading = createElement(
      "h3",
      "",
      `Quality warnings: ${result.quality.warningCount}`
    );

    container.append(completeness, total, warningHeading);

    if (result.quality.warnings.length === 0) {
      container.append(
        createElement("p", "", "No quality warnings detected.")
      );
    } else {
      result.quality.warnings.forEach(warning => {
        const item = createElement(
          "p",
          "quality-warning",
          `${warning.recordId} — ${warning.issue}: ${warning.details.join(", ")}`
        );
        container.append(item);
      });
    }

    container.append(
      createElement(
        "p",
        "quality-note",
        "Completeness is not proof of factual accuracy. Demonstration records are not real-world evidence."
      )
    );
  }

  // =========================================
  // RESEARCH EXPLORER
  // =========================================

  function createExplorerControls(container) {
    const controls = createElement("div", "explorer-controls");

    const search = document.createElement("input");
    search.type = "search";
    search.placeholder = "Search records, locations, categories...";
    search.setAttribute("aria-label", "Search research records");

    const category = document.createElement("select");
    category.setAttribute("aria-label", "Filter by category");

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All categories";
    category.append(allOption);

    [...new Set(allRecords.map(r => r.category).filter(Boolean))]
      .sort()
      .forEach(value => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        category.append(option);
      });

    controls.append(search, category);

    const list = $("issue-list");
    container.insertBefore(controls, list);

    function update() {
      let filtered = records.search(allRecords, search.value);
      filtered = records.filterByCategory(filtered, category.value);
      renderRecordCards(filtered);
    }

    search.addEventListener("input", update);
    category.addEventListener("change", update);
  }

  function renderRecordCards(data) {
    const container = $("issue-list");
    if (!container) return;

    container.replaceChildren();

    show("record-summary", `${data.length} records found`);

    if (!data.length) {
      container.append(
        createElement("p", "", "No matching research records.")
      );
      return;
    }

    data.forEach(record => {
      const card = createElement("article", "issue-card");

      card.append(
        createElement("h3", "", record.title || "Untitled record"),
        createElement(
          "p",
          "",
          record.description || "No description provided."
        ),
        createElement(
          "p",
          "",
          `Category: ${record.category || "Unspecified"}`
        ),
        createElement(
          "p",
          "",
          `Location: ${record.location || "Not provided"}`
        ),
        createElement(
          "p",
          "",
          `Evidence: ${evidence.getEvidenceStatus(record)}`
        ),
        createElement(
          "p",
          "",
          `Date: ${record.date || "Not provided"}`
        ),
        createElement("small", "", record.id || "No record ID")
      );

      container.append(card);
    });
  }

  function renderExplorer(data) {
    const panel = $("issue-list")?.parentElement;
    if (!panel) return;

    createExplorerControls(panel);
    renderRecordCards(data);
  }

  // =========================================
  // GEOGRAPHIC INTELLIGENCE
  // =========================================

  function renderGeography(data) {
    const summary = geo.getSummary(data);

    show(
      "map-summary",
      `Records with coordinates: ${summary.mappedRecords} | Records without coordinates: ${summary.unmappedRecords}`
    );

    geo.initialize(data);
  }

  // =========================================
  // APPLICATION STARTUP
  // =========================================

  async function start() {
    show("record-summary", "Connecting to JANUS dataset...");

    try {
      if (!config || !evidence || !analysis || !records || !geo) {
        throw new Error("One or more JANUS modules failed to load.");
      }

      const response = await fetch(config.dataset.url, {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error(`Dataset request failed: ${response.status}`);
      }

      const dataset = await response.json();

      allRecords = Array.isArray(dataset)
        ? dataset
        : dataset.records;

      if (!Array.isArray(allRecords)) {
        throw new Error("Invalid dataset format.");
      }

      renderStats(allRecords);
      renderCharts(allRecords);
      renderEvidence(allRecords);
      renderAnalysis(allRecords);
      renderExplorer(allRecords);
      renderGeography(allRecords);

      console.log(
        `JANUS ${config.version} initialized with ${allRecords.length} records.`
      );

    } catch (error) {
      console.error("JANUS startup failure:", error);

      show("record-summary", `JANUS error: ${error.message}`);
      show("evidence-summary", "Evidence unavailable.");
      show("analysis-summary", "Analysis unavailable.");
      show("map-summary", "Geographic engine unavailable.");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }

})();
