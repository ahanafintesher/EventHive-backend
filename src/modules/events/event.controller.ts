
import type { NextFunction, Request, Response } from "express";
import {
  createEventIntoDB,
  deleteEventFromDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
} from "./event.service";
import sendResponse from "../../utils/response";

// Create Event Controller
const createEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
    } = req.body;

    // Validate Required Fields
    if (
      !title ||
      !description ||
      !category ||
      !date ||
      !location ||
      total_seats === undefined ||
      price === undefined
    ) {
      const error: any = new Error("All fields are required");
      error.statusCode = 400;
      throw error;
    }

    // Validate String Fields
    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      typeof category !== "string" ||
      typeof location !== "string"
    ) {
      const error: any = new Error("Invalid input type");
      error.statusCode = 400;
      throw error;
    }

    // Validate Number Fields
    if (
      !Number.isInteger(Number(total_seats)) ||
      Number(total_seats) <= 0 ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      const error: any = new Error("Invalid seat or price value");
      error.statusCode = 400;
      throw error;
    }

    // Validate Date
    if (isNaN(new Date(date).getTime())) {
      const error: any = new Error("Invalid event date");
      error.statusCode = 400;
      throw error;
    }

    const eventData = {
      ...req.body,
      organizer_id: req.user!.id,
    };

    const result = await createEventIntoDB(eventData);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


// Get All Events Controller
const getAllEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const search = req.query.search as string | undefined;

    const result = await getAllEventsFromDB(search);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


// Get Single Event Controller
const getSingleEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;

    // Validate Event ID
    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
      const error: any = new Error("Invalid event ID");
      error.statusCode = 400;
      throw error;
    }

    const result = await getSingleEventFromDB(Number(id));

    if (!result) {
      const error: any = new Error("Event not found");
      error.statusCode = 404;
      throw error;
    }

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Update Event Controller
const updateEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
    } = req.body;

    // Validate Event ID
    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
      const error: any = new Error("Invalid event ID");
      error.statusCode = 400;
      throw error;
    }

    // Validate Empty Body
    if (!req.body || Object.keys(req.body).length === 0) {
      const error: any = new Error("Request body cannot be empty");
      error.statusCode = 400;
      throw error;
    }

    // Validate Allowed Fields
    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ];

    const fields = Object.keys(req.body);

    const invalidField = fields.some(
      (field) => !allowedFields.includes(field),
    );

    if (invalidField) {
      const error: any = new Error("Invalid field provided");
      error.statusCode = 400;
      throw error;
    }

    // Validate String Fields
    if (
      (title !== undefined && typeof title !== "string") ||
      (description !== undefined && typeof description !== "string") ||
      (category !== undefined && typeof category !== "string") ||
      (location !== undefined && typeof location !== "string")
    ) {
      const error: any = new Error("Invalid input type");
      error.statusCode = 400;
      throw error;
    }

    // Validate Date
    if (date !== undefined && isNaN(new Date(date).getTime())) {
      const error: any = new Error("Invalid event date");
      error.statusCode = 400;
      throw error;
    }

    // Validate Total Seats
    if (
      total_seats !== undefined &&
      (!Number.isInteger(Number(total_seats)) ||
        Number(total_seats) <= 0)
    ) {
      const error: any = new Error("Invalid total seats value");
      error.statusCode = 400;
      throw error;
    }

    // Validate Price
    if (
      price !== undefined &&
      (!Number.isFinite(Number(price)) || Number(price) < 0)
    ) {
      const error: any = new Error("Invalid price value");
      error.statusCode = 400;
      throw error;
    }

    const organizer_id = req.user!.id;

    const result = await updateEventIntoDB(
      Number(id),
      organizer_id,
      req.body,
    );

    if (!result) {
      const error: any = new Error("Event not found");
      error.statusCode = 404;
      throw error;
    }

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Event Controller
const deleteEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;

    // Validate Event ID
    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
      const error: any = new Error("Invalid event ID");
      error.statusCode = 400;
      throw error;
    }

    const organizer_id = req.user!.id;

    const result = await deleteEventFromDB(Number(id), organizer_id);

    if (!result) {
      const error: any = new Error("Event not found");
      error.statusCode = 404;
      throw error;
    }

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
