import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "Admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const activities = await prisma.loginActivity.findMany({
      take: 30,
      orderBy: { timestamp: "desc" },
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

    return Response.json(activities);
  } catch {
    return Response.json(
      { error: "Gagal mengambil aktivitas login" },
      { status: 500 }
    );
  }
}
