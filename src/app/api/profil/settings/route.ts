import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const DEFAULT_SETTINGS = {
  notifikasiTransaksi: true,
  notifikasiStok: true,
  notifikasiEmail: false,
};

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const settings = await prisma.userSetting.upsert({
      where: { userId: session.user.id },
      update: {},
      create: {
        userId: session.user.id,
        ...DEFAULT_SETTINGS,
      },
      select: {
        notifikasiTransaksi: true,
        notifikasiStok: true,
        notifikasiEmail: true,
      },
    });

    return NextResponse.json(settings);
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const settings = await req.json();
    const data = {
      notifikasiTransaksi:
        typeof settings.notifikasiTransaksi === "boolean"
          ? settings.notifikasiTransaksi
          : DEFAULT_SETTINGS.notifikasiTransaksi,
      notifikasiStok:
        typeof settings.notifikasiStok === "boolean"
          ? settings.notifikasiStok
          : DEFAULT_SETTINGS.notifikasiStok,
      notifikasiEmail:
        typeof settings.notifikasiEmail === "boolean"
          ? settings.notifikasiEmail
          : DEFAULT_SETTINGS.notifikasiEmail,
    };

    const savedSettings = await prisma.userSetting.upsert({
      where: { userId: session.user.id },
      update: data,
      create: {
        userId: session.user.id,
        ...data,
      },
      select: {
        notifikasiTransaksi: true,
        notifikasiStok: true,
        notifikasiEmail: true,
      },
    });

    return NextResponse.json({ success: true, settings: savedSettings });
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
