import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

/**
 * Migration: CreateRbacTables
 *
 * Creates the RBAC schema:
 *   roles              – named roles (admin, frontdesk, housekeeping, …)
 *   permissions        – granular permission strings (reservation.checkin, etc.)
 *   role_permissions   – many-to-many join between roles and permissions
 *   user_roles         – many-to-many join between users and roles
 *
 * The RBAC seed script (src/shared/rbac/seed/rbac.seed.ts) populates baseline
 * rows idempotently after this migration has been applied.
 */
export class CreateRbacTables1700000002 implements MigrationInterface {
  name = 'CreateRbacTables1700000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ── roles ─────────────────────────────────────────────────────────────────
    await queryRunner.createTable(
      new Table({
        name: 'roles',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '100',
            isUnique: true,
            comment: 'Unique machine-readable role name, e.g. admin',
          },
          {
            name: 'display_name',
            type: 'varchar',
            length: '150',
            comment: 'Human-readable label shown in the UI',
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamptz',
            default: 'now()',
          },
          {
            name: 'updated_at',
            type: 'timestamptz',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    // ── permissions ───────────────────────────────────────────────────────────
    await queryRunner.createTable(
      new Table({
        name: 'permissions',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '150',
            isUnique: true,
            comment: 'Dot-notation permission key, e.g. reservation.checkin',
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamptz',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    // ── role_permissions (join table) ─────────────────────────────────────────
    await queryRunner.createTable(
      new Table({
        name: 'role_permissions',
        columns: [
          {
            name: 'role_id',
            type: 'uuid',
          },
          {
            name: 'permission_id',
            type: 'uuid',
          },
        ],
      }),
      true,
    );

    await queryRunner.createPrimaryKey('role_permissions', [
      'role_id',
      'permission_id',
    ]);

    await queryRunner.createForeignKey(
      'role_permissions',
      new TableForeignKey({
        columnNames: ['role_id'],
        referencedTableName: 'roles',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'role_permissions',
      new TableForeignKey({
        columnNames: ['permission_id'],
        referencedTableName: 'permissions',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    // ── user_roles (join table) ───────────────────────────────────────────────
    await queryRunner.createTable(
      new Table({
        name: 'user_roles',
        columns: [
          {
            name: 'user_id',
            type: 'uuid',
            comment: 'References the users table (created in a separate migration)',
          },
          {
            name: 'role_id',
            type: 'uuid',
          },
        ],
      }),
      true,
    );

    await queryRunner.createPrimaryKey('user_roles', ['user_id', 'role_id']);

    await queryRunner.createForeignKey(
      'user_roles',
      new TableForeignKey({
        columnNames: ['role_id'],
        referencedTableName: 'roles',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createIndex(
      'user_roles',
      new TableIndex({
        name: 'IDX_user_roles_user_id',
        columnNames: ['user_id'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('user_roles', true);
    await queryRunner.dropTable('role_permissions', true);
    await queryRunner.dropTable('permissions', true);
    await queryRunner.dropTable('roles', true);
  }
}
