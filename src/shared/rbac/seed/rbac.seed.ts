/**
 * RBAC Seed Script
 *
 * Idempotently inserts baseline roles, permissions, and role-permission mappings
 * for all PMS personas.
 *
 * Usage:
 *   npm run seed:run
 *
 * Idempotency: Uses INSERT … ON CONFLICT DO NOTHING so it is safe to re-run.
 */

import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';

dotenv.config();

// ── Seed data ─────────────────────────────────────────────────────────────────

const ROLES: Array<{ name: string; displayName: string; description: string }> = [
  {
    name: 'admin',
    displayName: 'Administrator',
    description: 'Full system access including configuration and audit logs.',
  },
  {
    name: 'frontdesk',
    displayName: 'Front Desk Agent',
    description: 'Handles check-in, check-out, reservations, and guest services.',
  },
  {
    name: 'housekeeping',
    displayName: 'Housekeeping Staff',
    description: 'Manages room status, cleaning tasks, and linen tracking.',
  },
  {
    name: 'finance',
    displayName: 'Finance Officer',
    description: 'Accesses ledger, invoices, night audit, and tax reporting.',
  },
  {
    name: 'kiosk_device',
    displayName: 'Kiosk Device',
    description: 'Scoped device token for self-service kiosk terminals.',
  },
];

const PERMISSIONS: Array<{ name: string; description: string }> = [
  // ── Property & Operations ─────────────────────────────────────────────────
  { name: 'property.view', description: 'View property configuration' },
  { name: 'property.manage', description: 'Manage property configuration' },
  { name: 'room.view', description: 'View room list and status' },
  { name: 'room.manage', description: 'Manage room types and configurations' },
  { name: 'housekeeping.view', description: 'View housekeeping tasks' },
  { name: 'housekeeping.manage', description: 'Create and assign housekeeping tasks' },
  { name: 'inventory.view', description: 'View inventory levels' },
  { name: 'inventory.manage', description: 'Manage inventory stock and orders' },

  // ── Reservation & Reception ───────────────────────────────────────────────
  { name: 'reservation.view', description: 'View reservations' },
  { name: 'reservation.create', description: 'Create new reservations' },
  { name: 'reservation.update', description: 'Modify existing reservations' },
  { name: 'reservation.cancel', description: 'Cancel reservations' },
  { name: 'reservation.checkin', description: 'Process guest check-in' },
  { name: 'reservation.checkout', description: 'Process guest check-out' },
  { name: 'group.manage', description: 'Manage group bookings and batch operations' },

  // ── Channel & Guest Relations ─────────────────────────────────────────────
  { name: 'channel.view', description: 'View OTA channel settings' },
  { name: 'channel.manage', description: 'Manage OTA channel connections and rates' },
  { name: 'member.view', description: 'View membership profiles' },
  { name: 'member.manage', description: 'Manage memberships and loyalty points' },

  // ── Finance & Tax ─────────────────────────────────────────────────────────
  { name: 'finance.view', description: 'View financial reports and ledger' },
  { name: 'finance.post_journal', description: 'Post journal entries' },
  { name: 'invoice.view', description: 'View invoices' },
  { name: 'invoice.issue', description: 'Issue and print invoices' },
  { name: 'invoice.void', description: 'Void issued invoices' },
  { name: 'night_audit.run', description: 'Execute the nightly audit process' },
  { name: 'payment.process', description: 'Process payments via gateway' },

  // ── System & Security ─────────────────────────────────────────────────────
  { name: 'user.manage', description: 'Manage staff user accounts' },
  { name: 'role.manage', description: 'Manage roles and permissions' },
  { name: 'audit_log.view', description: 'View immutable audit logs' },
  { name: 'gdpr.manage', description: 'Execute GDPR data export and anonymization' },
  { name: 'meldezettel.transmit', description: 'Transmit electronic Meldezettel to authorities' },

  // ── Kiosk-specific ────────────────────────────────────────────────────────
  { name: 'kiosk.checkin', description: 'Execute self-service check-in at kiosk' },
  { name: 'kiosk.checkout', description: 'Execute self-service check-out at kiosk' },
  { name: 'kiosk.print_invoice', description: 'Print invoices at kiosk' },
  { name: 'kiosk.issue_card', description: 'Issue RFID key cards at kiosk' },
];

/** Role → permission mappings */
const ROLE_PERMISSIONS: Record<string, string[]> = {
  admin: PERMISSIONS.map((p) => p.name), // admin gets everything

  frontdesk: [
    'property.view',
    'room.view',
    'housekeeping.view',
    'reservation.view',
    'reservation.create',
    'reservation.update',
    'reservation.cancel',
    'reservation.checkin',
    'reservation.checkout',
    'group.manage',
    'channel.view',
    'member.view',
    'invoice.view',
    'invoice.issue',
    'payment.process',
    'audit_log.view',
  ],

  housekeeping: [
    'room.view',
    'housekeeping.view',
    'housekeeping.manage',
    'inventory.view',
  ],

  finance: [
    'reservation.view',
    'finance.view',
    'finance.post_journal',
    'invoice.view',
    'invoice.issue',
    'invoice.void',
    'night_audit.run',
    'payment.process',
    'meldezettel.transmit',
    'audit_log.view',
  ],

  kiosk_device: [
    'reservation.view',
    'kiosk.checkin',
    'kiosk.checkout',
    'kiosk.print_invoice',
    'kiosk.issue_card',
  ],
};

// ── Runner ────────────────────────────────────────────────────────────────────

async function seed(): Promise<void> {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USERNAME ?? 'pms',
    password: process.env.DB_PASSWORD ?? 'secret',
    database: process.env.DB_DATABASE ?? 'pms_mvp',
  });

  await dataSource.initialize();
  console.log('✔ Database connected');

  const queryRunner = dataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    // 1. Upsert roles
    for (const role of ROLES) {
      await queryRunner.query(
        `INSERT INTO roles (name, display_name, description)
         VALUES ($1, $2, $3)
         ON CONFLICT (name) DO NOTHING`,
        [role.name, role.displayName, role.description],
      );
    }
    console.log(`✔ Seeded ${ROLES.length} roles`);

    // 2. Upsert permissions
    for (const perm of PERMISSIONS) {
      await queryRunner.query(
        `INSERT INTO permissions (name, description)
         VALUES ($1, $2)
         ON CONFLICT (name) DO NOTHING`,
        [perm.name, perm.description],
      );
    }
    console.log(`✔ Seeded ${PERMISSIONS.length} permissions`);

    // 3. Upsert role-permission mappings
    let mappingCount = 0;
    for (const [roleName, permNames] of Object.entries(ROLE_PERMISSIONS)) {
      for (const permName of permNames) {
        await queryRunner.query(
          `INSERT INTO role_permissions (role_id, permission_id)
           SELECT r.id, p.id
           FROM   roles r, permissions p
           WHERE  r.name = $1 AND p.name = $2
           ON CONFLICT DO NOTHING`,
          [roleName, permName],
        );
        mappingCount++;
      }
    }
    console.log(`✔ Seeded ${mappingCount} role-permission mappings`);

    await queryRunner.commitTransaction();
    console.log('✔ RBAC seed completed successfully');
  } catch (err) {
    await queryRunner.rollbackTransaction();
    console.error('✖ Seed failed, transaction rolled back:', err);
    process.exit(1);
  } finally {
    await queryRunner.release();
    await dataSource.destroy();
  }
}

seed();
