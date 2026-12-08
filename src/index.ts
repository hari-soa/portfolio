import express from "express";
import cors from "cors";
import helmet from "helmet";
import { globalErrorHandler } from "./middlewares/errorHandler";
import { AppError } from "./utils/AppError";
import { connectDB } from "./config/db";
import { startKeepAlive } from "./utils/keepAlive";

const DEFAULT_PORT = 3000;
const JSON_BODY_LIMIT = "15mb";

const app = express();
const PORT = Number(process.env.PORT) || DEFAULT_PORT;

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors());
app.use(express.json({ limit: JSON_BODY_LIMIT }));

app.get("/", (_req, res) => {
  res.status(200).json({ status: "success", data: { api: "portfolio" } });
});

app.all(/(.*)/, (req, _res, next) => {
  next(new AppError(`Cannot find ${req.originalUrl} on this server!`, 404));
});

app.use(globalErrorHandler);

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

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
