
import { withTransaction } from "../../config/db";
import type { AuthUser } from "../../types";
import { AppError } from "../../utils/AppError";

import { bookingRepository } from "./booking.repository";
import type { CreateBookingInput } from "./booking.validation";

const hasPassed = (date: Date) => new Date(date).getTime() <= Date.now();

const createBookingIntoDB = async (payload: CreateBookingInput, user: AuthUser) => {
  return withTransaction(async (client) => {
    // event row lock: একসাথে দুজন শেষ seat বুক করতে পারবে না
    // const event = await eventRepository.findByIdForUpdate(payload.event_id, client);

    // 1. event নেই -> 404
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    // 2. organizer নিজের event বুক করতে পারবে না -> 403
    // if (event.organizer_id === user.id) {
    //   throw new AppError(403, "Organizers cannot book tickets for their own events");
    // }
    // 3. event এর তারিখ পার হয়ে গেছে -> 400
    // if (hasPassed(event.date)) {
    //   throw new AppError(400, "This event has already passed");
    // }
    // 4. seat কম -> 400
    // if (event.available_seats < payload.tickets_booked) {
    //   throw new AppError(400, "Insufficient available seats for this event");
    // }

    // 5. seat কমাও + booking তৈরি করো
    // await eventRepository.adjustSeats(event.id, -payload.tickets_booked, client);
    // return bookingRepository.create(
    //   { event_id: event.id, attendee_id: user.id, tickets_booked: payload.tickets_booked },
    //   client,
    // );
  });
};

const getMyBookingsFromDB = async (user: AuthUser) => {
  const rows = await bookingRepository.findByAttendee(user.id);

  return rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBookingIntoDB = async (id: number, user: AuthUser) => {
  return withTransaction(async (client) => {
    const booking = await bookingRepository.findByIdForUpdate(id, client);

    // 1. booking নেই -> 404
    if (!booking) {
      throw new AppError(404, "Booking not found");
    }
    // 2. অন্যের booking -> 403
    if (booking.attendee_id !== user.id) {
      throw new AppError(403, "You can only cancel your own bookings");
    }
    // 3. আগেই cancelled -> 409
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    // const event = await eventRepository.findByIdForUpdate(booking.event_id, client);
    // if (!event) {
    //   throw new AppError(404, "Event not found");
    // }
    // 4. event শুরু হয়ে গেছে -> 400
    // if (hasPassed(event.date)) {
    //   throw new AppError(400, "Cannot cancel a booking after the event has started");
    // }

    // 5. status = cancelled + seat ফেরত
    const cancelled = await bookingRepository.markCancelled(id, client);
    // await eventRepository.adjustSeats(event.id, booking.tickets_booked, client);
    return cancelled;
  });
};

export const bookingService = {
  createBookingIntoDB,
  getMyBookingsFromDB,
  cancelBookingIntoDB,
};
