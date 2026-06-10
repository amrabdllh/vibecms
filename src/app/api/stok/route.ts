import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  nullableString,
  parseFiniteNumber,
  parseInteger,
  requiredString,
} from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const lowStock = searchParams.get("lowStock") === "true";

    let stok;
    if (lowStock) {
      const allStok = await prisma.stok.findMany({
        orderBy: { namaBarang: "asc" },
      });
      stok = allStok.filter((item) => item.jumlahStok <= item.stokMinimal);
    } else {
      stok = await prisma.stok.findMany({
        orderBy: { namaBarang: "asc" },
      });
    }

    return Response.json(stok);
  } catch (error) {
    return Response.json(
      { error: "Gagal mengambil data stok" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const namaBarang = requiredString(body.namaBarang);
    const jumlahStok = parseInteger(body.jumlahStok);
    const hargaBeli =
      body.hargaBeli === null || body.hargaBeli === ""
        ? null
        : parseFiniteNumber(body.hargaBeli);
    const stokMinimal = parseInteger(body.stokMinimal);

    if (!namaBarang) {
      return Response.json(
        { error: "namaBarang wajib diisi" },
        { status: 400 }
      );
    }

    if (jumlahStok === null || jumlahStok < 0) {
      return Response.json(
        { error: "jumlahStok harus angka valid" },
        { status: 400 }
      );
    }

    if (hargaBeli !== null && hargaBeli < 0) {
      return Response.json(
        { error: "hargaBeli harus angka valid" },
        { status: 400 }
      );
    }

    if (stokMinimal === null || stokMinimal < 0) {
      return Response.json(
        { error: "stokMinimal harus angka valid" },
        { status: 400 }
      );
    }

    const stok = await prisma.$transaction(async (tx) => {
      const created = await tx.stok.create({
        data: {
          namaBarang,
          jumlahStok,
          satuan: nullableString(body.satuan) ?? "kg",
          hargaBeli,
          stokMinimal,
        },
      });

      await tx.stokHistory.create({
        data: {
          stokId: created.id,
          namaBarang: created.namaBarang,
          aksi: "buat",
          jumlah: jumlahStok,
          stokSebelum: 0,
          stokSesudah: jumlahStok,
          keterangan: "Barang stok baru dibuat",
          userId: session.user.id,
        },
      });

      return created;
    });

    return Response.json(stok, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: "Gagal membuat item stok" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { id, action } = body;
    const jumlah = parseInteger(body.jumlah);

    if (!id || !action || jumlah === null || jumlah <= 0) {
      return Response.json(
        { error: "id, action, dan jumlah valid wajib diisi" },
        { status: 400 }
      );
    }

    const existing = await prisma.stok.findUnique({ where: { id } });
    if (!existing) {
      return Response.json(
        { error: "Item stok tidak ditemukan" },
        { status: 404 }
      );
    }

    let newJumlah = existing.jumlahStok;
    if (action === "add") {
      newJumlah += jumlah;
    } else if (action === "subtract") {
      newJumlah -= jumlah;
      if (newJumlah < 0) newJumlah = 0;
    } else {
      return Response.json(
        { error: "action harus berupa 'add' atau 'subtract'" },
        { status: 400 }
      );
    }

    const stok = await prisma.$transaction(async (tx) => {
      const updated = await tx.stok.update({
        where: { id },
        data: { jumlahStok: newJumlah },
      });

      await tx.stokHistory.create({
        data: {
          stokId: existing.id,
          namaBarang: existing.namaBarang,
          aksi: action === "add" ? "tambah" : "kurangi",
          jumlah,
          stokSebelum: existing.jumlahStok,
          stokSesudah: newJumlah,
          keterangan: action === "add" ? "Stok ditambah" : "Stok dikurangi",
          userId: session.user.id,
        },
      });

      return updated;
    });

    return Response.json(stok);
  } catch (error) {
    return Response.json(
      { error: "Gagal memperbarui stok" },
      { status: 500 }
    );
  }
}
