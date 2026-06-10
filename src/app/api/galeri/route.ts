import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { nullableString, requiredString } from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const tipe = searchParams.get("tipe") || "";

    const where = tipe ? { tipe } : {};

    const galeri = await prisma.galeri.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return Response.json(galeri);
  } catch (error) {
    return Response.json(
      { error: "Gagal mengambil data galeri" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const urlGambar = requiredString(body.urlGambar);

    if (!urlGambar) {
      return Response.json(
        { error: "urlGambar wajib diisi" },
        { status: 400 }
      );
    }

    const galeri = await prisma.galeri.create({
      data: {
        urlGambar,
        keterangan: nullableString(body.keterangan),
        tipe: requiredString(body.tipe) || "foto",
      },
    });

    return Response.json(galeri, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: "Gagal membuat item galeri" },
      { status: 500 }
    );
  }
}
