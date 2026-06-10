import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { nullableString, requiredString } from "@/lib/api-helpers";

async function requireAdmin() {
  const session = await auth();
  return session?.user?.role === "Admin";
}

export async function GET(request: NextRequest) {
  try {
    if (!(await requireAdmin())) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const role = searchParams.get("role") || "";

    const where = role ? { role } : {};

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        username: true,
        namaLengkap: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return Response.json(users);
  } catch (error) {
    return Response.json(
      { error: "Gagal mengambil data akun" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!(await requireAdmin())) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const username = requiredString(body.username);
    const password = requiredString(body.password);
    const role = requiredString(body.role) || "Kasir";

    if (!username || !password) {
      return Response.json(
        { error: "username dan password wajib diisi" },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { username },
    });
    if (existing) {
      return Response.json(
        { error: "Username sudah digunakan" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        namaLengkap: nullableString(body.namaLengkap),
        email: nullableString(body.email),
        role,
      },
      select: {
        id: true,
        username: true,
        namaLengkap: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return Response.json(user, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: "Gagal membuat akun" },
      { status: 500 }
    );
  }
}
