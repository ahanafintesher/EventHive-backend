
import type { NextFunction, Request, Response } from "express";
import { loginUserFromDB, signupUserIntoDB } from "./auth.service";
import sendResponse from "../../utils/response";

// Signup Controller
const signupUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { name, email, password, role } = req.body;

    // Validation
    if (!name || !email || !password) {
      const error: any = new Error(
        "Name, email and password are required",
      );
      error.statusCode = 400;
      throw error;
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      const error: any = new Error("Invalid input type");
      error.statusCode = 400;
      throw error;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      const error: any = new Error("Invalid email format");
      error.statusCode = 400;
      throw error;
    }

    if (
      role !== undefined &&
      !["attendee", "organizer"].includes(role)
    ) {
      const error: any = new Error("Invalid user role");
      error.statusCode = 400;
      throw error;
    }

    const result = await signupUserIntoDB(req.body);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully!",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Login Controller
const loginUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      const error: any = new Error(
        "Email and password are required",
      );
      error.statusCode = 400;
      throw error;
    }

    if (
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      const error: any = new Error("Invalid input type");
      error.statusCode = 400;
      throw error;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      const error: any = new Error("Invalid email format");
      error.statusCode = 400;
      throw error;
    }

    const result = await loginUserFromDB(req.body);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export { signupUser, loginUser };
