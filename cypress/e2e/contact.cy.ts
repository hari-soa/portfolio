import { NIL_UUID, api, loginAsOwner } from "../support/api";

describe("Contact messages", () => {
  let token = "";

  before(() => {
    loginAsOwner().then((value) => {
      token = value;
    });
  });

  it("validates the message sent by a visitor", () => {
    api("POST", "/contact", undefined, {
      name: "A",
      email: "not-an-email",
      message: "short",
    }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });

  it("stores a visitor message that only the owner can read and delete", () => {
    api("POST", "/contact", undefined, {
      name: "  Visitor ",
      email: "Visitor@Example.com",
      message: "Hello, I would like to work with you.",
    }).then((created) => {
      expect(created.status).to.eq(201);
      const message = created.body.data.contactMessage;
      expect(message.name).to.eq("Visitor");
      expect(message.email).to.eq("visitor@example.com");

      api("GET", "/contact/messages").then((anonymous) => {
        expect(anonymous.status).to.eq(401);
      });
      api("GET", "/contact/messages", token).then((list) => {
        expect(list.status).to.eq(200);
        const ids = list.body.data.messages.map((item: { id: string }) => item.id);
        expect(ids).to.include(message.id);
      });
      api("DELETE", `/contact/messages/${message.id}`, token).then((deleted) => {
        expect(deleted.status).to.eq(204);
      });
    });
  });

  it("answers 404 when deleting an unknown message", () => {
    api("DELETE", `/contact/messages/${NIL_UUID}`, token).then((response) => {
      expect(response.status).to.eq(404);
    });
  });
});
