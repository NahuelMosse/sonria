const port = Number(process.env.E2E_PORT) || 8702;
const app = `http://127.0.0.1:${port}/sonria/`;

export default {
  testDir: '.',
  outputDir: '../../.validation/e2e',
  timeout: 20_000,
  fullyParallel: true,
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: app,
    locale: 'es-AR',
    timezoneId: 'America/Argentina/Buenos_Aires',
    viewport: { width: 1440, height: 900 },
  },
  webServer: { command: 'node serve.mjs', url: app, env: { PORT: String(port) }, reuseExistingServer: false },
};
