import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { jwt } from 'better-auth/plugins';
import { nextCookies } from 'better-auth/next-js';
import { MongoClient } from 'mongodb';

/**
 * BetterAuth runs in this Next.js app's server routes (/api/auth/*) so login
 * cookies and Google OAuth stay same-origin and survive page reloads.
 * It uses the same MongoDB database as the Express server; with usePlural the
 * user collection is `users` — one of KrishiHaat's 5 app collections.
 * The JWT plugin issues the token the client sends to Express, which verifies
 * it against /api/auth/jwks and checks the role in the database.
 */
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/krishihaat';

let client;
if (!global._krishihaatMongoClient) {
  global._krishihaatMongoClient = new MongoClient(uri);
}
client = global._krishihaatMongoClient;
const db = client.db();

const baseURL = process.env.BETTER_AUTH_URL || 'http://localhost:3000';
const trustedOrigins = [baseURL, ...(process.env.TRUSTED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean)];

export const auth = betterAuth({
  appName: 'KrishiHaat',
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,
  database: mongodbAdapter(db, { client, usePlural: true, transaction: false }),
  emailAndPassword: { enabled: true, minPasswordLength: 6 },
  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {},
  user: {
    additionalFields: {
      role: { type: 'string', required: false, defaultValue: 'user', input: true },
      phone: { type: 'string', required: false, defaultValue: '', input: true },
      district: { type: 'string', required: false, defaultValue: '', input: true },
      address: { type: 'string', required: false, defaultValue: '', input: true },
      farmName: { type: 'string', required: false, defaultValue: '', input: true },
      isVerified: { type: 'boolean', required: false, defaultValue: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Admin can never be self-registered: anything that is not
        // 'operator' is saved as 'user', and operators start unverified.
        before: async (user) => ({
          data: {
            ...user,
            role: user.role === 'operator' ? 'operator' : 'user',
            isVerified: false,
          },
        }),
      },
    },
  },
  plugins: [
    jwt({
      // Express gets its token from /api/auth/token, so get-session must not
      // sign a JWT too. A stale signing key can no longer break login.
      disableSettingJwtHeader: true,
      jwt: {
        definePayload: ({ user }) => ({ email: user.email, name: user.name, role: user.role || 'user' }),
        expirationTime: '1h',
      },
    }),
    nextCookies(),
  ],
});