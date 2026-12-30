import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({
  baseURL: 'https://gamma-ai-puce.vercel.app',
});
