 
(() => {
  "use strict";

  const config = window.JANUS_Config;
  const evidence = window.JANUS_Evidence;
  const analysis = window.JANUS_Analysis;
  const records = window.JANUS_Records;
  const map = window.JANUS_Map;

  const $ = id => document.getElementById(id);

  function show(id, content) {
    const element = $(id);
    if (element) element.textContent = content;
  }

  function createCard(label, value) {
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

    container.replaceChildren();

    const summary = records.getSummary(data);
    const evidenceSummary = evidence.getSummary(data);
    const mapSummary = map.getSummary(data);

    [
      ["Total Records", summary.total],
      ["Categories", summary.categories],
      ["Verified Records", evidenceSummary.verified],
      ["Mapped Records", mapSummary.mapped]
    ].forEach(([label, value]) => {
      container.append(createCard(label, value));
    });
  }

  let categoryChart;
  let verificationChart;

  function renderCharts(data) {
    if (typeof Chart === "undefined") {
      show("record-summary", "Chart library unavailable. Check your internet connection.");
      return;
    }

    const categoryCounts = {};

    data.forEach(record => {
      const category = record.category || "Uncategorized";
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
    });

    const statusCounts = {
      "Verified": 0,
      "Under Review": 0,
      "Unverified": 0,
      "Rejected": 0
    };

    data.forEach(record => {
      const status = record.verification || "Unverified";
      if (statusCounts[status] !== undefined) {
        statusCounts[status]++;
      } else {
        statusCounts["Unverified"]++;
      }
    });

    const categoryCanvas = $("categoryChart");
    const verificationCanvas = $("verificationChart");

    if (categoryCanvas) {
      categoryChart?.destroy();

      categoryChart = new Chart(categoryCanvas, {
        type: "doughnut",
        data: {
          labels: Object.keys(categoryCounts),
          datasets: [{
            data: Object.values(categoryCounts),
            backgroundColor: ["#55a8ff", "#9b8cff", "#43d6a0", "#efbd6a"],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: { color: "#a5b6cc", padding: 15 }
            }
          }
        }
      });
    }

    if (verificationCanvas) {
      verificationChart?.destroy();

      verificationChart = new Chart(verificationCanvas, {
        type: "bar",
        data: {
          labels: Object.keys(statusCounts),
          datasets: [{
            label: "Records",
            data: Object.values(statusCounts),
            backgroundColor: ["#43d6a0", "#efbd6a", "#55a8ff", "#e47777"],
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
              ticks: { color: "#a5b6cc", precision: 0 },
              grid: { color: "#263b5544" }
            }
          },
          plugins: { legend: { display: false } }
        }
      });
    }
  }

  function renderEvidence(data) {
    const summary = evidence.getSummary(data);

    show(
      "evidence-summary",
      `Verified: ${summary.verified} | Under Review: ${summary.underReview} | Unverified: ${summary.unverified} | Rejected: ${summary.rejected} | Demonstration: ${summary.demonstration}`
    );
  }

  function renderAnalysis(data) {
    const result = analysis.analyze(data);
    const container = $("analysis-summary");

    if (!container) return;

    container.replaceChildren();

    const description = document.createElement("p");
    description.textContent =
      `Records analysed: ${result.dataset.total}. Completeness: ${result.quality.completeness}%.`;

    container.append(description);

    const heading = document.createElement("h3");
    heading.textContent = "Data quality warnings";
    container.append(heading);

    const warnings = result.quality.warnings || [];

    if (!warnings.length) {
      const message = document.createElement("p");
      message.textContent = "No quality warnings detected.";
      container.append(message);
    } else {
      warnings.forEach(warning => {
        const item = document.createElement("p");
        item.textContent = typeof warning === "string"
          ? warning
          : JSON.stringify(warning);
        container.append(item);
      });
    }

    const note = document.createElement("p");
    note.textContent =
      "Completeness measures available information, not factual accuracy.";
    container.append(note);
  }

  function renderRecords(data) {
    const container = $("issue-list");
    if (!container) return;

    container.replaceChildren();
    show("record-summary", `${data.length} records loaded`);

    data.forEach(record => {
      const card = document.createElement("article");
      card.className = "issue-card";

      const title = document.createElement("h3");
      title.textContent = record.title || "Untitled record";

      const description = document.createElement("p");
      description.textContent =
        record.description || "No description provided.";

      const location = document.createElement("p");
      location.textContent =
        `Location: ${record.location || "Not provided"}`;

      const status = document.createElement("p");
      status.textContent =
        `Status: ${record.verification || "Unverified"}`;

      const id = document.createElement("small");
      id.textContent = record.id || "No record ID";

      card.append(title, description, location, status, id);
      container.append(card);
    });
  }

  function renderMapSummary(data) {
    const summary = map.getSummary(data);

    show(
      "map-summary",
      `Records with coordinates: ${summary.mapped} | Records without coordinates: ${summary.unmapped}`
    );
  }

  async function start() {
    if (!config || !evidence || !analysis || !records || !map) {
      show("record-summary", "A JANUS module failed to load. Check filenames.");
      return;
    }

    try {
      const response = await fetch(config.dataset.url);

      if (!response.ok) {
        throw new Error(`Dataset request failed: ${response.status}`);
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Dataset must contain a JSON array.");
      }

      renderStats(data);
      renderCharts(data);
      renderEvidence(data);
      renderAnalysis(data);
      renderRecords(data);
      renderMapSummary(data);

      console.log(`${config.appName} loaded successfully.`);
    } catch (error) {
      console.error("JANUS startup error:", error);
      show("record-summary", `Unable to load records: ${error.message}`);
    }
  }

  start();
})();
