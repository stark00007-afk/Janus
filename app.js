 
(() => {
  "use strict";

  const config = window.JANUS_Config;
  const evidence = window.JANUS_Evidence;
  const analysis = window.JANUS_Analysis;
  const records = window.JANUS_Records;
  const map = window.JANUS_Map;

  const $ = (id) => document.getElementById(id);

  const show = (id, content) => {
    const element = $(id);
    if (element) element.textContent = content;
  };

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

    [
      ["Total Records", summary.total],
      ["Categories", summary.categories],
      ["Mapped Records", map.getSummary(data).mapped],
      ["Demonstration Records", data.filter(r => r.is_demo).length]
    ].forEach(([label, value]) => {
      container.appendChild(createCard(label, value));
    });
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

    const warnings = result.quality.warnings || [];

    const container = $("analysis-summary");
    if (!container) return;

    container.replaceChildren();

    const description = document.createElement("p");
    description.textContent =
      `Records analysed: ${result.dataset.total}. ` +
      `Completeness: ${result.quality.completeness}%`;

    container.appendChild(description);

    const warningHeading = document.createElement("h3");
    warningHeading.textContent = "Data Quality Warnings";
    container.appendChild(warningHeading);

    if (warnings.length === 0) {
      const message = document.createElement("p");
      message.textContent = "No quality warnings detected.";
      container.appendChild(message);
    } else {
      warnings.forEach(warning => {
        const item = document.createElement("p");
        item.textContent = typeof warning === "string"
          ? warning
          : JSON.stringify(warning);
        container.appendChild(item);
      });
    }

    const note = document.createElement("p");
    note.textContent =
      "Completeness measures available information, not whether a claim is true.";
    container.appendChild(note);
  }

  function renderRecords(data) {
    const container = $("issue-list");
    if (!container) return;

    container.replaceChildren();

    show(
      "record-summary",
      `${data.length} records loaded`
    );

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
      container.appendChild(card);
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
      show("record-summary", "A JANUS module failed to load. Check script filenames.");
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
      renderEvidence(data);
      renderAnalysis(data);
      renderRecords(data);
      renderMapSummary(data);

      console.log(`${config.appName} ${config.version} loaded successfully.`);
    } catch (error) {
      console.error("JANUS startup error:", error);
      show("record-summary", `Unable to load records: ${error.message}`);
    }
  }

  start();
})();
