// Signup controller

import type { Request, Response } from "express";
import { loginUserFromDB, signupUserIntoDB } from "./auth.service";
import sendResponse from "../../utils/response";

const signupUser = async (req: Request, res: Response) => {
  try {
    const result = await signupUserIntoDB(req.body);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User registrated successfully!",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message || "Something went wrong",
      error: error,
    });
  }
};

// Login conrtroller

const loginUser = async (req: Request, res: Response) => {
  try {
    const result = await loginUserFromDB(req.body);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "User logged in successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message || "Something went wrong",
    });
  }
};

export{signupUser, loginUser}