import { NestFactory } from '@nestjs/core';

import { PermissionService } from '#src/permission/permission.service.js';
import { UserRoleService } from '#src/user/services/user-role.service.js';

import { AppModule } from './app.module.js';

async function syncReferenceData() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  try {
    await app.get(PermissionService).syncPermissionCells();
    console.log('✅ Permission cells in sync');
    await app.get(UserRoleService).createMissingDefaultRoles();
    console.log('✅ Default user roles in place');
  } finally {
    await app.close();
  }
}

syncReferenceData().catch((error: unknown) => {
  console.error('Reference data sync failed:', error);
  process.exit(1);
});
