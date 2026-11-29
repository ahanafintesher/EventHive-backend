import { Router } from "express";
import { createEvent, getAllEvents, getSingleEvent, updateEvent } from "./event.controller";

const router = Router();

// create event route

router.post("/", createEvent);

// get all events route

router.get("/", getAllEvents);

// Get Single Event
router.get("/:id", getSingleEvent);

// Update Event
router.patch("/:id", updateEvent);


export const eventRouter = router;
