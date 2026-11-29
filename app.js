
// =================================
// JANUS Alpha 0.2
// Infrastructure Issue Explorer
// =================================

document.addEventListener("DOMContentLoaded", async () => {

    const main = document.querySelector("main");

    const section = document.createElement("section");
    section.id = "issue-explorer";

    section.innerHTML = `
        <h2>Infrastructure Issue Explorer</h2>

        <p>Explore recorded infrastructure observations.</p>

        <input
            type="search"
            id="issue-search"
            placeholder="Search infrastructure issues..."
        >

        <select id="category-filter">
            <option value="all">All Categories</option>
        </select>

        <p id="issue-count">Loading records...</p>

        <div id="issue-list"></div>
    `;

    main.appendChild(section);

    const searchInput = document.getElementById("issue-search");
    const categoryFilter = document.getElementById("category-filter");
    const issueList = document.getElementById("issue-list");
    const issueCount = document.getElementById("issue-count");

    let records = [];

    function createElement(tag, text, className) {
        const element = document.createElement(tag);
        element.textContent = text;

        if (className) {
            element.className = className;
        }

        return element;
    }

    function displayRecords() {

        const search = searchInput.value.toLowerCase();
        const category = categoryFilter.value;

        const filtered = records.filter(record => {

            const searchableText = [
                record.title,
                record.description,
                record.location,
                record.category
            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(search);

            const matchesCategory =
                category === "all" ||
                record.category === category;

            return matchesSearch && matchesCategory;
        });

        issueList.replaceChildren();

        issueCount.textContent =
            `${filtered.length} record(s) found`;

        if (filtered.length === 0) {
            issueList.appendChild(
                createElement("p", "No matching records found.")
            );
            return;
        }

        filtered.forEach(record => {

            const card = createElement("article", "", "card");

            card.appendChild(
                createElement("h3", record.title)
            );

            card.appendChild(
                createElement("p", record.description)
            );

            card.appendChild(
                createElement("p", `Category: ${record.category}`)
            );

            card.appendChild(
                createElement("p", `Location: ${record.location}`)
            );

            card.appendChild(
                createElement("p", `Date: ${record.date}`)
            );

            card.appendChild(
                createElement("p", `Evidence: ${record.source}`)
            );

            card.appendChild(
                createElement("p", `Status: ${record.verification}`)
            );

            card.appendChild(
                createElement("p", `Priority: ${record.priority}`)
            );

            if (record.is_demo) {
                card.appendChild(
                    createElement("span", "DEMONSTRATION RECORD")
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
            throw new Error("Dataset could not be loaded.");
        }

        const data = await response.json();

        records = data.records;

        const categories = [
            ...new Set(records.map(record => record.category))
        ];

        categories.forEach(category => {
            const option = document.createElement("option");
            option.value = category;
            option.textContent = category;
            categoryFilter.appendChild(option);
        });

        searchInput.addEventListener("input", displayRecords);
        categoryFilter.addEventListener("change", displayRecords);

        displayRecords();

        console.log("JANUS database connected.");

    } catch (error) {

        issueCount.textContent = "Unable to load infrastructure records.";

        console.error("JANUS error:", error);
    }

});

