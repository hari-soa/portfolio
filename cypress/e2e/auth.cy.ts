import { api, loginAsOwner, ownerCredentials } from "../support/api";

describe("Owner authentication", () => {
  let token = "";

  before(() => {
    loginAsOwner().then((value) => {
      token = value;
    });
  });

  it("rejects a wrong password with the same message as an unknown email", () => {
    ownerCredentials().then(({ ownerEmail }) => {
      api("POST", "/auth/login", undefined, {
        email: ownerEmail,
        password: "wrong-password",
      }).then((wrongPassword) => {
        api("POST", "/auth/login", undefined, {
          email: "nobody@example.com",
          password: "wrong-password",
        }).then((unknownEmail) => {
          expect(wrongPassword.status).to.eq(401);
          expect(unknownEmail.status).to.eq(401);
          expect(wrongPassword.body.message).to.eq(unknownEmail.body.message);
        });
      });
    });
  });

  it("returns the account of the authenticated owner without the password", () => {
    ownerCredentials().then(({ ownerEmail }) => {
      api("GET", "/auth/me", token).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body.data.owner.email).to.eq(ownerEmail.toLowerCase());
        expect(response.body.data.owner).not.to.have.property("password");
      });
    });
  });

  it("requires a valid token", () => {
    api("GET", "/auth/me").then((missing) => {
      expect(missing.status).to.eq(401);
    });
    api("GET", "/auth/me", "invalid.token.value").then((invalid) => {
      expect(invalid.status).to.eq(401);
    });
  });

  it("requires the current password and a change to apply", () => {
    api("PATCH", "/auth/credentials", token, {
      currentPassword: "wrong-password",
      newPassword: "AnotherPass-2026",
    }).then((wrong) => {
      expect(wrong.status).to.eq(403);
    });
    ownerCredentials().then(({ ownerPassword }) => {
      api("PATCH", "/auth/credentials", token, {
        currentPassword: ownerPassword,
      }).then((empty) => {
        expect(empty.status).to.eq(400);
      });
    });
  });

  it("changes the password and restores it", () => {
    const temporaryPassword = "Temporary-Pass-2026";
    ownerCredentials().then(({ ownerEmail, ownerPassword }) => {
      api("PATCH", "/auth/credentials", token, {
        currentPassword: ownerPassword,
        newPassword: temporaryPassword,
      }).then((changed) => {
        expect(changed.status).to.eq(200);
        const newToken = changed.body.data.token as string;
        api("POST", "/auth/login", undefined, {
          email: ownerEmail,
          password: ownerPassword,
        }).then((oldPassword) => {
          expect(oldPassword.status).to.eq(401);
        });
        api("PATCH", "/auth/credentials", newToken, {
          currentPassword: temporaryPassword,
          newPassword: ownerPassword,
        }).then((restored) => {
          expect(restored.status).to.eq(200);
        });
      });
    });
  });
});
