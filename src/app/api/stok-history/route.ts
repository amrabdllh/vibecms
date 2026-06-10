import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const stokId = searchParams.get("stokId") || undefined;

    const histories = await prisma.stokHistory.findMany({
      where: stokId ? { stokId } : undefined,
      take: 50,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            username: true,
            namaLengkap: true,
            role: true,
          },
        },
      },
    });

    return Response.json(histories);
  } catch {
    return Response.json(
      { error: "Gagal mengambil riwayat stok" },
      { status: 500 }
    );
  }
}
