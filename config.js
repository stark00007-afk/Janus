
/*
 * JANUS Configuration
 * Central settings for the platform.
 * No private keys or secrets belong in this file.
 */

window.JANUS_Config = Object.freeze({

  appName: "JANUS",
  fullName: "Infrastructure Intelligence & Resilience Platform",
  version: "0.9.0",
  stage: "Prototype",

  dataset: {
    url: "data/issues.json",
    demoMode: true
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
      "Rejected"
    ]
  },

  map: {
    enabled: true,
    latitudeField: "latitude",
    longitudeField: "longitude"
  },

  display: {
    recordsPerPage: 10,
    showDemonstrationWarning: true
  }

});
