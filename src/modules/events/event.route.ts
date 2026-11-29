import { Router } from "express";
import { createEvent } from "./event.controller";

const router = Router();

// create event route

router.post("/", createEvent);

export const eventRouter = router;
