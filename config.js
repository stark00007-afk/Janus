 
/*
 * JANUS Configuration
 * Version 1.1.0
 *
 * Central configuration for the platform.
 * Never store private keys or secrets here.
 */

window.JANUS_Config = Object.freeze({

    appName: "JANUS",

    fullName: "Infrastructure Intelligence and Resilience Platform",

    version: "1.1.0",

    environment: "production",

    dataUrl: "data/issues.json",

    modules: Object.freeze({
        evidence: true,
        analysis: true,
        records: true,
        geographicIntelligence: true
    }),

    map: Object.freeze({
        enabled: true,
        defaultLatitude: 22.5,
        defaultLongitude: 79,
        defaultZoom: 4,
        maximumZoom: 19
    }),

    evidence: Object.freeze({
        requireSource: true,
        requireSourceUrl: true,
        requireVerification: true
    }),

    display: Object.freeze({
        recordsPerPage: 25,
        dateFormat: "YYYY-MM-DD",
        showDemonstrationWarnings: true
    })

});
