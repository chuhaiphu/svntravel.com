import { updateUserProfileSchema } from './user.schema.js';

export const updateOperatorProfileSchema = updateUserProfileSchema.pick({ fullName: true });
