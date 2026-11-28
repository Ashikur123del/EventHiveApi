import { Pool, type PoolClient } from "pg";
import config from "./env";


export const pool = new Pool({
  connectionString: config.connect_string,
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err.message);
});

// pool অথবা transaction client, দুটোকেই repository-তে পাঠানো যায়
export type Queryable = Pick<PoolClient, "query">;

// BEGIN -> কাজ -> COMMIT, ভুল হলে ROLLBACK
export const withTransaction = async <T>(
  work: (client: PoolClient) => Promise<T>,
): Promise<T> => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
};

export const initDB = async () => {
  try {
    // 1) users
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id          SERIAL PRIMARY KEY,
        name        VARCHAR(255) NOT NULL,
        email       VARCHAR(255) NOT NULL UNIQUE,
        password    VARCHAR(255) NOT NULL,
        role        VARCHAR(20) NOT NULL DEFAULT 'attendee'
                    CHECK (role IN ('attendee', 'organizer')),
        created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // 2) events
    await pool.query(`
      CREATE TABLE IF NOT EXISTS events (
        id              SERIAL PRIMARY KEY,
        title           VARCHAR(255) NOT NULL,
        description     TEXT NOT NULL,
        category        VARCHAR(100) NOT NULL,
        date            TIMESTAMPTZ NOT NULL,
        location        VARCHAR(255) NOT NULL,
        total_seats     INTEGER NOT NULL CHECK (total_seats > 0),
        available_seats INTEGER NOT NULL CHECK (available_seats >= 0),
        price           NUMERIC(10,2) NOT NULL CHECK (price >= 0),
        organizer_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
        created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT available_seats_within_total CHECK (available_seats <= total_seats)
      );
    `);

    // 3) bookings
    await pool.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id             SERIAL PRIMARY KEY,
        event_id       INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        attendee_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
        tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0),
        total_price    NUMERIC(12,2) NOT NULL CHECK (total_price >= 0),
        status         VARCHAR(20) NOT NULL DEFAULT 'confirmed'
                       CHECK (status IN ('confirmed', 'cancelled')),
        created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`CREATE INDEX IF NOT EXISTS idx_events_organizer ON events(organizer_id);`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_events_created_at ON events(created_at DESC);`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_bookings_attendee ON bookings(attendee_id);`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_bookings_event_status ON bookings(event_id, status);`);

    console.log("Database tables are ready");
  } catch (error) {
    console.error("Database initialization failed:", (error as Error).message);
    process.exit(1);
  }
};
