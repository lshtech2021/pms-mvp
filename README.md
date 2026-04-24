# PMS MVP – Austrian Resort Hotel Smart Management System

> **Backend Modular Monolith** – NestJS · TypeScript · PostgreSQL · Redis  
> Cloud-first, edge-aware, Austrian-compliance-ready.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Folder Structure](#folder-structure)
3. [Prerequisites](#prerequisites)
4. [Environment Setup](#environment-setup)
5. [Running Migrations](#running-migrations)
6. [Running the Seed Script](#running-the-seed-script)
7. [Starting the Application](#starting-the-application)
8. [API Documentation](#api-documentation)
9. [Extension Points](#extension-points)
10. [Domain Modules](#domain-modules)
11. [Compliance Notes](#compliance-notes)

---

## Architecture Overview

The backend follows a **Modular Monolith** pattern based on Domain-Driven Design:

```
Cloud Core (AWS Frankfurt)
  ├── NestJS Modular Monolith (src/)
  │   ├── 5 Domain Modules (DDD bounded contexts)
  │   ├── Shared Infrastructure (auth, rbac, outbox, audit, crypto, idempotency)
  │   ├── HTTP Interface (REST controllers + Swagger)
  │   └── WebSocket Interface (kiosk command gateway)
  └── PostgreSQL + Redis

Edge Terminal (Kiosk IPC)
  ├── HAL Agent (Node.js / Python)
  │   ├── Hardware drivers (passport scanner, RFID writer, receipt printer)
  │   └── Persistent WebSocket ↔ Cloud WS Gateway
  └── SQLite (offline cache)
```

**Key patterns:**
- **Transactional Outbox** – domain events are persisted in the same DB transaction as the aggregate change, then relayed by `OutboxRelayWorker`.
- **RBAC** – role-based access control with fine-grained permission strings (`reservation.checkin`, etc.).
- **Kiosk command envelope** – every cloud→kiosk command carries `commandId`, `issuedAt`, `expiresAt`, `nonce`, `signature`, `retryCount` to prevent replay and duplicate hardware actions.

---

## Folder Structure

```
pms-mvp/
├── src/
│   ├── main.ts                          # Bootstrap
│   ├── app.module.ts                    # Root module
│   │
│   ├── shared/                          # Cross-cutting infrastructure
│   │   ├── db/
│   │   │   ├── database.module.ts       # TypeORM async config
│   │   │   ├── data-source.ts           # CLI DataSource for migrations
│   │   │   └── migrations/
│   │   │       ├── 1700000001-create-outbox-events.ts
│   │   │       └── 1700000002-create-rbac-tables.ts
│   │   ├── auth/
│   │   │   ├── auth.module.ts
│   │   │   ├── strategies/jwt.strategy.ts
│   │   │   ├── guards/jwt-auth.guard.ts
│   │   │   └── decorators/current-user.decorator.ts
│   │   ├── rbac/
│   │   │   ├── rbac.module.ts
│   │   │   ├── rbac.service.ts
│   │   │   ├── entities/{role,permission}.entity.ts
│   │   │   ├── guards/rbac.guard.ts
│   │   │   ├── decorators/require-permissions.decorator.ts
│   │   │   └── seed/rbac.seed.ts        # Idempotent seed runner
│   │   ├── outbox/
│   │   │   ├── outbox.module.ts
│   │   │   ├── outbox.service.ts
│   │   │   └── outbox-event.entity.ts
│   │   ├── audit/                       # Immutable audit logging
│   │   ├── crypto/                      # AES-256-GCM PII encryption
│   │   └── idempotency/                 # Request deduplication
│   │
│   ├── domains/                         # DDD bounded contexts
│   │   ├── property-ops/                # Room types, housekeeping, inventory
│   │   ├── reservation-reception/       # Booking engine, check-in/out
│   │   │   ├── reservation.interfaces.ts
│   │   │   ├── reservation-query.service.ts
│   │   │   └── reservation-command.service.ts
│   │   ├── channel-guest/               # OTA, travel agency, membership
│   │   ├── finance-tax/                 # Ledger, payments, RKSV, night audit
│   │   └── system-security/             # Users, GDPR, Meldezettel
│   │
│   ├── interfaces/
│   │   ├── http/
│   │   │   ├── http-interface.module.ts
│   │   │   └── health/
│   │   │       ├── health.controller.ts  # GET /api/v1/health
│   │   │       └── health.dto.ts
│   │   └── ws/
│   │       ├── ws-interface.module.ts
│   │       ├── kiosk-command.envelope.ts # WS contract types
│   │       └── kiosk-command.gateway.ts  # Socket.IO gateway (/kiosk)
│   │
│   └── workers/
│       ├── outbox-relay.worker.ts        # Polls & publishes outbox events
│       └── reconciliation.worker.ts      # Offline transaction reconciliation stub
│
├── .env.example                          # Environment variable template
├── nest-cli.json
├── tsconfig.json
└── package.json
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | >= 20 LTS |
| npm | >= 9 |
| PostgreSQL | >= 15 |
| Redis | >= 7 (required in Phase 1+ for outbox relay) |

---

## Environment Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template and fill in values
cp .env.example .env
# Edit .env with your DB credentials, JWT secret, etc.
```

---

## Running Migrations

Migrations are managed by TypeORM CLI and are stored in `src/shared/db/migrations/`.

```bash
# Apply all pending migrations
npm run migration:run

# Revert the last applied migration
npm run migration:revert
```

**Migrations included in this scaffold:**

| File | Description |
|------|-------------|
| `1700000001-create-outbox-events.ts` | Transactional outbox table |
| `1700000002-create-rbac-tables.ts` | `roles`, `permissions`, `role_permissions`, `user_roles` |

---

## Running the Seed Script

The RBAC seed inserts baseline roles, permissions, and role-permission mappings **idempotently** (safe to re-run).

```bash
npm run seed:run
```

**Seeded personas:**

| Role | Description |
|------|-------------|
| `admin` | Full system access |
| `frontdesk` | Check-in/out, reservations, invoices |
| `housekeeping` | Room status and task management |
| `finance` | Ledger, invoices, night audit, RKSV |
| `kiosk_device` | Scoped self-service kiosk token |

---

## Starting the Application

```bash
# Development (hot reload)
npm run start:dev

# Production
npm run build
npm run start:prod
```

The API will be available at `http://localhost:3000/api/v1`.

---

## API Documentation

Swagger UI is served at:

```
http://localhost:3000/api/docs
```

**Available endpoints (scaffold):**

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/health` | Liveness health check |

---

## Extension Points

### Adding a domain endpoint

1. Create a controller in `src/interfaces/http/<domain>/`.
2. Register it in `HttpInterfaceModule`.
3. Inject the domain service (query or command) via NestJS DI.

### Adding a domain entity

1. Create `<entity>.entity.ts` in the domain folder.
2. Add `TypeOrmModule.forFeature([YourEntity])` to the domain module.
3. Generate a migration: `npx typeorm migration:generate src/shared/db/migrations/<name> -d src/shared/db/data-source.ts`.

### Publishing domain events via outbox

```typescript
// Inside a domain service, using a shared DataSource transaction:
await this.dataSource.transaction(async (manager) => {
  await manager.save(YourEntity, domainData);
  await this.outboxService.publishWithinTransaction(manager, {
    aggregateType: 'Reservation',
    aggregateId: reservation.id,
    eventType: 'reservation.checked_in',
    payloadJson: { reservationId: reservation.id, roomNumber: '101' },
  });
});
```

### Protecting a route with RBAC

```typescript
@UseGuards(JwtAuthGuard, RbacGuard)
@RequirePermissions('reservation.checkin')
@Post(':id/checkin')
async checkIn(...) { ... }
```

### Sending a command to a kiosk terminal

```typescript
// Inject KioskCommandGateway into your service
this.kioskGateway.sendCommand(deviceId, {
  commandId: uuid(),
  issuedAt: new Date().toISOString(),
  expiresAt: addMinutes(new Date(), 2).toISOString(),
  nonce: randomBytes(16).toString('base64'),
  signature: computeHmac(payload, deviceSecret),
  retryCount: 0,
  command: 'ISSUE_RFID_CARD',
  payload: { roomNumber: '101', guestId: 'guest-uuid' },
});
```

---

## Domain Modules

| Module | Path | Phase |
|--------|------|-------|
| Property & Operations | `src/domains/property-ops/` | Phase 1 |
| Reservation & Reception | `src/domains/reservation-reception/` | Phase 1 |
| Channel & Guest Relations | `src/domains/channel-guest/` | Phase 1 |
| Finance & Tax (RKSV) | `src/domains/finance-tax/` | Phase 1 |
| System, Security & Compliance | `src/domains/system-security/` | Phase 1 |

---

## Compliance Notes

- **GDPR**: Use `CryptoService` (AES-256-GCM) for PII fields (passport, email). See `src/shared/crypto/`.
- **RKSV (Austrian fiscalization)**: Implement in `src/domains/finance-tax/invoicing-rksv/` using A-Trust API.
- **Electronic Meldezettel**: Implement in `src/domains/system-security/meldezettel/`. Batch XML transmission during Night Audit.
- **Audit trail**: All compliance-critical actions must call `AuditService.log()`. Persist to append-only table in Phase 1.
