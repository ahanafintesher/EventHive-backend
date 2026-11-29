// create event controller

import type { Request, Response } from "express";
import { createEventIntoDB } from "./event.service";
import sendResponse from "../../utils/response";

const createEvent = async (req: Request, res: Response) => {
  try {
    const result = await createEventIntoDB(req.body);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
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

export { createEvent };
