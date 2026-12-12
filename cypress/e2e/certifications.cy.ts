import { PDF_DATA_URL, PNG_DATA_URL, api, loginAsOwner } from "../support/api";

describe("Certifications", () => {
  let token = "";

  before(() => {
    loginAsOwner().then((value) => {
      token = value;
    });
  });

  it("rejects files that are not PDFs", () => {
    api("POST", "/certifications", token, {
      title: "Certificate",
      pdfData: PNG_DATA_URL,
    }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });

  it("stores a PDF, exposes it publicly and removes it with null", () => {
    api("POST", "/certifications", token, {
      title: " Cloud Practitioner ",
      issuer: "Amazon",
      issuedDate: "May 2026",
      credentialId: "ABC123",
      pdfName: "cloud.pdf",
      pdfData: PDF_DATA_URL,
    }).then((created) => {
      expect(created.status).to.eq(201);
      const certification = created.body.data.certification;
      expect(certification.title).to.eq("Cloud Practitioner");
      expect(certification.pdfData).to.eq(PDF_DATA_URL);

      api("GET", "/portfolio").then((portfolio) => {
        const found = portfolio.body.data.portfolio.certifications.find(
          (item: { id: string }) => item.id === certification.id,
        );
        expect(found.pdfName).to.eq("cloud.pdf");
      });

      api("PATCH", `/certifications/${certification.id}`, token, {
        pdfData: null,
      }).then((cleared) => {
        expect(cleared.status).to.eq(200);
        expect(cleared.body.data.certification.pdfData).to.eq(null);
        expect(cleared.body.data.certification.pdfName).to.eq(null);
      });

      api("DELETE", `/certifications/${certification.id}`, token).then(
        (deleted) => {
          expect(deleted.status).to.eq(204);
        },
      );
    });
  });
});
