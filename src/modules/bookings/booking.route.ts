import { Router } from "express";
import { createBooking } from "./booking.controller";

const router = Router();

// create booking route

router.post("/", createBooking);

export const bookingRouter = router;
