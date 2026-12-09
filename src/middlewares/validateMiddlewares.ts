import path from "path";
import { RequestHandler } from "express";
import { OperationHandlerOptions } from "express-openapi-validator/dist/framework/types";
import { OpenAPIV3 } from "express-openapi-validator/dist/framework/types";
import { OpenApiValidatorOpts } from "express-openapi-validator/dist/openapi.validator";
import * as OpenApiValidator from "express-openapi-validator";
import { authenticateWithSpecification } from "./authMiddleware";
import { operationHandlers } from "../utils/operationRegistry";
import { specification } from "../utils/specification";

const CONTROLLERS_DIRECTORY = path.join(__dirname, "../controllers");

const respondNotImplemented: RequestHandler = (_req, res) => {
  res
    .status(501)
    .json({ status: "error", message: "This operation is not implemented yet" });
};

const resolveOperationHandler: OperationHandlerOptions["resolver"] = (
  _controllersPath,
  route,
  apiDoc,
) => {
  const pathKey = route.openApiRoute.substring(route.basePath.length);
  const operation = (
    apiDoc.paths?.[pathKey] as Record<string, OpenAPIV3.OperationObject>
  )[route.method.toLowerCase()];
  const operationId = operation.operationId ?? "";

  return operationHandlers[operationId] ?? respondNotImplemented;
};

export const createSpecificationMiddleware = () =>
  OpenApiValidator.middleware({
    apiSpec: specification as unknown as OpenApiValidatorOpts["apiSpec"],
    validateApiSpec: true,
    validateRequests: {
      removeAdditional: true,
      allowUnknownQueryParameters: false,
      coerceTypes: true,
    },
    validateResponses: false,
    validateSecurity: {
      handlers: { bearerAuth: authenticateWithSpecification },
    },
    operationHandlers: {
      basePath: CONTROLLERS_DIRECTORY,
      resolver: resolveOperationHandler,
    },
  });
