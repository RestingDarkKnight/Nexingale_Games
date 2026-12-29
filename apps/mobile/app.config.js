// Extends app.json. EXPO_BASE_URL serves the web build under a sub-path,
// e.g. "/Nexingale_Games" for GitHub Pages (see .github/workflows/pages.yml).
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
