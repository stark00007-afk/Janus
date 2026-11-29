 
# JANUS
### Infrastructure Intelligence & Resilience Platform

JANUS is a modular infrastructure research and data-analysis prototype designed to organize infrastructure records, evaluate evidence completeness, analyze datasets and visualize geographically referenced information.

**Version:** 1.1.0  
**Environment:** GitHub Pages  
**Status:** Alpha

---

## 1. Core Capabilities

- Infrastructure research record exploration
- Record searching and category filtering
- Evidence completeness assessment
- Source URL validation
- Verification status tracking
- Dataset quality analysis
- Category-based data visualization
- Geographic record visualization
- Demonstration-data identification

## 2. Platform Architecture

```text
JANUS
│
├── index.html
│
├── style.css
│
├── config.js
│
├── app.js
│
├── evidence.js
│
├── analysis.js
│
├── records.js
│
├── map.js
│
└── data/
    └── issues.json
```

### Module Responsibilities

| Module | Responsibility |
|---|---|
| config.js | Central configuration |
| app.js | Application controller |
| evidence.js | Evidence validation |
| analysis.js | Dataset analysis |
| records.js | Record management |
| map.js | Geographic visualization |
| issues.json | Demonstration dataset |
| style.css | User interface styling |

## 3. Evidence Intelligence

JANUS evaluates records using required information fields:

- Record ID
- Title
- Category
- Description
- Location
- Date
- Source

It also checks whether a valid HTTP or HTTPS source URL is available.

Evidence completeness measures information availability. It does not establish factual accuracy.

## 4. Verification Statuses

- Unverified
- Under Review
- Verified
- Rejected
- Demonstration only

A record must not be marked Verified without appropriate supporting evidence and review.

## 5. Geographic Intelligence

The mapping engine uses Leaflet and external map tile services.

Only records with valid numeric latitude and longitude coordinates can appear on the map.

Records without coordinates remain available in the research system but are not geographically plotted.

## 6. Demonstration Data

The initial dataset contains three fictional demonstration records.

They are not real infrastructure observations.

No real-world locations, coordinates, measurements or verification claims should be inferred from them.

## 7. Deployment

JANUS can be hosted through GitHub Pages.

1. Open the repository.
2. Navigate to Settings.
3. Open Pages.
4. Select Deploy from a branch.
5. Select the main branch.
6. Select the root folder.
7. Save the settings.

After deployment, open the published GitHub Pages URL.

## 8. Technology Stack

- HTML
- CSS
- JavaScript
- JSON
- Leaflet
- OpenStreetMap-compatible map tiles
- Chart.js
- GitHub Pages

## 9. Current Limitations

This Alpha release is a browser-based static prototype.

It does not currently provide:

- Server-side processing
- Persistent database storage
- User authentication
- Multi-user collaboration
- Live infrastructure monitoring
- Automated official-data collection
- Independent verification of submitted evidence

External map tiles and JavaScript libraries require internet access.

## 10. Future Development

Potential future development areas include:

- Backend infrastructure
- Database integration
- Secure user authentication
- Official public-data integrations
- Evidence provenance tracking
- Advanced geospatial analysis
- Automated data-quality pipelines
- Infrastructure risk intelligence

---

**JANUS — Infrastructure Intelligence & Resilience Platform**

*Research. Evidence. Analysis. Resilience.*
