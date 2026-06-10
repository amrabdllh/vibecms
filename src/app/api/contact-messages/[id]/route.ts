import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_STATUS = ["Baru", "Dibaca", "Selesai"];

interface ContactMessageRow {
  id: string;
  nama: string;
  telepon: string | null;
  pesan: string;
  status: string;
  createdAt: string;
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const status = typeof body.status === "string" ? body.status : "";

    if (!ALLOWED_STATUS.includes(status)) {
      return Response.json({ error: "Status tidak valid" }, { status: 400 });
    }

    const [existing] = await prisma.$queryRaw<ContactMessageRow[]>`
      SELECT "id", "nama", "telepon", "pesan", "status", "createdAt"
      FROM "ContactMessage"
      WHERE "id" = ${id}
    `;
    if (!existing) {
      return Response.json({ error: "Pesan tidak ditemukan" }, { status: 404 });
    }

    await prisma.$executeRaw`
      UPDATE "ContactMessage"
      SET "status" = ${status}
      WHERE "id" = ${id}
    `;

    const [message] = await prisma.$queryRaw<ContactMessageRow[]>`
      SELECT "id", "nama", "telepon", "pesan", "status", "createdAt"
      FROM "ContactMessage"
      WHERE "id" = ${id}
    `;

    return Response.json(message);
  } catch {
    return Response.json(
      { error: "Gagal memperbarui pesan" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const [existing] = await prisma.$queryRaw<ContactMessageRow[]>`
      SELECT "id", "nama", "telepon", "pesan", "status", "createdAt"
      FROM "ContactMessage"
      WHERE "id" = ${id}
    `;
    if (!existing) {
      return Response.json({ error: "Pesan tidak ditemukan" }, { status: 404 });
    }

    await prisma.$executeRaw`
      DELETE FROM "ContactMessage"
      WHERE "id" = ${id}
    `;
    return Response.json({ message: "Pesan berhasil dihapus" });
  } catch {
    return Response.json(
      { error: "Gagal menghapus pesan" },
      { status: 500 }
    );
  }
}
