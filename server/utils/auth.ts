import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db, dbSchema } from '../db';
import { randomUUID } from 'crypto';
import { getAuthConfig, getServerConfig } from '../../config/app';
import { logger } from '../../utils/logger';

const authConfig = getAuthConfig();
const serverConfig = getServerConfig();

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: dbSchema,
    usePlural: true,
  }),
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // Cache duration in seconds (5 minutes)
    },
  },
  advanced: {
    generateId: () => randomUUID(),
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // Set to false for easier testing, enable in production
    sendResetPassword: async ({ user, url }) => {
      // Send password reset email via Resend
      if (!process.env.RESEND_API_KEY) {
        logger.debug('Password reset URL (Resend not configured):', url);
        return;
      }

      const { Resend } = await import('resend');
      const resend = new Resend(process.env.RESEND_API_KEY);

      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'noreply@example.com',
        to: user.email,
        subject: 'Reset your password',
        html: `
          <h2>Reset Your Password</h2>
          <p>You requested to reset your password. Click the link below to create a new password:</p>
          <p><a href="${url}">Reset Password</a></p>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
        `,
      });
    },
  },
  socialProviders: {
    // GitHub OAuth disabled for starter template
    // github: {
    //   clientId: process.env.GITHUB_CLIENT_ID || '',
    //   clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
    // },
  },
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      // Send email via Resend
      if (!process.env.RESEND_API_KEY) {
        logger.debug('Email verification URL (Resend not configured):', url);
        return;
      }

      const { Resend } = await import('resend');
      const resend = new Resend(process.env.RESEND_API_KEY);

      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'noreply@example.com',
        to: user.email,
        subject: 'Verify your email',
        html: `<p>Click <a href="${url}">here</a> to verify your email.</p>`,
      });
    },
  },
  secret: authConfig.secret,
  baseURL: serverConfig.baseURL,
  trustedOrigins: authConfig.trustedOrigins
});
