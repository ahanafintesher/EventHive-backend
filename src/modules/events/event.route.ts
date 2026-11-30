import { Router } from "express";
import { createEvent, deleteEvent, getAllEvents, getSingleEvent, updateEvent } from "./event.controller";
import auth from "../../middlewares/auth.middleware";
import { USER_ROLE } from "../../types";
const router = Router();

// create event route

router.post("/", auth(USER_ROLE.organizer),createEvent);

// get all events route

router.get("/", getAllEvents);

// Get Single Event
router.get("/:id", getSingleEvent);

// Update Event
router.patch("/:id", auth(USER_ROLE.organizer),updateEvent);

// delete event route

router.delete("/:id", auth(USER_ROLE.organizer),deleteEvent);


export const eventRouter = router;
