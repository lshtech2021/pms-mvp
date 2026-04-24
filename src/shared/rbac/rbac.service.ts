import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleEntity } from './entities/role.entity';
import { PermissionEntity } from './entities/permission.entity';

/**
 * RbacService – provides role/permission lookup helpers.
 *
 * Extension points:
 *   - Add caching (Redis) around getPermissionsForRole.
 *   - Expose management endpoints (create/update role, attach/detach permission).
 */
@Injectable()
export class RbacService {
  constructor(
    @InjectRepository(RoleEntity)
    private readonly roleRepo: Repository<RoleEntity>,

    @InjectRepository(PermissionEntity)
    private readonly permissionRepo: Repository<PermissionEntity>,
  ) {}

  /** Returns all permission names assigned to the given role names. */
  async getPermissionsForRoles(roleNames: string[]): Promise<string[]> {
    if (!roleNames.length) return [];

    const roles = await this.roleRepo.find({
      where: roleNames.map((name) => ({ name })),
      relations: ['permissions'],
    });

    const permissionSet = new Set<string>();
    for (const role of roles) {
      for (const perm of role.permissions) {
        permissionSet.add(perm.name);
      }
    }
    return [...permissionSet];
  }

  /** Checks whether a set of roles includes a specific permission. */
  async hasPermission(roleNames: string[], permission: string): Promise<boolean> {
    const perms = await this.getPermissionsForRoles(roleNames);
    return perms.includes(permission);
  }
}
