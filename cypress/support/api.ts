const API_PREFIX = "/api/v1";

export const PNG_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

export const PDF_DATA_URL = `data:application/pdf;base64,${btoa(
  "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF",
)}`;

export const NIL_UUID = "00000000-0000-0000-0000-000000000000";

export const api = (
  method: string,
  path: string,
  token?: string,
  body?: object,
) =>
  cy.request({
    method,
    url: `${API_PREFIX}${path}`,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body,
    failOnStatusCode: false,
  });

export const loginAsOwner = () =>
  api("POST", "/auth/login", undefined, {
    email: Cypress.env("ownerEmail"),
    password: Cypress.env("ownerPassword"),
  }).then((response) => response.body.data.token as string);
