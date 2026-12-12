import { NIL_UUID, api, loginAsOwner } from "../support/api";

describe("Skill categories and skills", () => {
  let token = "";

  before(() => {
    loginAsOwner().then((value) => {
      token = value;
    });
  });

  it("rejects an oversized title", () => {
    api("POST", "/skill-categories", token, { title: "x".repeat(300) }).then(
      (response) => {
        expect(response.status).to.eq(400);
      },
    );
  });

  it("refuses to add a skill to an unknown category", () => {
    api("POST", `/skill-categories/${NIL_UUID}/skills`, token, {
      name: "React",
    }).then((response) => {
      expect(response.status).to.eq(404);
    });
  });

  it("manages a category with its skills and cascades the deletion", () => {
    api("POST", "/skill-categories", token, { title: " Frameworks " }).then(
      (created) => {
        expect(created.status).to.eq(201);
        const category = created.body.data.skillCategory;
        expect(category.title).to.eq("Frameworks");
        expect(category.icon).to.eq("code");
        expect(category.skills).to.deep.eq([]);

        api("POST", `/skill-categories/${category.id}/skills`, token, {
          name: " React ",
          level: "Advanced",
        }).then((skillCreated) => {
          expect(skillCreated.status).to.eq(201);
          const skill = skillCreated.body.data.skill;
          expect(skill.name).to.eq("React");
          api("PATCH", `/skills/${skill.id}`, token, { level: "Expert" }).then(
            (updated) => {
              expect(updated.body.data.skill.level).to.eq("Expert");
            },
          );
          api("GET", "/portfolio").then((portfolio) => {
            const found = portfolio.body.data.portfolio.skillCategories.find(
              (item: { id: string }) => item.id === category.id,
            );
            expect(found.skills).to.have.length(1);
          });
          api("DELETE", `/skill-categories/${category.id}`, token).then(
            (deleted) => {
              expect(deleted.status).to.eq(204);
            },
          );
          api("DELETE", `/skills/${skill.id}`, token).then((orphan) => {
            expect(orphan.status).to.eq(404);
          });
        });
      },
    );
  });
});
