import { api } from "../support/api";

describe("API specification", () => {
  it("serves the OpenAPI document without authentication", () => {
    api("GET", "/spec").then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.openapi).to.eq("3.0.3");
      expect(response.body.paths).to.have.property("/portfolio");
    });
  });

  it("answers 404 for an unknown route", () => {
    api("GET", "/does-not-exist").then((response) => {
      expect(response.status).to.eq(404);
    });
  });
});
