import { Router } from "express";
import { createBooking, getUserBookings } from "./booking.controller";

const router = Router();

// create booking route

router.post("/", createBooking);

// get user bookings
router.get("/", getUserBookings);

export const bookingRouter = router;
