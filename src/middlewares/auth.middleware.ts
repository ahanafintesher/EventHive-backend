import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import pool from "../config/db";
import config from "../config/env";
import type { UserRole } from "../types";
import sendResponse from "../utils/response";

const auth = (...roles: UserRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // 1. Check if the token exists
      const token = req.headers.authorization;

      if (!token || !token.startsWith("Bearer ")) {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: "Unauthorized access!!",
        });
      }

      // 2. Verify Token
      const accessToken = token.split(" ")[1];

      if (!accessToken) {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: "Unauthorized access!!",
        });
      }

      const decode = jwt.verify(accessToken, config.jwt_secret) as JwtPayload;

      // 3. Check if the user exists
      const result = await pool.query("SELECT * FROM users WHERE id = $1", [
        decode.id,
      ]);

      const user = result.rows[0];

      if (!user) {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: "Unauthorized access!!",
        });
      }

      // 4. Check user role
      if (roles.length && !roles.includes(user.role)) {
        return sendResponse(res, {
          statusCode: 403,
          success: false,
          message: "You are not authorized!!",
        });
      }

      // Attach user information to request
      req.user = decode;

      next();
    } catch (error) {
      // Handle Invalid or Expired Token
      if (
        error instanceof jwt.JsonWebTokenError ||
        error instanceof jwt.TokenExpiredError ||
        error instanceof jwt.NotBeforeError
      ) {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: "Invalid or expired token",
        });
      }

      next(error);
    }
  };
};

export default auth;
