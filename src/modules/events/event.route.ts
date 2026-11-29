import { Router } from "express";
import { createEvent, getAllEvents } from "./event.controller";

const router = Router();

// create event route

router.post("/", createEvent);

// get all events route

router.get("/", getAllEvents);

export const eventRouter = router;
