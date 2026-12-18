import { NestFactory } from '@nestjs/core';
import { createUserSchema } from '@svntravel/contract';

import { OperatorService } from '#src/operator/operator.service.js';

import { AppModule } from './app.module.js';

const superAdminCredentialSchema = createUserSchema.pick({ email: true, password: true });

async function resetSuperAdmin() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  try {
    // Read after the app context exists: in development ConfigModule is what loads them from .env.
    const superAdminCredential = superAdminCredentialSchema.parse({
      email: process.env.SUPADMIN_EMAIL,
      password: process.env.SUPADMIN_PASSWORD,
    });

    const { isCreated } = await app.get(OperatorService).resetSuperAdmin(superAdminCredential);
    console.log(
      `✅ Super Admin ${superAdminCredential.email} ${isCreated ? 'created' : 'reset, signed out everywhere'}`,
    );
  } finally {
    await app.close();
  }
}

resetSuperAdmin().catch((error: unknown) => {
  console.error('Super Admin reset failed:', error);
  process.exit(1);
});
