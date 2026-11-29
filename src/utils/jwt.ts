import jwt from "jsonwebtoken";
import config from "../config";
import type { UserRole } from "../types";

const generateToken = (payload: {
  id: number;
  role: UserRole;
}) => {
  return jwt.sign(payload, config.jwt_secret, {
    expiresIn: "1d",
  });
};

export default generateToken;