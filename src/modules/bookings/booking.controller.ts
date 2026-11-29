import type { Request, Response } from "express";
import { cancelBookingFromDB, createBookingIntoDB, getUserBookingsFromDB } from "./booking.service";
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

// Get User Bookings Controller
const getUserBookings = async (req: Request, res: Response) => {
  try {
    const attendee_id = Number(req.query.attendee_id);

    const result = await getUserBookingsFromDB(attendee_id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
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

// Cancel Booking Controller
const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const attendee_id = Number(req.query.attendee_id);

    const result = await cancelBookingFromDB(
      Number(id),
      attendee_id
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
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

export { createBooking, getUserBookings, cancelBooking };
