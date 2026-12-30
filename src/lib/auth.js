import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { getMysqlPool } from "./mysql";
import { sendEmail } from "./email";

const baseURL = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL;

if (!baseURL) {
  throw new Error("Atur BETTER_AUTH_URL atau NEXT_PUBLIC_SITE_URL pada environment server.");
}

const baseUrl = new URL(baseURL);
const trustedOrigins = [baseUrl.origin];
if (baseUrl.hostname.startsWith("www.")) {
  const nonWwwUrl = new URL(baseUrl);
  nonWwwUrl.hostname = baseUrl.hostname.slice(4);
  trustedOrigins.push(nonWwwUrl.origin);
}

const googleProvider = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  ? {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      },
    }
  : {};

export const auth = betterAuth({
  appName: "Jelajah Brebes",
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: getMysqlPool(),
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Atur ulang kata sandi Jelajah Brebes",
        text: `Gunakan tautan berikut untuk mengatur ulang kata sandi Anda: ${url}`,
        html: `<p>Gunakan tautan berikut untuk mengatur ulang kata sandi Anda:</p><p><a href="${url}">Atur ulang kata sandi</a></p>`,
      });
    },
  },
  socialProviders: googleProvider,
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        input: false,
        defaultValue: "user",
      },
      phone: { type: "string", required: false, input: false },
      address: { type: "string", required: false, input: false },
      city: { type: "string", required: false, input: false },
      bio: { type: "string", required: false, input: false },
    },
  },
  advanced: {
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
  },
  plugins: [nextCookies()],
});
