import NextAuth, { CredentialsSignin, type DefaultSession } from "next-auth";
// import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { env } from "@/lib/env";
import { UserRole } from "@prisma/client";
import {
  clearLoginAttempts,
  reserveLoginAttempt,
} from "@/server/services/login-attempts";
import { TOO_MANY_ATTEMPTS } from "./sign-in-codes";

/**
 * Module augmentation for NextAuth types
 * Extends the default session and user types with custom properties
 */
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
    } & DefaultSession["user"];
  }

  interface User {
    role: UserRole;
  }
}

declare module "@auth/core/adapters" {
  interface AdapterUser {
    role: UserRole;
  }
}

class TooManyAttemptsError extends CredentialsSignin {
  code = TOO_MANY_ATTEMPTS;
}

/**
 * NextAuth Configuration
 * @see https://authjs.dev/getting-started/installation
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  // TODO: Re-enable adapter once @auth/core version conflict is resolved
  // adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/signin",
    // error: "/auth/error",
    // verifyRequest: "/auth/verify",
  },
  providers: [
    // Email/Password authentication
    Credentials({
      credentials: {
        username: { label: "Pseudo", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        const source = {
          username: credentials.username as string,
          // Set by the host, which overwrites what the browser may send.
          address:
            request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
            "unknown",
        };
        if (!(await reserveLoginAttempt(source))) {
          throw new TooManyAttemptsError();
        }

        const user = await prisma.user.findUnique({
          where: { username: credentials.username as string },
        });

        if (!user || !user.password) {
          return null;
        }

        const isPasswordValid = await compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) {
          return null;
        }
        await clearLoginAttempts(source);

        return {
          id: user.id,
          email: user.email ?? null,
          name: user.name ?? user.username ?? null,
          image: user.image,
          role: user.role,
        };
      },
    }),

    // OAuth providers (optional - configure in .env)
    ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? [
          Google({
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),

    ...(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET
      ? [
          GitHub({
            clientId: env.GITHUB_CLIENT_ID,
            clientSecret: env.GITHUB_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        // Always re-fetch role from DB so changes take effect without re-login
        try {
          const freshUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: { role: true },
          });
          session.user.role = freshUser?.role ?? (token.role as UserRole);
        } catch {
          session.user.role = token.role as UserRole;
        }
      }
      return session;
    },
  },
  events: {
    async signIn({ user }) {
      console.warn(`User signed in: ${user.name}`);
    },
  },
});
