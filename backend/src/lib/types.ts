/**
 * types.ts - types for the better-auth adapter
 */
export type User = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  name: string;
  lastName: string | null;
  phoneNumber: string | null;
  image: string | null;
  email: string;
  emailVerified: boolean;
};
