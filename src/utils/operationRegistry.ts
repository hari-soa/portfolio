import { RequestHandler } from "express";
import { specController } from "../controllers/specController";
import { authController } from "../controllers/authController";

export const operationHandlers: Record<string, RequestHandler> = {
  ...specController,
  ...authController,
};
