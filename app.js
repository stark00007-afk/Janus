
// =====================================
// JANUS Alpha 0.3
// Infrastructure Intelligence Dashboard
// =====================================

document.addEventListener("DOMContentLoaded", async () => {

    const main = document.querySelector("main");

    const dashboard = document.createElement("section");
    dashboard.id = "dashboard";

    dashboard.innerHTML = `
        <h2>Infrastructure Intelligence</h2>
        <p>Current dataset overview</p>

        <div class="stats-grid">
            <div class="stat-card">
                <h3 id="total-count">0</h3>
                <p>Total Records</p>
            </div>

            <div class="stat-card">
                <h3 id="category-count">0</h3>
                <p>Categories</p>
            </div>

            <div class="stat-card">
                <h3 id="verified-count">0</h3>
                <p>Verified Records</p>
            </div>

            <div class="stat-card">
                <h3 id="pending-count">0</h3>
                <p>Unverified Records</p>
            </div>
        </div>

        <h3>Category Distribution</h3>
        <div id="category-stats"></div>
    `;

    main.prepend(dashboard);

    const explorer = document.createElement("section");
    explorer.id = "issue-explorer";

    explorer.innerHTML = `
        <h2>Infrastructure Issue Explorer</h2>
        <p>Search and explore recorded observations.</p>

        <input
            type="search"
            id="issue-search"
            placeholder="Search records..."
        >

        <select id="category-filter">
            <option value="all">All Categories</option>
        </select>

        <p id="issue-count">Loading records...</p>
        <div id="issue-list"></div>
    `;

    main.appendChild(explorer);

    const searchInput = document.getElementById("issue-search");
    const categoryFilter = document.getElementById("category-filter");
    const issueList = document.getElementById("issue-list");

    function element(tag, content, className) {
        const el = document.createElement(tag);
        el.textContent = content;
        if (className) el.className = className;
        return el;
    }

    function updateDashboard(records) {

        const categories = [
            ...new Set(records.map(r => r.category))
        ];

        const verified = records.filter(
            r => r.verification === "Verified" && !r.is_demo
        ).length;

        document.getElementById("total-count").textContent =
            records.length;

        document.getElementById("category-count").textContent =
            categories.length;

        document.getElementById("verified-count").textContent =
            verified;

        document.getElementById("pending-count").textContent =
            records.length - verified;

        const stats = document.getElementById("category-stats");
        stats.replaceChildren();

        categories.forEach(category => {

            const count = records.filter(
                r => r.category === category
            ).length;

            const item = element(
                "div",
                `${category}: ${count} record(s)`,
                "category-stat"
            );

            stats.appendChild(item);
        });
    }

    function displayRecords(records) {

        const search = searchInput.value.toLowerCase();
        const category = categoryFilter.value;

        const filtered = records.filter(record => {

            const text = [
                record.title,
                record.description,
                record.location,
                record.category
            ].join(" ").toLowerCase();

            return text.includes(search) &&
                (category === "all" ||
                record.category === category);
        });

        issueList.replaceChildren();

        document.getElementById("issue-count").textContent =
            `${filtered.length} record(s) found`;

        if (!filtered.length) {
            issueList.appendChild(
                element("p", "No matching records found.")
            );
            return;
        }

        filtered.forEach(record => {

            const card = element("article", "", "card");

            card.appendChild(element("h3", record.title));
            card.appendChild(element("p", record.description));
            card.appendChild(element("p", `Category: ${record.category}`));
            card.appendChild(element("p", `Location: ${record.location}`));
            card.appendChild(element("p", `Date: ${record.date}`));
            card.appendChild(element("p", `Source: ${record.source}`));
            card.appendChild(element("p", `Verification: ${record.verification}`));
            card.appendChild(element("p", `Priority: ${record.priority}`));

            if (record.is_demo) {
                card.appendChild(
                    element("span", "DEMONSTRATION DATA")
                );
            }

            if (record.source_url) {
                const link = document.createElement("a");
                link.textContent = "View source";
                link.href = record.source_url;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                card.appendChild(link);
            }

            issueList.appendChild(card);
        });
    }

    try {

        const response = await fetch("data/issues.json");

        if (!response.ok) {
            throw new Error("Dataset loading failed");
        }

        const data = await response.json();
        const records = data.records;

        updateDashboard(records);

        const categories = [
            ...new Set(records.map(r => r.category))
        ];

        categories.forEach(category => {
            const option = document.createElement("option");
            option.value = category;
            option.textContent = category;
            categoryFilter.appendChild(option);
        });

        searchInput.addEventListener("input", () =>
            displayRecords(records)
        );

        categoryFilter.addEventListener("change", () =>
            displayRecords(records)
        );

        displayRecords(records);

        console.log("JANUS Alpha 0.3 ready.");

    } catch (error) {

        document.getElementById("total-count").textContent = "Error";
        document.getElementById("issue-count").textContent =
            "Unable to load dataset.";

        console.error(error);
    }

});


