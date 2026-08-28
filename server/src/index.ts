import "dotenv/config";
import http from "node:http";
import path from "node:path";
import express from "express";
import cors from "cors";
import { Server as SocketIOServer } from "socket.io";
import { eventsRouter } from "./routes/events.js";
import { bookingsRouter } from "./routes/bookings.js";
import { adminAuthRouter } from "./routes/admin/auth.js";
import { adminEventsRouter } from "./routes/admin/events.js";
import { adminBookingsRouter } from "./routes/admin/bookings.js";
import { adminTicketsRouter } from "./routes/admin/tickets.js";
import { adminHallLayoutsRouter } from "./routes/admin/hallLayouts.js";
import { uploadRouter } from "./routes/admin/upload.js";
import { pool } from "./db/pool.js";
import { getTakenSeatIds } from "./db/seats.js";
import {
  getHeldSeatIds,
  tryHoldSeat,
  releaseSeat,
  releaseAllForSocket,
} from "./realtime/seatHolds.js";

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN ?? "*" }));
app.use(express.json());
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/health", async (_req, res) => {
  try {
    await pool.query("select 1");
    res.json({ ok: true });
  } catch {
    res.status(503).json({ ok: false });
  }
});

app.use("/api/events", eventsRouter);
app.use("/api/events/:slug/bookings", bookingsRouter);
app.use("/api/admin", adminAuthRouter);
app.use("/api/admin/events", adminEventsRouter);
app.use("/api/admin/hall-layouts", adminHallLayoutsRouter);
app.use("/api/admin/bookings", adminBookingsRouter);
app.use("/api/admin/tickets", adminTicketsRouter);
app.use("/api/admin/upload", uploadRouter);

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- Express identifies error middleware by arity (4 params)
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  const message = err instanceof Error ? err.message : "Internal server error";
  res.status(500).json({ error: message });
});

const httpServer = http.createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: { origin: process.env.CORS_ORIGIN ?? "*" },
});
app.set("io", io);

io.on("connection", (socket) => {
  socket.on("join-admin-bookings", () => {
    socket.join("admin-bookings");
  });

  socket.on("join-event", async (eventId: string) => {
    if (typeof eventId !== "string") return;
    socket.join(`event:${eventId}`);

    const [taken, held] = await Promise.all([
      getTakenSeatIds(eventId),
      Promise.resolve(getHeldSeatIds(eventId)),
    ]);
    socket.emit("seats-state", { taken, held });
  });

  socket.on("select-seat", ({ eventId, seatId }: { eventId?: string; seatId?: string }) => {
    if (!eventId || !seatId) return;
    const ok = tryHoldSeat(eventId, seatId, socket.id);
    if (ok) {
      io.to(`event:${eventId}`).emit("seat-held", { seatId });
    } else {
      socket.emit("seat-unavailable", { seatId });
    }
  });

  socket.on("deselect-seat", ({ eventId, seatId }: { eventId?: string; seatId?: string }) => {
    if (!eventId || !seatId) return;
    const released = releaseSeat(eventId, seatId, socket.id);
    if (released) {
      io.to(`event:${eventId}`).emit("seat-released", { seatId });
    }
  });

  socket.on("disconnect", () => {
    const freed = releaseAllForSocket(socket.id);
    for (const [eventId, seatId] of freed) {
      io.to(`event:${eventId}`).emit("seat-released", { seatId });
    }
  });
});

const port = Number(process.env.PORT ?? 4000);
httpServer.listen(port, () => {
  console.log(`EventLab server listening on http://localhost:${port}`);
});
