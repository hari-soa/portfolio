import { PNG_DATA_URL, api, loginAsOwner } from "../support/api";

describe("Projects", () => {
  let token = "";

  before(() => {
    loginAsOwner().then((value) => {
      token = value;
    });
  });

  it("applies defaults to a minimal project", () => {
    api("POST", "/projects", token, { title: "Minimal" }).then((created) => {
      expect(created.status).to.eq(201);
      const project = created.body.data.project;
      expect(project.status).to.eq("IN_PROGRESS");
      expect(project.tags).to.deep.eq([]);
      expect(project.screenshot).to.eq(null);
      api("DELETE", `/projects/${project.id}`, token).then((deleted) => {
        expect(deleted.status).to.eq(204);
      });
    });
  });

  it("rejects invalid statuses, links, images and tags", () => {
    api("POST", "/projects", token, { title: "x", status: "DONE" }).then(
      (status) => {
        expect(status.status).to.eq(400);
      },
    );
    api("POST", "/projects", token, {
      title: "x",
      repoUrl: "javascript:alert(1)",
    }).then((link) => {
      expect(link.status).to.eq(400);
    });
    api("POST", "/projects", token, {
      title: "x",
      screenshot: "data:image/gif;base64,AAAA",
    }).then((image) => {
      expect(image.status).to.eq(400);
    });
    api("POST", "/projects", token, { title: "x", tags: [""] }).then((tag) => {
      expect(tag.status).to.eq(400);
    });
  });

  it("cleans tags, updates the status and clears the screenshot", () => {
    api("POST", "/projects", token, {
      title: " Portfolio ",
      status: "COMPLETED",
      tags: ["React", " React ", "Node"],
      repoUrl: "https://github.com/example/portfolio",
      screenshot: PNG_DATA_URL,
    }).then((created) => {
      expect(created.status).to.eq(201);
      const project = created.body.data.project;
      expect(project.title).to.eq("Portfolio");
      expect(project.tags).to.deep.eq(["React", "Node"]);

      api("PATCH", `/projects/${project.id}`, token, {
        status: "UPCOMING",
        screenshot: null,
      }).then((updated) => {
        expect(updated.body.data.project.status).to.eq("UPCOMING");
        expect(updated.body.data.project.screenshot).to.eq(null);
      });

      api("GET", "/portfolio").then((portfolio) => {
        const titles = portfolio.body.data.portfolio.projects.map(
          (item: { title: string }) => item.title,
        );
        expect(titles).to.include("Portfolio");
      });

      api("DELETE", `/projects/${project.id}`, token).then((deleted) => {
        expect(deleted.status).to.eq(204);
      });
    });
  });
});
