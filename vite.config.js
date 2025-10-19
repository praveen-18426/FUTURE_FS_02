const { defineConfig } = require('vite')

// Minimal config: do not load @vitejs/plugin-react (ESM-only) to avoid CJS/ESM interop errors in some environments.
module.exports = defineConfig({})
