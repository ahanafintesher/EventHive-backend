// create event controller

import type { Request, Response } from "express";
import {
  createEventIntoDB,
  deleteEventFromDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
} from "./event.service";
import sendResponse from "../../utils/response";

const createEvent = async (req: Request, res: Response) => {
  try {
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
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message || "Something went wrong",
      error: error,
    });
  }
};

// get all events controller

// Get All Events Controller
const getAllEvents = async (req: Request, res: Response) => {
  try {
    const result = await getAllEventsFromDB();

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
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

// get single event

// Get Single Event Controller
const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await getSingleEventFromDB(Number(id));

    if (!result) {
      sendResponse(res, {
        statusCode: 404,
        success: false,
        message: "Event not found",
      });
      return;
    }

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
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

// Update Event Controller
const updateEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const organizer_id = req.user!.id;

    const result = await updateEventIntoDB(Number(id), organizer_id, req.body);
    if (!result) {
      sendResponse(res, {
        statusCode: 404,
        success: false,
        message: "Event not found",
      });
      return;
    }

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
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

// Delete Event Controller
const deleteEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const organizer_id = req.user!.id;

    const result = await deleteEventFromDB(Number(id), organizer_id);

    if (!result) {
      sendResponse(res, {
        statusCode: 404,
        success: false,
        message: "Event not found",
      });
      return;
    }

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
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
export { createEvent, getAllEvents, getSingleEvent, updateEvent, deleteEvent };
