import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";

interface ContactMessageRow {
  id: string;
  nama: string;
  telepon: string | null;
  pesan: string;
  status: string;
  createdAt: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const nama = typeof body.nama === "string" ? body.nama.trim() : "";
    const telepon = typeof body.telepon === "string" ? body.telepon.trim() : "";
    const pesan = typeof body.pesan === "string" ? body.pesan.trim() : "";

    if (!nama || !pesan) {
      return Response.json(
        { error: "Nama dan pesan wajib diisi" },
        { status: 400 }
      );
    }

    const id = randomUUID();
    await prisma.$executeRaw`
      INSERT INTO "ContactMessage" ("id", "nama", "telepon", "pesan")
      VALUES (${id}, ${nama}, ${telepon || null}, ${pesan})
    `;

    const [message] = await prisma.$queryRaw<ContactMessageRow[]>`
      SELECT "id", "nama", "telepon", "pesan", "status", "createdAt"
      FROM "ContactMessage"
      WHERE "id" = ${id}
    `;

    return Response.json(message, { status: 201 });
  } catch {
    return Response.json(
      { error: "Gagal mengirim pesan" },
      { status: 500 }
    );
  }
}
