import type { Request, Response, NextFunction } from "express";
import {
  cancelBookingFromDB,
  createBookingIntoDB,
  getUserBookingsFromDB,
} from "./booking.service";
import sendResponse from "../../utils/response";

// Create Booking Controller
const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { event_id, tickets_booked } = req.body;

    // Validation
    if (
      event_id === undefined ||
      event_id === null ||
      tickets_booked === undefined ||
      tickets_booked === null
    ) {
      const error: any = new Error("Event ID and tickets booked are required");
      error.statusCode = 400;
      throw error;
    }

    if (!Number.isInteger(event_id) || event_id <= 0) {
      const error: any = new Error("Invalid event ID");
      error.statusCode = 400;
      throw error;
    }

    const bookingData = {
      ...req.body,
      attendee_id: req.user!.id,
    };

    const result = await createBookingIntoDB(bookingData);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get User Bookings Controller
const getUserBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const attendee_id = req.user!.id;

    const result = await getUserBookingsFromDB(Number(attendee_id));

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Cancel Booking Controller
const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = req.params.id;
    const attendee_id = req.user!.id;

    // Validate booking ID
    if (typeof id !== "string" || !/^[1-9]\d*$/.test(id)) {
      const error: any = new Error("Invalid booking ID");
      error.statusCode = 400;
      throw error;
    }

    const result = await cancelBookingFromDB(Number(id), Number(attendee_id));

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export { createBooking, getUserBookings, cancelBooking };
