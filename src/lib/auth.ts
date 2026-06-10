import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

function getIpAddress(request?: Request): string | null {
  const forwardedFor = request?.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0]?.trim() || null;
  return request?.headers.get("x-real-ip") ?? null;
}

async function recordLoginActivity({
  userId,
  username,
  ipAddress,
  status,
}: {
  userId?: string | null;
  username: string;
  ipAddress: string | null;
  status: "Success" | "Failed";
}) {
  try {
    await prisma.loginActivity.create({
      data: {
        userId: userId ?? null,
        username,
        ipAddress,
        status,
      },
    });
  } catch {
    // Login should not fail just because audit logging fails.
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  providers: [
    Credentials({
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
        role: { label: "Role", type: "text" },
      },
      async authorize(credentials, request) {
        if (!credentials?.username || !credentials?.password) return null;

        const username = String(credentials.username);
        const ipAddress = getIpAddress(request);

        const user = await prisma.user.findUnique({
          where: { username },
        });

        if (!user) {
          await recordLoginActivity({
            username,
            ipAddress,
            status: "Failed",
          });
          return null;
        }

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isValid) {
          await recordLoginActivity({
            userId: user.id,
            username,
            ipAddress,
            status: "Failed",
          });
          return null;
        }

        if (user.role !== credentials.role) {
          await recordLoginActivity({
            userId: user.id,
            username,
            ipAddress,
            status: "Failed",
          });
          return null;
        }

        await recordLoginActivity({
          userId: user.id,
          username,
          ipAddress,
          status: "Success",
        });

        return {
          id: user.id,
          name: user.namaLengkap || user.username,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = typeof token.role === "string" ? token.role : "";
        session.user.id = typeof token.id === "string" ? token.id : "";
      }
      return session;
    },
  },
});
