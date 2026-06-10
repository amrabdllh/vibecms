import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface ContactMessageRow {
  id: string;
  nama: string;
  telepon: string | null;
  pesan: string;
  status: string;
  createdAt: string;
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const status = request.nextUrl.searchParams.get("status") || "";
    const messages = status
      ? await prisma.$queryRaw<ContactMessageRow[]>`
          SELECT "id", "nama", "telepon", "pesan", "status", "createdAt"
          FROM "ContactMessage"
          WHERE "status" = ${status}
          ORDER BY "createdAt" DESC
        `
      : await prisma.$queryRaw<ContactMessageRow[]>`
          SELECT "id", "nama", "telepon", "pesan", "status", "createdAt"
          FROM "ContactMessage"
          ORDER BY "createdAt" DESC
        `;

    return Response.json(messages);
  } catch {
    return Response.json(
      { error: "Gagal mengambil pesan masuk" },
      { status: 500 }
    );
  }
}
