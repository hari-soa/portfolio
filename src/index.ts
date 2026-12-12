import express from "express";
import swaggerUi from "swagger-ui-express";
import cors from "cors";
import helmet from "helmet";
import { globalErrorHandler } from "./middlewares/errorHandler";
import { createRateLimiter } from "./middlewares/rateLimiter";
import { createSpecificationMiddleware } from "./middlewares/validateMiddlewares";
import { AppError } from "./utils/AppError";
import { connectDB } from "./config/db";
import { seedOwner } from "./seeders/ownerSeeder";
import { startKeepAlive } from "./utils/keepAlive";
import {
  API_PREFIX,
  DOCS_PATH,
  SPEC_PATH,
  specification,
} from "./utils/specification";

const DEFAULT_PORT = 3000;
const JSON_BODY_LIMIT = "15mb";
const ONE_HOUR_MS = 60 * 60 * 1000;
const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const DEFAULT_CONTACT_LIMIT = 5;
const DEFAULT_LOGIN_LIMIT = 10;

const app = express();
const PORT = Number(process.env.PORT) || DEFAULT_PORT;

app.use(
  DOCS_PATH,
  swaggerUi.serve,
  swaggerUi.setup(specification as swaggerUi.JsonObject, {
    customSiteTitle: "Portfolio API",
  }),
);

app.set("trust proxy", 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors());
app.use(express.json({ limit: JSON_BODY_LIMIT }));

app.get("/", (_req, res) => {
  res.status(200).json({ status: "success", data: { api: API_PREFIX, documentation: DOCS_PATH, specification: SPEC_PATH } });
});

app.post(
  `${API_PREFIX}/contact`,
  createRateLimiter(
    Number(process.env.CONTACT_RATE_LIMIT) || DEFAULT_CONTACT_LIMIT,
    ONE_HOUR_MS,
    "Too many messages, please try again later",
  ),
);

app.post(
  `${API_PREFIX}/auth/login`,
  createRateLimiter(
    Number(process.env.LOGIN_RATE_LIMIT) || DEFAULT_LOGIN_LIMIT,
    FIFTEEN_MINUTES_MS,
    "Too many login attempts, please try again later",
  ),
);

app.use(createSpecificationMiddleware());

app.all(/(.*)/, (req, _res, next) => {
  next(new AppError(`Cannot find ${req.originalUrl} on this server!`, 404));
});

app.use(globalErrorHandler);

const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    await seedOwner();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      startKeepAlive();
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

export default app;
