import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  nullableDate,
  nullableString,
  requiredString,
} from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const activeOnly = searchParams.get("active") === "true";

    const where = activeOnly ? { aktif: true } : {};

    const banners = await prisma.bannerPromo.findMany({
      where,
      orderBy: { tanggalMulai: "desc" },
    });

    return Response.json(banners);
  } catch (error) {
    return Response.json(
      { error: "Gagal mengambil data banner" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const judul = requiredString(body.judul);
    const tanggalMulai = nullableDate(body.tanggalMulai);
    const tanggalBerakhir = nullableDate(body.tanggalBerakhir);

    if (!judul) {
      return Response.json({ error: "judul wajib diisi" }, { status: 400 });
    }

    if ((body.tanggalMulai && !tanggalMulai) || (body.tanggalBerakhir && !tanggalBerakhir)) {
      return Response.json({ error: "Tanggal tidak valid" }, { status: 400 });
    }

    const banner = await prisma.bannerPromo.create({
      data: {
        judul,
        gambar: nullableString(body.gambar),
        deskripsi: nullableString(body.deskripsi),
        tanggalMulai,
        tanggalBerakhir,
        aktif: typeof body.aktif === "boolean" ? body.aktif : true,
      },
    });

    return Response.json(banner, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: "Gagal membuat banner" },
      { status: 500 }
    );
  }
}
