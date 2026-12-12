import { RequestHandler } from "express";
import { AppError } from "../utils/AppError";

const TOO_MANY_REQUESTS = 429;

export const createRateLimiter = (
  maxRequests: number,
  windowMs: number,
  message: string,
): RequestHandler => {
  const requestsByClient = new Map<string, number[]>();

  return (req, _res, next) => {
    const now = Date.now();
    const clientKey = req.ip ?? "unknown";
    const recentRequests = (requestsByClient.get(clientKey) ?? []).filter(
      (timestamp) => now - timestamp < windowMs,
    );

    if (recentRequests.length >= maxRequests) {
      next(new AppError(message, TOO_MANY_REQUESTS));
      return;
    }

    requestsByClient.set(clientKey, [...recentRequests, now]);
    next();
  };
};
