import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  nullableString,
  parseFiniteNumber,
  requiredString,
} from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search") || "";

    const where = search
      ? {
          OR: [
            { namaMenu: { contains: search } },
            { deskripsi: { contains: search } },
          ],
        }
      : {};

    const menus = await prisma.menu.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return Response.json(menus);
  } catch (error) {
    return Response.json(
      { error: "Gagal mengambil data menu" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const namaMenu = requiredString(body.namaMenu);
    const harga = parseFiniteNumber(body.harga);

    if (!namaMenu || harga === null) {
      return Response.json(
        { error: "namaMenu dan harga valid wajib diisi" },
        { status: 400 }
      );
    }

    const menu = await prisma.menu.create({
      data: {
        namaMenu,
        harga,
        deskripsi: nullableString(body.deskripsi),
        gambarUtama: nullableString(body.gambarUtama),
        statusAktif:
          typeof body.statusAktif === "boolean" ? body.statusAktif : true,
      },
    });

    return Response.json(menu, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: "Gagal membuat menu" },
      { status: 500 }
    );
  }
}
