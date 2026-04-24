import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleEntity } from './entities/role.entity';
import { PermissionEntity } from './entities/permission.entity';
import { RbacService } from './rbac.service';
import { RbacGuard } from './guards/rbac.guard';

/**
 * RbacModule – provides role/permission infrastructure consumed by domain modules.
 *
 * Extension points:
 *   - Add a RolesController to manage roles via REST API.
 *   - Implement permission caching for hot-path checks.
 */
@Module({
  imports: [TypeOrmModule.forFeature([RoleEntity, PermissionEntity])],
  providers: [RbacService, RbacGuard],
  exports: [RbacService, RbacGuard, TypeOrmModule],
})
export class RbacModule {}
