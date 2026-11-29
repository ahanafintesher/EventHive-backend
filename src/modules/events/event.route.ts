import { Router } from "express";
import { createEvent, getAllEvents, getSingleEvent } from "./event.controller";

const router = Router();

// create event route

router.post("/", createEvent);

// get all events route

router.get("/", getAllEvents);

// Get Single Event
router.get("/:id", getSingleEvent);

export const eventRouter = router;
