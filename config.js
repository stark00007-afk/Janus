 
/*
 * JANUS Configuration
 * Infrastructure Intelligence & Resilience Platform
 *
 * Central configuration for the JANUS research prototype.
 * Never store API keys, passwords or private credentials here.
 */

window.JANUS_Config = Object.freeze({

  appName: "JANUS",

  fullName: "Infrastructure Intelligence & Resilience Platform",

  version: "1.0.0",

  stage: "Research Prototype",

  platform: {
    environment: "GitHub Pages",
    deployment: "Static",
    backend: false,
    database: false
  },

  dataset: {
    url: "data/issues.json",
    format: "json",
    demoMode: true,
    cache: "no-store"
  },

  categories: [
    "Water",
    "Environment"
  ],

  evidence: {
    statuses: [
      "Unverified",
      "Under Review",
      "Verified",
      "Rejected",
      "Demonstration only"
    ],

    requireSource: true,
    requireSourceUrlForVerification: true,
    allowDemoRecords: true
  },

  analysis: {
    enabled: true,
    calculateCompleteness: true,
    detectMissingFields: true,
    distinguishDemonstrationData: true
  },

  map: {
    enabled: true,
    provider: "OpenStreetMap",
    latitudeField: "latitude",
    longitudeField: "longitude",
    allowUnlocatedRecords: true,
    clusterMarkers: false
  },

  display: {
    recordsPerPage: 10,
    showDemonstrationWarning: true,
    showDataQuality: true,
    showEvidenceStatus: true,
    showGeographicSummary: true
  },

  security: {
    allowHtmlInRecords: false,
    externalLinksNewTab: true,
    exposeSecrets: false
  }

});
