
import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import pool from "../config/db";
import config from "../config";
import type { UserRole } from "../types";
import sendResponse from "../utils/response";

const auth = (...roles: UserRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // 1. Check if the token exists
      const token = req.headers.authorization;

      if (!token) {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: "Unauthorized access!!",
        });
      }

      // 2. Verify Token
      const accessToken = token.replace("Bearer ", "");

      const decode = jwt.verify(
        accessToken,
        config.jwt_secret,
      ) as JwtPayload;

      // 3. Check if the user exists
      const result = await pool.query(
        "SELECT * FROM users WHERE id = $1",
        [decode.id],
      );

      const user = result.rows[0];

      if (!user) {
        return sendResponse(res, {
          statusCode: 404,
          success: false,
          message: "User not found!!",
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
      next(error);
    }
  };
};

export default auth;
