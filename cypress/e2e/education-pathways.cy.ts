import { NIL_UUID, api, loginAsOwner } from "../support/api";

describe("Education and pathways", () => {
  let token = "";

  before(() => {
    loginAsOwner().then((value) => {
      token = value;
    });
  });

  it("requires the owner token to write", () => {
    api("POST", "/education", undefined, {
      degree: "BSc",
      institution: "University",
    }).then((response) => {
      expect(response.status).to.eq(401);
    });
  });

  it("validates required fields", () => {
    api("POST", "/education", token, { institution: "University" }).then(
      (response) => {
        expect(response.status).to.eq(400);
      },
    );
    api("POST", "/pathways", token, { description: "No title" }).then(
      (response) => {
        expect(response.status).to.eq(400);
      },
    );
  });

  it("creates, updates, lists and deletes an education entry", () => {
    api("POST", "/education", token, {
      degree: "  Bachelor of Science ",
      institution: "University",
      period: "2024 - 2027",
    }).then((created) => {
      expect(created.status).to.eq(201);
      const entry = created.body.data.education;
      expect(entry.degree).to.eq("Bachelor of Science");
      api("PATCH", `/education/${entry.id}`, token, { milestone: "Thesis" }).then(
        (updated) => {
          expect(updated.status).to.eq(200);
          expect(updated.body.data.education.milestone).to.eq("Thesis");
        },
      );
      api("GET", "/portfolio").then((portfolio) => {
        const ids = portfolio.body.data.portfolio.education.map(
          (item: { id: string }) => item.id,
        );
        expect(ids).to.include(entry.id);
      });
      api("DELETE", `/education/${entry.id}`, token).then((deleted) => {
        expect(deleted.status).to.eq(204);
      });
      api("DELETE", `/education/${entry.id}`, token).then((again) => {
        expect(again.status).to.eq(404);
      });
    });
  });

  it("creates, updates and deletes a pathway", () => {
    api("POST", "/pathways", token, {
      title: "Full-Stack track",
      description: "React and Node",
    }).then((created) => {
      expect(created.status).to.eq(201);
      const pathway = created.body.data.pathway;
      api("PATCH", `/pathways/${pathway.id}`, token, { period: "2026" }).then(
        (updated) => {
          expect(updated.body.data.pathway.period).to.eq("2026");
        },
      );
      api("DELETE", `/pathways/${pathway.id}`, token).then((deleted) => {
        expect(deleted.status).to.eq(204);
      });
    });
  });

  it("answers 404 for unknown identifiers and 400 for malformed ones", () => {
    api("PATCH", `/education/${NIL_UUID}`, token, { period: "x" }).then(
      (unknown) => {
        expect(unknown.status).to.eq(404);
      },
    );
    api("PATCH", "/education/not-a-uuid", token, { period: "x" }).then(
      (malformed) => {
        expect(malformed.status).to.eq(400);
      },
    );
  });
});
