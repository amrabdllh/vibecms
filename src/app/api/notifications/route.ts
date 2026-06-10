import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface CountRow {
  count: number | bigint;
}

interface ContactMessageRow {
  id: string;
  nama: string;
  pesan: string;
  createdAt: string;
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const settings = await prisma.userSetting.upsert({
      where: { userId: session.user.id },
      update: {},
      create: {
        userId: session.user.id,
        notifikasiTransaksi: true,
        notifikasiStok: true,
        notifikasiEmail: false,
      },
      select: {
        notifikasiStok: true,
      },
    });

    const stockItems = await prisma.stok.findMany({
      select: {
        id: true,
        namaBarang: true,
        jumlahStok: true,
        stokMinimal: true,
        satuan: true,
      },
      orderBy: { namaBarang: "asc" },
    });

    const lowStockItems = settings.notifikasiStok
      ? stockItems.filter((item) => item.jumlahStok <= item.stokMinimal)
      : [];

    const canSeeMessages =
      session.user.role === "Admin" || session.user.role === "Owner";
    let newMessagesCount = 0;
    let recentMessages: ContactMessageRow[] = [];

    if (canSeeMessages) {
      try {
        const [countRow] = await prisma.$queryRaw<CountRow[]>`
          SELECT COUNT(*) as count
          FROM "ContactMessage"
          WHERE "status" = 'Baru'
        `;
        newMessagesCount = Number(countRow?.count ?? 0);

        recentMessages = await prisma.$queryRaw<ContactMessageRow[]>`
          SELECT "id", "nama", "pesan", "createdAt"
          FROM "ContactMessage"
          WHERE "status" = 'Baru'
          ORDER BY "createdAt" DESC
          LIMIT 3
        `;
      } catch {
        recentMessages = [];
      }
    }

    const items = [
      ...recentMessages.map((message) => ({
        id: `message-${message.id}`,
        title: `Pesan baru dari ${message.nama}`,
        description: message.pesan,
        href: "/pesan",
        tone: "orange",
      })),
      ...lowStockItems.slice(0, 4).map((item) => ({
        id: `stock-${item.id}`,
        title: `${item.namaBarang} hampir habis`,
        description: `Sisa ${item.jumlahStok} ${item.satuan}, minimal ${item.stokMinimal} ${item.satuan}`,
        href: "/stok",
        tone: "red",
      })),
    ];

    return Response.json({
      unreadCount: newMessagesCount + lowStockItems.length,
      items,
    });
  } catch {
    return Response.json(
      { error: "Gagal mengambil notifikasi" },
      { status: 500 }
    );
  }
}
