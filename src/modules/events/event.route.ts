import { Router } from "express";
import { createEvent, deleteEvent, getAllEvents, getSingleEvent, updateEvent } from "./event.controller";
import auth from "../../middlewares/auth.middleware";

const router = Router();

// create event route

router.post("/", auth("organizer"),createEvent);

// get all events route

router.get("/", getAllEvents);

// Get Single Event
router.get("/:id", getSingleEvent);

// Update Event
router.patch("/:id", auth("organizer"),updateEvent);

// delete event route

router.delete("/:id", auth("organizer"),deleteEvent);


export const eventRouter = router;
