import { Router } from "express";
import { cancelBooking, createBooking, getUserBookings } from "./booking.controller";

const router = Router();

// create booking route

router.post("/", createBooking);

// get user bookings
router.get("/", getUserBookings);

// cancel bookings route

router.patch("/:id/cancel", cancelBooking);

export const bookingRouter = router;
