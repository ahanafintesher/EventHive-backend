import type { Request, Response } from "express";
import { createBookingIntoDB } from "./booking.service";
import sendResponse from "../../utils/response";

// Create Booking Controller
const createBooking = async (req: Request, res: Response) => {
  try {
    const result = await createBookingIntoDB(req.body);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message || "Something went wrong",
      error,
    });
  }
};

export { createBooking };
