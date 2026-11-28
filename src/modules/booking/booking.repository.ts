import { pool, type Queryable } from "../../config/db";
import type { BookingRow, BookingWithEventRow } from "./booking.interfase";



const COLS = `id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at`;

// total_price = event.price * tickets_booked (SQL numeric হিসাব, দশমিকের ভুল হয় না)
const create = async (
  data: { event_id: number; attendee_id: number; tickets_booked: number },
  db: Queryable = pool,
): Promise<BookingRow> => {
  const result = await db.query<BookingRow>(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
     SELECT id, $2::int, $3::int, price * $3::int, 'confirmed' FROM events WHERE id = $1
     RETURNING ${COLS}`,
    [data.event_id, data.attendee_id, data.tickets_booked],
  );
  return result.rows[0]!;
};

const findByIdForUpdate = async (id: number, db: Queryable): Promise<BookingRow | null> => {
  const result = await db.query<BookingRow>(
    `SELECT ${COLS} FROM bookings WHERE id = $1 FOR UPDATE`,
    [id],
  );
  return result.rows[0] ?? null;
};

const findByAttendee = async (
  attendeeId: number,
  db: Queryable = pool,
): Promise<BookingWithEventRow[]> => {
  const result = await db.query<BookingWithEventRow>(
    `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
            e.id AS event_id, e.title AS event_title, e.date AS event_date, e.location AS event_location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId],
  );
  return result.rows;
};

const markCancelled = async (id: number, db: Queryable = pool): Promise<BookingRow> => {
  const result = await db.query<BookingRow>(
    `UPDATE bookings SET status = 'cancelled', updated_at = NOW()
     WHERE id = $1 RETURNING ${COLS}`,
    [id],
  );
  return result.rows[0]!;
};

// একটা event-এর confirmed টিকিট মোট কতগুলো বিক্রি হয়েছে
const sumConfirmedTickets = async (eventId: number, db: Queryable = pool): Promise<number> => {
  const result = await db.query<{ sold: number }>(
    `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
     FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId],
  );
  return result.rows[0]!.sold;
};

const countConfirmed = async (eventId: number, db: Queryable = pool): Promise<number> => {
  const result = await db.query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId],
  );
  return result.rows[0]!.count;
};

export const bookingRepository = {
  create, findByIdForUpdate, findByAttendee, markCancelled, sumConfirmedTickets, countConfirmed,
};
