# Real-Time Order Updates — SSE + PostgreSQL LISTEN/NOTIFY

A full-stack application that pushes live order changes (insert, update, delete) to connected browser clients — no polling, no page refresh. Built as part of an assignment exploring real-time data sync patterns.

---

## The Problem

The requirement was simple on paper: whenever something changes in the `orders` table, tell the client immediately. The catch — no polling allowed. That ruled out the easy `setInterval(() => fetch('/orders'), 3000)` shortcut that most people would reach for first.

---

## Why SSE over WebSockets?

I evaluated three main approaches before picking one:

**WebSockets** — bidirectional, powerful, but stateful. Managing WebSocket connections across multiple server instances requires a shared pub/sub layer (like Redis). For an orders dashboard where the server is the only one pushing data, that added complexity isn't justified.

**Long Polling** — ruled out by the assignment constraints. Also just bad.

**Server-Sent Events (SSE)** — one-directional (server → client), runs over plain HTTP, natively supported in every modern browser via the `EventSource` API, and auto-reconnects on its own. For a read-only real-time feed like order updates, this is the right tool. Simpler than WebSockets, more scalable than polling.

The tradeoff is that SSE is one-way only — the client can't send data back through the same connection. For this use case, that's fine. CRUD operations go through regular REST endpoints; SSE handles the push notifications.

---

## How It Works

```
Supabase (orders table)
    │
    │  INSERT / UPDATE / DELETE happens
    ▼
pg_notify('orders_channel', JSON payload)   ← PostgreSQL trigger fires
    │
    ▼
Node.js listener (pg client)
    │  LISTEN orders_channel
    │  receives notification event
    ▼
EventEmitter (shared singleton)
    │  emitter.emit('order-update', payload)
    ▼
SSE Route (/stream)
    │  emitter.on('order-update', ...) → res.write(...)
    ▼
Browser (EventSource)
    │  source.onmessage → parse JSON
    ▼
React state update → table re-renders
```

The `EventEmitter` acts as glue between two parts of the backend that don't know about each other — the DB listener and the HTTP route that holds open client connections. Both import the same singleton instance, so an `emit` in one file is heard by the `on` in the other.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL via Supabase |
| ORM | Prisma 5 |
| Real-time | SSE + PostgreSQL LISTEN/NOTIFY + Node.js EventEmitter |

---

## Project Structure

```
realtime-orders/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── emitter.ts          # shared EventEmitter singleton
│   │   ├── index.ts            # Express app entry point
│   │   ├── db/
│   │   │   └── listener.ts     # pg LISTEN → EventEmitter
│   │   ├── lib/
│   │   │   └── prisma.ts       # Prisma client
│   │   └── routes/
│   │       ├── orders.ts       # CRUD endpoints
│   │       └── stream.ts       # SSE endpoint
│   └── .env
└── frontend/
    ├── app/
    │   └── page.tsx
    ├── components/
    │   ├── OrdersTable.tsx
    │   ├── AddOrderForm.tsx
    │   └── StatusBadge.tsx
    ├── hooks/
    │   └── useOrders.ts        # SSE connection + state management
    ├── types/
    │   └── order.ts
    └── .env.local
```

---

## Setup & Running

### Prerequisites

- Node.js 18+
- A Supabase project (free tier works)
- npm

---

### 1. Clone and install

```bash
git clone https://github.com/GauravsSharma/atypical-technologies-order-assignment.git
cd atypical-technologies-order-assignment
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file:

```env
DATABASE_URL="postgresql://postgres:[your-password]@db.[your-project-ref].supabase.co:5432/postgres"
```

> **Important:** Use the **direct connection URL** from Supabase (not the pooler URL). Go to Supabase Dashboard → Settings → Database → Connection String, and make sure "Display connection pooler" is toggled **off**.

### 3. Run Prisma migrations

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Set up the database trigger

In your Supabase project, open the SQL editor and run:

```sql
CREATE OR REPLACE FUNCTION notify_orders_change()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM pg_notify(
    'orders_channel',
    json_build_object(
      'type',   TG_OP,
      'record', row_to_json(NEW)
    )::text
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER orders_trigger
AFTER INSERT OR UPDATE OR DELETE ON orders
FOR EACH ROW EXECUTE FUNCTION notify_orders_change();
```

This is the heart of the real-time system. Without this trigger, the backend never knows when rows change.

### 5. Frontend setup

```bash
cd ../frontend
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 6. Run everything

```bash
# Terminal 1 — backend
cd backend
npm run dev

# Terminal 2 — frontend
cd frontend
npm run dev
```

Open `http://localhost:3000`. Open the same URL in a second browser tab. Add or update an order in one tab — both tabs update instantly.

---

## Testing the API (Postman / curl)

**Add an order:**

```bash
curl -X POST http://localhost:3001/orders \
  -H "Content-Type: application/json" \
  -d '{"customer_name": "Rahul Sharma", "product_name": "iPhone 15"}'
```

**Update status:**

```bash
curl -X PATCH http://localhost:3001/orders/1 \
  -H "Content-Type: application/json" \
  -d '{"status": "shipped"}'
```

**Delete:**

```bash
curl -X DELETE http://localhost:3001/orders/1
```

Any of these will immediately reflect in all connected browser clients via SSE.

---

## A Note on Privacy / Targeted Events

The current implementation broadcasts all order changes to all connected clients — fine for an admin dashboard, but not suitable if users should only see their own orders.

The fix is straightforward: add a `user_id` column to the orders table, maintain a `Map<userId, Response>` in the SSE route, and write directly to the specific client's response object instead of using a broadcast emit. No pub/sub needed.

---

## Why Not Kafka / Redis Pub-Sub?

Both are excellent at scale. Kafka in particular is the right choice when you have millions of events, multiple consumers, or need event replay. But for this project, introducing a separate broker would add infrastructure without adding value — it would be complexity for complexity's sake.

The PostgreSQL `LISTEN/NOTIFY` mechanism is underrated. It's built into the DB, requires zero extra infrastructure, has sub-millisecond latency for most workloads, and is completely sufficient for any reasonably sized application. If this system needed to scale to a point where a single Node.js process couldn't handle all SSE connections, the next step would be adding Redis Pub/Sub to coordinate across multiple backend instances — not jumping straight to Kafka.

---

## License

MIT