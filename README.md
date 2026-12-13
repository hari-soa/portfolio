# Portfolio – Backend

REST API of a personal portfolio. The portfolio is public and read-only for visitors; a single owner account edits it.
Node.js, TypeScript, Express and PostgreSQL. The frontend lives in
[portfolio-ui](https://github.com/hari-soa/portfolio-ui).

## OpenAPI-first design

`docs/openAPI.yml` is the single source of truth. There is no route file.

| Concern           | How the specification drives it                                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Routing           | every operation has a unique `operationId`, resolved to a controller handler of the same name (`src/utils/operationRegistry.ts`) |
| Authentication    | `bearerAuth` security scheme, verified by `authenticateWithSpecification` (`src/middlewares/authMiddleware.ts`)                  |
| Authorization     | the `x-roles` list of each operation (`OWNER`)                                                                                   |
| Validation        | request schemas, validated by `express-openapi-validator` (`src/middlewares/validateMiddlewares.ts`)                             |
| Frontend contract | `GET /api/v1/spec` serves the document; the frontend finds the path, method and parameters of each operation from its id        |

To add an endpoint: describe it in `docs/openAPI.yml` (with `operationId` and `x-roles`), add a handler named after the
`operationId` in the matching controller, register the controller in `src/utils/operationRegistry.ts`, then run
`npm run check:spec`. An operation without a handler answers `501`.

## Requirements

- Node.js 20 or later
- PostgreSQL 14 or later with the `uuid-ossp` extension

## Getting started

```bash
npm install
cp .env.example .env
psql -h localhost -U <user> -d <database> -f src/db/schema.sql
npm run dev
```

At startup the server creates the owner account from `OWNER_EMAIL` and `OWNER_PASSWORD` when no owner exists yet.
These are temporary credentials: log in, then change the email and the password from the owner area.
The name, role, biography and every other piece of content are entered after the login, never in the code.

| URL            | Content                                                   |
| -------------- | --------------------------------------------------------- |
| `/`            | paths of the API, the documentation and the specification |
| `/api/v1/docs` | Swagger UI                                                |
| `/api/v1/spec` | the OpenAPI document as JSON                              |

## Environment variables

| Variable                                                  | Description                                                                          |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `PORT`                                                    | HTTP port (default `3000`)                                                           |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | PostgreSQL connection                                                                |
| `DB_SSL`                                                  | `true` for an external database that requires SSL                                    |
| `JWT_SECRET`                                              | secret used to sign the tokens                                                       |
| `JWT_EXPIRES_IN`                                          | token lifetime, for example `24h`                                                    |
| `OWNER_EMAIL`, `OWNER_PASSWORD`                           | temporary owner account created at startup when none exists                          |
| `RESEND_API_KEY`                                          | key of the Resend account that forwards contact messages by email                    |
| `RESEND_FROM`                                             | sender address (default `onboarding@resend.dev`, which only delivers to your account) |
| `CONTACT_RECIPIENT_EMAIL`                                 | address receiving the messages (default: the owner email)                            |
| `CONTACT_RATE_LIMIT`                                      | contact messages per hour and client (default `5`)                                   |
| `LOGIN_RATE_LIMIT`                                        | login attempts per 15 minutes and client (default `10`)                              |
| `RENDER_EXTERNAL_URL`                                     | public URL of the server, set automatically by Render; enables the keep-alive ping   |

Never commit the `.env` file.

## Scripts

| Command               | Description                                                       |
| --------------------- | ----------------------------------------------------------------- |
| `npm run dev`         | start with reload (`tsx watch`)                                   |
| `npm run build`       | compile to `dist/`                                                |
| `npm start`           | run the compiled server                                           |
| `npm run check:spec`  | fail when the specification and the controllers are out of sync   |
| `npm run test:e2e`    | run the Cypress tests against a running server                    |
| `npm run cypress:open`| open the Cypress runner                                           |

## Tests

The Cypress specs in `cypress/e2e` call the API with `cy.request`, one spec per area. They need a running server and a
database created from `src/db/schema.sql`, and they read the owner credentials from `OWNER_EMAIL` and `OWNER_PASSWORD`.

```bash
npm run dev
npm run test:e2e
```

Raise `LOGIN_RATE_LIMIT` and `CONTACT_RATE_LIMIT` for the run, as the CI does. Each spec removes the data it creates.

## Continuous integration

| Workflow     | Content                                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------------- |
| `ci.yml`     | build, `check:spec`, then the Cypress tests against a PostgreSQL 16 service                              |
| `codeql.yml` | CodeQL analysis on push, pull request and weekly                                                         |
| `claude.yml` | Claude Code on `@claude` mentions; needs the `ANTHROPIC_FEDERATION_RULE_ID`, `ANTHROPIC_ORGANIZATION_ID` and `ANTHROPIC_SERVICE_ACCOUNT_ID` repository variables |

## Project structure

```
docs/openAPI.yml          API specification
cypress/                  end-to-end tests and helpers
scripts/                  checkOpenApiSpec.js
src/
  config/                 database pool
  controllers/            one handler per operationId
  db/                     schema.sql
  dtos/                   TypeScript request types
  middlewares/            authentication, spec validation, rate limiter, error handler
  models/                 TypeScript entities
  repositories/           SQL queries
  seeders/                owner account seeding
  services/               business rules, email
  utils/                  specification loader, operation registry, jwt, data urls, helpers
  index.ts                application entry point
```

Flow of a request: specification middleware (route, token, role, validation) → controller → service → repository.

## Business rules

- There is one owner. Visitors read `getPortfolio` and send contact messages; every other operation needs the owner token.
- Changing the email or the password requires the current password and returns a new token.
- The seed never overwrites an existing owner, so a redeployment keeps the password the owner chose.
- Collections (education, pathways, skill categories, skills, certifications, projects) are ordered by `position`, then by
  creation date. A new entry without a position goes to the end.
- Files (portrait, project screenshot, certificate PDF) are exchanged as base64 data URLs and stored in PostgreSQL.
  Images are jpeg, png or webp up to 3 MB, PDFs up to 5 MB, measured once decoded. `null` removes a file.
- Links must be empty or start with `http://` or `https://`.
- A contact message is saved first, then forwarded by email; if the email provider fails the visitor still gets a
  confirmation and the message stays readable by the owner.

## Deployment (Render)

- Build command: `npm install && npm run build`
- Start command: `npm start`
- Set the environment variables above. With an external database host, set `DB_SSL=true`.
- Run `src/db/schema.sql` on the empty database before the first start.
- `RENDER_EXTERNAL_URL` is set by Render; the server then pings itself every 14 minutes so the free instance does not sleep.

## License

MIT
