 
/*
 * JANUS Application Controller
 * Version 1.1.0
 */

(() => {
    "use strict";

    const Config = window.JANUS_Config;
    const Evidence = window.JANUS_Evidence;
    const Analysis = window.JANUS_Analysis;
    const Records = window.JANUS_Records;
    const MapEngine = window.JANUS_Map;

    let allRecords = [];
    let chartInstance = null;

    const $ = id => document.getElementById(id);

    function setText(id, value) {
        const element = $(id);
        if (element) element.textContent = value;
    }

    function safe(value) {
        return String(value ?? "").replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            })[character]
        );
    }

    async function loadRecords() {
        const dataUrl =
            Config && Config.dataUrl
                ? Config.dataUrl
                : "data/issues.json";

        try {
            const response = await fetch(dataUrl, {
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error(
                    "Dataset request failed: " + response.status
                );
            }

            const data = await response.json();

            if (Array.isArray(data)) {
                return data;
            }

            if (data && Array.isArray(data.records)) {
                return data.records;
            }

            throw new Error("Unexpected dataset structure.");

        } catch (error) {
            console.error("JANUS data loading error:", error);
            return [];
        }
    }

    function renderOverview() {
        const summary = Evidence.getSummary(allRecords);
        const mapSummary = MapEngine.getSummary(allRecords);

        setText("total-records", summary.totalRecords);
        setText("verified-records", summary.verifiedRecords);
        setText(
            "completeness-score",
            summary.completenessAverage + "%"
        );
        setText("mapped-records", mapSummary.mappedRecords);
        setText("map-record-count", mapSummary.mappedRecords);
    }

    function renderResearch(records = allRecords) {
        const container = $("research-results");
        if (!container) return;

        if (!records.length) {
            container.textContent = "No matching records found.";
            return;
        }

        const rows = records.map(record => `
            <tr>
                <td>${safe(record.id)}</td>
                <td>${safe(record.title)}</td>
                <td>${safe(record.category)}</td>
                <td>${safe(record.location)}</td>
                <td>${safe(Evidence.getEvidenceStatus(record))}</td>
            </tr>
        `).join("");

        container.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Location</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        `;
    }

    function renderEvidence() {
        const container = $("evidence-results");
        if (!container) return;

        const results = allRecords.map(record => ({
            record,
            evidence: Evidence.checkRecord(record)
        }));

        if (!results.length) {
            container.textContent = "No evidence records available.";
            return;
        }

        const rows = results.map(item => `
            <tr>
                <td>${safe(item.record.id)}</td>
                <td>${safe(item.record.title)}</td>
                <td>${safe(item.evidence.status)}</td>
                <td>${item.evidence.completeness}%</td>
                <td>${item.evidence.warnings.length}</td>
            </tr>
        `).join("");

        container.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Record</th>
                        <th>Title</th>
                        <th>Evidence Status</th>
                        <th>Completeness</th>
                        <th>Warnings</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        `;
    }

    function renderAnalysis() {
        const container = $("analysis-results");
        if (!container) return;

        const report = Analysis.analyzeDataset(allRecords);

        const quality = report.quality;
        const evidence = report.evidence;
        const dataset = report.dataset;

        container.innerHTML = `
            <div class="stats-grid">
                <article class="stat-card">
                    <p>Dataset Records</p>
                    <h3>${dataset.totalRecords}</h3>
                </article>

                <article class="stat-card">
                    <p>Source Coverage</p>
                    <h3>${evidence.sourceCoverage}%</h3>
                </article>

                <article class="stat-card">
                    <p>Incomplete Records</p>
                    <h3>${evidence.incompleteRecords}</h3>
                </article>

                <article class="stat-card">
                    <p>Quality Warnings</p>
                    <h3>${quality.warningCount}</h3>
                </article>
            </div>

            <div>
                <p>Mapped records: ${dataset.mappedRecords}</p>
                <p>Unmapped records: ${dataset.unmappedRecords}</p>
                <p>Demonstration records: ${evidence.demonstrationRecords}</p>
            </div>

            <h3>Quality Warnings</h3>

            ${
                quality.warnings.length
                    ? quality.warnings.map(warning => `
                        <article class="stat-card">
                            <strong>${safe(warning.title)}</strong>
                            ${warning.details.map(detail => `
                                <p>${safe(detail)}</p>
                            `).join("")}
                        </article>
                    `).join("")
                    : "<p>No quality warnings detected.</p>"
            }
        `;

        renderChart(dataset.categories);
    }

    function renderChart(categories = {}) {
        const canvas = $("analysis-chart");

        if (!canvas || !window.Chart) return;

        if (chartInstance) {
            chartInstance.destroy();
        }

        const labels = Object.keys(categories);
        const values = Object.values(categories);

        chartInstance = new Chart(canvas, {
            type: "bar",
            data: {
                labels,
                datasets: [{
                    label: "Records by Category",
                    data: values,
                    backgroundColor: [
                        "#38bdf8",
                        "#a78bfa",
                        "#34d399",
                        "#fbbf24"
                    ],
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        labels: {
                            color: "#edf4ff"
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: "#8fa2ba"
                        },
                        grid: {
                            color: "#26364d"
                        }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0,
                            color: "#8fa2ba"
                        },
                        grid: {
                            color: "#26364d"
                        }
                    }
                }
            }
        });
    }

    function applyFilters() {
        let filtered = allRecords;

        const search = $("record-search");
        const category = $("category-filter");
        const status = $("status-filter");

        if (search && search.value.trim()) {
            filtered = Records.search(filtered, search.value);
        }

        if (category) {
            filtered = Records.filterByCategory(
                filtered,
                category.value
            );
        }

        if (status) {
            filtered = Records.filterByStatus(
                filtered,
                status.value
            );
        }

        renderResearch(filtered);
    }

    function connectControls() {
        ["record-search", "category-filter", "status-filter"]
            .forEach(id => {
                const element = $(id);

                if (element) {
                    element.addEventListener(
                        "input",
                        applyFilters
                    );

                    element.addEventListener(
                        "change",
                        applyFilters
                    );
                }
            });
    }

    async function initialize() {
        allRecords = Records.normalize(
            await loadRecords()
        );

        renderOverview();
        renderResearch();
        renderEvidence();
        renderAnalysis();

        MapEngine.initialize(allRecords);

        connectControls();

        console.info(
            "JANUS initialized.",
            allRecords.length,
            "records loaded."
        );
    }

    document.addEventListener("DOMContentLoaded", initialize);

})();
