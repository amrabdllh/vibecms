import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  nullableString,
  parseInteger,
  requiredString,
} from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const statusTampil = searchParams.get("statusTampil");

    const where =
      statusTampil !== null
        ? { statusTampil: statusTampil === "true" }
        : {};

    const testimoni = await prisma.testimoni.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return Response.json(testimoni);
  } catch (error) {
    return Response.json(
      { error: "Gagal mengambil data testimoni" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const namaPelanggan = requiredString(body.namaPelanggan);
    const isi = requiredString(body.isi);
    const parsedRating = parseInteger(body.rating);
    const rating =
      parsedRating !== null && parsedRating >= 1 && parsedRating <= 5
        ? parsedRating
        : 5;

    if (!namaPelanggan || !isi) {
      return Response.json(
        { error: "namaPelanggan dan isi wajib diisi" },
        { status: 400 }
      );
    }

    const testimoni = await prisma.testimoni.create({
      data: {
        namaPelanggan,
        isi,
        foto: nullableString(body.foto),
        rating,
        statusTampil:
          typeof body.statusTampil === "boolean" ? body.statusTampil : true,
      },
    });

    return Response.json(testimoni, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: "Gagal membuat testimoni" },
      { status: 500 }
    );
  }
}
