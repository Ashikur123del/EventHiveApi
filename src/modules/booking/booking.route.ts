import { Router } from "express";
import auth from "../../middleware/auth";
import validateRequest from "../../middleware/validateRequest";
import { USER_ROLE } from "../../types";
import { idParamSchema } from "../../utils/schemas";
import { bookingController } from "./booking.controller";
import { createBookingSchema } from "./booking.validation";

const router = Router();

// attendee আর organizer দুজনেই ব্যবহার করতে পারবে
const anyUser = auth(USER_ROLE.attendee, USER_ROLE.organizer);

router.post("/", anyUser, validateRequest({ body: createBookingSchema }), bookingController.createBooking);
router.get("/", anyUser, bookingController.getMyBookings);
router.patch("/:id/cancel", anyUser, validateRequest({ params: idParamSchema }), bookingController.cancelBooking);

export const bookingRouter = router;
