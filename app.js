 
/*
 * JANUS Main Application
 * Version 1.0.0
 *
 * Connects all JANUS modules and renders the research interface.
 */

(() => {

  "use strict";

  const Config = window.JANUS_Config;
  const Evidence = window.JANUS_Evidence;
  const Analysis = window.JANUS_Analysis;
  const Records = window.JANUS_Records;
  const Geo = window.JANUS_Map;

  let dataset = [];
  let categoryChart = null;
  let verificationChart = null;

  const $ = id => document.getElementById(id);

  function element(tag, className, text) {

    const node = document.createElement(tag);

    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;

    return node;

  }

  function showMessage(id, message) {

    const target = $(id);

    if (target) target.textContent = message;

  }

  function renderStats() {

    const target = $("stats");

    if (!target) return;

    const summary = Records.getSummary(dataset);
    const evidence = Evidence.getSummary(dataset);
    const geography = Geo.getSummary(dataset);

    const items = [
      ["Total Records", summary.totalRecords],
      ["Categories", Object.keys(summary.categories).length],
      ["Verified Records", evidence.verifiedRecords],
      ["Mapped Records", geography.mappedRecords]
    ];

    target.replaceChildren();

    items.forEach(([label, value]) => {

      const card = element("div", "stat-card");
      card.append(
        element("span", "stat-label", label),
        element("strong", "stat-value", String(value))
      );

      target.appendChild(card);

    });

  }

  function renderCharts() {

    if (!window.Chart) return;

    const categoryCanvas = $("categoryChart");
    const verificationCanvas = $("verificationChart");

    if (categoryChart) categoryChart.destroy();
    if (verificationChart) verificationChart.destroy();

    const analysis = Analysis.analyzeDataset(dataset);

    if (categoryCanvas) {

      const categories = analysis.dataset.categories;

      categoryChart = new Chart(categoryCanvas, {
        type: "doughnut",
        data: {
          labels: Object.keys(categories),
          datasets: [{
            data: Object.values(categories)
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false
        }
      });

    }

    if (verificationCanvas) {

      const verification = analysis.dataset.verification;

      verificationChart = new Chart(verificationCanvas, {
        type: "bar",
        data: {
          labels: Object.keys(verification),
          datasets: [{
            label: "Records",
            data: Object.values(verification)
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                precision: 0
              }
            }
          }
        }
      });

    }

  }

  function renderEvidence() {

    const target = $("evidence-summary");

    if (!target) return;

    const summary = Evidence.getSummary(dataset);

    target.replaceChildren();

    const values = [
      ["Evidence completeness", summary.completenessAverage + "%"],
      ["Source coverage", summary.sourceCoverage + "%"],
      ["Under review", summary.underReviewRecords],
      ["Demonstration records", summary.demonstrationRecords],
      ["Incomplete records", summary.incompleteRecords]
    ];

    values.forEach(([label, value]) => {

      const item = element("div", "summary-item");

      item.append(
        element("span", "summary-label", label),
        element("strong", "summary-value", String(value))
      );

      target.appendChild(item);

    });

  }

  function renderAnalysis() {

    const target = $("analysis-summary");

    if (!target) return;

    const result = Analysis.analyzeDataset(dataset);

    target.replaceChildren();

    target.append(
      element(
        "p",
        "analysis-score",
        "Dataset completeness: " +
          result.evidence.completenessAverage + "%"
      ),
      element(
        "p",
        "",
        "Source coverage: " +
          result.evidence.sourceCoverage + "%"
      ),
      element(
        "p",
        "",
        "Mapped records: " +
          result.dataset.mappedRecords
      )
    );

    result.quality.warnings.forEach(warning => {

      const card = element("div", "quality-warning");

      card.appendChild(
        element("strong", "", warning.title)
      );

      warning.details.forEach(detail => {

        card.appendChild(element("p", "", detail));

      });

      target.appendChild(card);

    });

    if (!result.quality.warningCount) {

      target.appendChild(
        element("p", "", "No automated quality warnings detected.")
      );

    }

  }

  function createSelect(options, labelText) {

    const wrapper = element("label", "filter-control");
    wrapper.appendChild(element("span", "", labelText));

    const select = element("select");

    options.forEach(value => {

      const option = element("option", "", value);
      option.value = value;
      select.appendChild(option);

    });

    wrapper.appendChild(select);

    return { wrapper, select };

  }

  function renderExplorer() {

    const list = $("issue-list");

    if (!list) return;

    let controls = $("explorer-controls");

    if (!controls) {

      controls = element("div", "explorer-controls");
      controls.id = "explorer-controls";

      list.parentNode.insertBefore(controls, list);

    }

    controls.replaceChildren();

    const searchLabel = element("label", "filter-control");
    searchLabel.appendChild(element("span", "", "Search records"));

    const search = element("input");
    search.type = "search";
    search.placeholder = "Search by title, ID or location...";

    searchLabel.appendChild(search);

    const categories = [
      "All",
      ...new Set(dataset.map(record => record.category || "Unspecified"))
    ];

    const categoryFilter = createSelect(
      categories,
      "Category"
    );

    const statuses = [
      "All",
      ...new Set(dataset.map(record =>
        record.verification || "Unspecified"
      ))
    ];

    const statusFilter = createSelect(
      statuses,
      "Verification"
    );

    controls.append(
      searchLabel,
      categoryFilter.wrapper,
      statusFilter.wrapper
    );

    function update() {

      let filtered = Records.search(
        dataset,
        search.value
      );

      filtered = Records.filterByCategory(
        filtered,
        categoryFilter.select.value
      );

      filtered = Records.filterByStatus(
        filtered,
        statusFilter.select.value
      );

      renderRecords(filtered);

    }

    search.addEventListener("input", update);
    categoryFilter.select.addEventListener("change", update);
    statusFilter.select.addEventListener("change", update);

    renderRecords(dataset);

  }

  function renderRecords(records) {

    const target = $("issue-list");

    if (!target) return;

    target.replaceChildren();

    if (!records.length) {

      target.appendChild(
        element("p", "empty-state", "No matching records found.")
      );

      return;

    }

    records.forEach(record => {

      const card = element("article", "issue-card");

      const heading = element("div", "issue-card-header");

      heading.append(
        element("strong", "issue-title", record.title || "Untitled record"),
        element("span", "issue-id", record.id || "No ID")
      );

      const details = element("div", "issue-details");

      details.append(
        element("span", "", "Category: " + (record.category || "Unspecified")),
        element("span", "", "Location: " + (record.location || "Unspecified")),
        element("span", "", "Date: " + (record.date || "Unspecified")),
        element("span", "", "Status: " + (record.verification || "Unverified"))
      );

      card.append(
        heading,
        element("p", "issue-description", record.description || ""),
        details
      );

      if (record.is_demo === true) {

        card.appendChild(
          element("p", "demo-warning", "Fictional demonstration record")
        );

      }

      if (record.source_url) {

        const link = element("a", "source-link", "View source");

        try {

          const url = new URL(record.source_url);

          if (url.protocol === "https:" || url.protocol === "http:") {

            link.href = url.href;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            card.appendChild(link);

          }

        } catch (error) {
          // Invalid source URLs are not displayed as links.
        }

      }

      target.appendChild(card);

    });

  }

  function renderGeography() {

    const summary = Geo.getSummary(dataset);

    showMessage(
      "map-summary",
      summary.mappedRecords + " mapped records · " +
      summary.unmappedRecords + " records without valid coordinates"
    );

    Geo.initialize(dataset);

  }

  function renderRecordSummary() {

    const summary = Records.getSummary(dataset);

    showMessage(
      "record-summary",
      summary.totalRecords + " total records · " +
      summary.validRecords + " structurally complete · " +
      summary.invalidRecords + " incomplete"
    );

  }

  function renderAll() {

    renderStats();
    renderCharts();
    renderEvidence();
    renderAnalysis();
    renderExplorer();
    renderGeography();
    renderRecordSummary();

  }

  async function start() {

    try {

      if (!Config || !Evidence || !Analysis || !Records || !Geo) {

        throw new Error(
          "A JANUS module is missing. Check the script loading order."
        );

      }

      showMessage("record-summary", "Loading JANUS research dataset...");

      const response = await fetch(
        Config.dataset.url,
        { cache: "no-store" }
      );

      if (!response.ok) {

        throw new Error(
          "Dataset request failed: HTTP " + response.status
        );

      }

      const data = await response.json();

      dataset = Records.normalize(
        Array.isArray(data) ? data : data.records
      );

      renderAll();

      console.info(
        "JANUS initialized successfully.",
        dataset.length,
        "records loaded."
      );

    } catch (error) {

      console.error("JANUS startup error:", error);

      const message =
        "JANUS could not load: " + error.message;

      [
        "record-summary",
        "evidence-summary",
        "analysis-summary",
        "map-summary"
      ].forEach(id => showMessage(id, message));

    }

  }

  if (document.readyState === "loading") {

    document.addEventListener("DOMContentLoaded", start);

  } else {

    start();

  }

})();
