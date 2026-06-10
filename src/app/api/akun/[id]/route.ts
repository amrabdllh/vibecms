import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { hasOwn, nullableString, requiredString } from "@/lib/api-helpers";

async function requireAdmin() {
  const session = await auth();
  return session?.user?.role === "Admin";
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await requireAdmin())) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        namaLengkap: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return Response.json({ error: "Akun tidak ditemukan" }, { status: 404 });
    }

    return Response.json(user);
  } catch (error) {
    return Response.json(
      { error: "Gagal mengambil data akun" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await requireAdmin())) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Akun tidak ditemukan" }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {
      namaLengkap: hasOwn(body, "namaLengkap")
        ? nullableString(body.namaLengkap)
        : existing.namaLengkap,
      email: hasOwn(body, "email") ? nullableString(body.email) : existing.email,
      role: requiredString(body.role) || existing.role,
    };

    const nextUsername = requiredString(body.username);
    if (nextUsername && nextUsername !== existing.username) {
      const usernameTaken = await prisma.user.findUnique({
        where: { username: nextUsername },
      });
      if (usernameTaken) {
        return Response.json(
          { error: "Username sudah digunakan" },
          { status: 409 }
        );
      }
      updateData.username = nextUsername;
    }

    const nextPassword = requiredString(body.password);
    if (nextPassword) {
      updateData.password = await bcrypt.hash(nextPassword, 10);
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        username: true,
        namaLengkap: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return Response.json(user);
  } catch (error) {
    return Response.json(
      { error: "Gagal memperbarui akun" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await requireAdmin())) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Akun tidak ditemukan" }, { status: 404 });
    }

    const hasTransactions = await prisma.transaksi.findFirst({
      where: { userId: id },
    });
    if (hasTransactions) {
      return Response.json(
        { error: "Tidak dapat menghapus akun yang memiliki transaksi" },
        { status: 409 }
      );
    }

    await prisma.user.delete({ where: { id } });
    return Response.json({ message: "Akun berhasil dihapus" });
  } catch (error) {
    return Response.json(
      { error: "Gagal menghapus akun" },
      { status: 500 }
    );
  }
}
