 
(() => {
  "use strict";

  // JANUS module access: these modules use top-level const declarations,
  // so they are not necessarily available as window properties.
  const config = window.JANUS_Config;

  const evidence =
    typeof JANUS_Evidence !== "undefined"
      ? JANUS_Evidence
      : window.JANUS_Evidence;

  const analysis =
    typeof JANUS_Analysis !== "undefined"
      ? JANUS_Analysis
      : window.JANUS_Analysis;

  const records =
    typeof JANUS_Records !== "undefined"
      ? JANUS_Records
      : window.JANUS_Records;

  const map =
    typeof JANUS_Map !== "undefined"
      ? JANUS_Map
      : window.JANUS_Map;

  const $ = id => document.getElementById(id);

  function show(id, message) {
    const element = $(id);
    if (element) element.textContent = message;
  }

  function makeStatCard(label, value) {
    const card = document.createElement("article");
    card.className = "stat-card";

    const heading = document.createElement("h3");
    heading.textContent = label;

    const number = document.createElement("p");
    number.textContent = String(value);

    card.append(heading, number);
    return card;
  }

  function renderStats(data) {
    const container = $("stats");
    if (!container) return;

    const recordSummary = records.getSummary(data);
    const evidenceSummary = evidence.getSummary(data);
    const mapSummary = map.getSummary(data);

    const categories = new Set(
      data.map(record => record.category).filter(Boolean)
    ).size;

    container.replaceChildren();

    [
      ["Total Records", recordSummary.total],
      ["Categories", categories],
      ["Verified Records", evidenceSummary.verified],
      ["Mapped Records", mapSummary.mappedRecords]
    ].forEach(([label, value]) => {
      container.append(makeStatCard(label, value));
    });
  }

  let categoryChart = null;
  let verificationChart = null;

  function renderCharts(data) {
    const categoryCanvas = $("categoryChart");
    const verificationCanvas = $("verificationChart");

    if (typeof Chart === "undefined") {
      if (categoryCanvas) {
        categoryCanvas.insertAdjacentHTML(
          "afterend",
          '<p class="chart-error">Chart library unavailable. Check your internet connection and reload.</p>'
        );
      }
      if (verificationCanvas) {
        verificationCanvas.insertAdjacentHTML(
          "afterend",
          '<p class="chart-error">Chart library unavailable. Check your internet connection and reload.</p>'
        );
      }
      return;
    }

    const categoryCounts = {};

    data.forEach(record => {
      const category = record.category || "Uncategorized";
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
    });

    // Demonstration records are deliberately kept separate.
    const statusCounts = {
      "Verified": 0,
      "Under Review": 0,
      "Unverified": 0,
      "Rejected": 0,
      "Demonstration only": 0
    };

    data.forEach(record => {
      if (record.is_demo === true ||
          record.verification === "Demonstration only") {
        statusCounts["Demonstration only"]++;
        return;
      }

      const status = record.verification || "Unverified";

      if (Object.prototype.hasOwnProperty.call(statusCounts, status)) {
        statusCounts[status]++;
      } else {
        statusCounts["Unverified"]++;
      }
    });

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
              labels: {
                color: "#a5b6cc",
                padding: 15
              }
            }
          }
        }
      });
    }

    if (verificationCanvas) {
      if (verificationChart) verificationChart.destroy();

      verificationChart = new Chart(verificationCanvas, {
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
            borderRadius: 6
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
              },
              grid: {
                color: "#263b5544"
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

  function renderEvidence(data) {
    const summary = evidence.getSummary(data);

    show(
      "evidence-summary",
      `Verified: ${summary.verified} | Under Review: ${summary.underReview} | Unverified: ${summary.unverified} | Rejected: ${summary.rejected} | Demonstration only: ${summary.demonstration}`
    );
  }

  function renderAnalysis(data) {
    const result = analysis.analyze(data);
    const container = $("analysis-summary");

    if (!container) return;

    container.replaceChildren();

    const completeness = result.evidence
      ? result.evidence.completenessAverage
      : 0;

    const description = document.createElement("p");
    description.textContent =
      `Records analysed: ${result.dataset.totalRecords}. Evidence-field completeness: ${completeness}%.`;

    container.append(description);

    const heading = document.createElement("h3");
    heading.textContent = "Data quality warnings";
    container.append(heading);

    const warnings = result.quality.warnings || [];

    if (warnings.length === 0) {
      const message = document.createElement("p");
      message.textContent = "No quality warnings detected.";
      container.append(message);
    } else {
      warnings.forEach(warning => {
        const item = document.createElement("p");

        if (typeof warning === "string") {
          item.textContent = warning;
        } else {
          const details = Array.isArray(warning.details)
            ? warning.details.join(", ")
            : "";

          item.textContent =
            `${warning.recordId || "Record"} — ${warning.issue || "Warning"}: ${details}`;
        }

        container.append(item);
      });
    }

    const note = document.createElement("p");
    note.textContent =
      "Completeness measures available information, not factual accuracy. Demonstration records are not real-world evidence.";
    container.append(note);
  }

  function renderRecords(data) {
    const container = $("issue-list");
    if (!container) return;

    container.replaceChildren();

    show("record-summary", `${data.length} records loaded`);

    if (data.length === 0) {
      container.textContent = "No records are currently available.";
      return;
    }

    data.forEach(record => {
      const card = document.createElement("article");
      card.className = "issue-card";

      const title = document.createElement("h3");
      title.textContent = record.title || "Untitled record";

      const description = document.createElement("p");
      description.textContent =
        record.description || "No description provided.";

      const category = document.createElement("p");
      category.textContent =
        `Category: ${record.category || "Not specified"}`;

      const location = document.createElement("p");
      location.textContent =
        `Location: ${record.location || "Not provided"}`;

      const status = document.createElement("p");
      status.textContent =
        `Evidence status: ${record.is_demo === true
          ? "Demonstration only"
          : (record.verification || "Unverified")}`;

      const date = document.createElement("p");
      date.textContent = `Date: ${record.date || "Not provided"}`;

      const id = document.createElement("small");
      id.textContent = record.id || "No record ID";

      card.append(title, description, category, location, status, date, id);
      container.append(card);
    });
  }

  function renderMapSummary(data) {
    const summary = map.getSummary(data);

    show(
      "map-summary",
      `Records with coordinates: ${summary.mappedRecords} | Records without coordinates: ${summary.unmappedRecords}`
    );
  }

  async function start() {
    show("record-summary", "Connecting to JANUS dataset...");

    try {
      if (!config || !evidence || !analysis || !records || !map) {
        throw new Error(
          "A JANUS module did not load. Check the script filenames in index.html."
        );
      }

      const response = await fetch(config.dataset.url, {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error(
          `Dataset request failed (${response.status}). Check data/issues.json.`
        );
      }

      const dataset = await response.json();

      // Current JANUS dataset format: { project, version, records: [...] }
      const data = Array.isArray(dataset)
        ? dataset
        : dataset.records;

      if (!Array.isArray(data)) {
        throw new Error(
          "Dataset format error: expected an array or an object containing a records array."
        );
      }

      renderStats(data);
      renderCharts(data);
      renderEvidence(data);
      renderAnalysis(data);
      renderRecords(data);
      renderMapSummary(data);

      console.log(
        `${config.appName} loaded successfully: ${data.length} records.`
      );

    } catch (error) {
      console.error("JANUS startup error:", error);

      show("record-summary", `JANUS error: ${error.message}`);
      show("evidence-summary", "Evidence information could not be loaded.");
      show("analysis-summary", "Analysis could not be completed.");
      show("map-summary", "Geographic information could not be loaded.");
    }
  }

  start();
})();
