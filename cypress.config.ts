import "dotenv/config";
import { defineConfig } from "cypress";

const DEFAULT_PORT = 3000;

export default defineConfig({
  e2e: {
    baseUrl: `http://localhost:${process.env.PORT || DEFAULT_PORT}`,
    specPattern: "cypress/e2e/**/*.cy.ts",
    supportFile: "cypress/support/e2e.ts",
    video: false,
    screenshotOnRunFailure: false,
    env: {
      ownerEmail: process.env.OWNER_EMAIL,
      ownerPassword: process.env.OWNER_PASSWORD,
    },
  },
});
