import { PNG_DATA_URL, api, loginAsOwner } from "../support/api";

describe("Portfolio and profile", () => {
  let token = "";

  before(() => {
    loginAsOwner().then((value) => {
      token = value;
    });
  });

  it("exposes the whole portfolio to visitors without a token", () => {
    api("GET", "/portfolio").then((response) => {
      expect(response.status).to.eq(200);
      const portfolio = response.body.data.portfolio;
      expect(portfolio).to.have.property("profile");
      ["education", "pathways", "skillCategories", "certifications", "projects"].forEach(
        (section) => {
          expect(portfolio[section]).to.be.an("array");
        },
      );
    });
  });

  it("refuses visitors the profile update", () => {
    api("PUT", "/profile", undefined, { fullName: "Intruder" }).then(
      (response) => {
        expect(response.status).to.eq(401);
      },
    );
  });

  it("updates, trims and clears profile fields", () => {
    api("PUT", "/profile", token, {
      fullName: "  Test Owner  ",
      interests: [" AI ", "Web"],
      portrait: PNG_DATA_URL,
    }).then((updated) => {
      expect(updated.status).to.eq(200);
      expect(updated.body.data.profile.fullName).to.eq("Test Owner");
      expect(updated.body.data.profile.interests).to.deep.eq(["AI", "Web"]);
      api("GET", "/portfolio").then((read) => {
        expect(read.body.data.portfolio.profile.portrait).to.eq(PNG_DATA_URL);
      });
      api("PUT", "/profile", token, { portrait: null, fullName: "" }).then(
        (cleared) => {
          expect(cleared.status).to.eq(200);
          expect(cleared.body.data.profile.portrait).to.eq(null);
        },
      );
    });
  });

  it("rejects invalid portraits and links", () => {
    api("PUT", "/profile", token, { portrait: "not-a-data-url" }).then(
      (portrait) => {
        expect(portrait.status).to.eq(400);
      },
    );
    api("PUT", "/profile", token, {
      portrait: "data:application/pdf;base64,AAAA",
    }).then((wrongType) => {
      expect(wrongType.status).to.eq(400);
    });
    api("PUT", "/profile", token, { githubUrl: "javascript:alert(1)" }).then(
      (link) => {
        expect(link.status).to.eq(400);
      },
    );
  });
});
