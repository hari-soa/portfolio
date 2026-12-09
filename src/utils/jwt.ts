import jwt, { SignOptions } from "jsonwebtoken";

const DEFAULT_EXPIRATION = "24h";

const getSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not defined");
  }
  return secret;
};

export interface TokenPayload {
  ownerId: string;
  role: string;
  email: string;
}

export const generateToken = (payload: TokenPayload): string =>
  jwt.sign(payload, getSecret(), {
    expiresIn: (process.env.JWT_EXPIRES_IN ||
      DEFAULT_EXPIRATION) as SignOptions["expiresIn"],
  });

export const verifyToken = (token: string): TokenPayload =>
  jwt.verify(token, getSecret()) as TokenPayload;
