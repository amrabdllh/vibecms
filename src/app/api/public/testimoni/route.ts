import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const namaPelanggan =
      typeof body.namaPelanggan === "string" ? body.namaPelanggan.trim() : "";
    const isi = typeof body.isi === "string" ? body.isi.trim() : "";
    const ratingNumber = Number(body.rating);
    const rating =
      Number.isFinite(ratingNumber) && ratingNumber >= 1 && ratingNumber <= 5
        ? Math.round(ratingNumber)
        : 5;

    if (!namaPelanggan || !isi) {
      return Response.json(
        { error: "Nama dan testimoni wajib diisi" },
        { status: 400 }
      );
    }

    const testimoni = await prisma.testimoni.create({
      data: {
        namaPelanggan,
        isi,
        rating,
        statusTampil: true,
      },
    });

    return Response.json(testimoni, { status: 201 });
  } catch {
    return Response.json(
      { error: "Gagal mengirim testimoni" },
      { status: 500 }
    );
  }
}
