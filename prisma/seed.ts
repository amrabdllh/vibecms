import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL wajib diisi sebelum menjalankan seed.");
}

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  // Create users
  const hashedPassword = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      password: hashedPassword,
      namaLengkap: "Administrator",
      email: "admin@vibekebab.com",
      role: "Admin",
    },
  });

  const owner = await prisma.user.upsert({
    where: { username: "owner" },
    update: {},
    create: {
      username: "owner",
      password: hashedPassword,
      namaLengkap: "Owner Vibe Kebab",
      email: "owner@vibekebab.com",
      role: "Owner",
    },
  });

  const kasir = await prisma.user.upsert({
    where: { username: "kasir" },
    update: {},
    create: {
      username: "kasir",
      password: hashedPassword,
      namaLengkap: "Kasir Vibe Kebab",
      email: "kasir@vibekebab.com",
      role: "Kasir",
    },
  });

  // Create menus
  const menus = await Promise.all([
    prisma.menu.create({
      data: {
        namaMenu: "Kebab Original Beef",
        harga: 25000,
        deskripsi: "Kebab daging sapi pilihan dengan bumbu rahasia, dibalut tortilla hangat. Disajikan dengan sayuran segar dan saus spesial.",
        gambarUtama: "https://images.unsplash.com/photo-1645115512423-5e2fda2d8150?w=400",
        statusAktif: true,
      },
    }),
    prisma.menu.create({
      data: {
        namaMenu: "Kebab Crispy Chicken",
        harga: 22000,
        deskripsi: "Ayam crispy renyah dengan saus mayonnaise dan keju melted. Cocok untuk pecinta ayam.",
        gambarUtama: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400",
        statusAktif: true,
      },
    }),
    prisma.menu.create({
      data: {
        namaMenu: "Kebab Double Cheese",
        harga: 30000,
        deskripsi: "Kebab premium dengan double cheese, daging beef slice, dan sauce creamy. Paling best seller!",
        gambarUtama: "https://images.unsplash.com/photo-1603063872558-0e118b91d352?w=400",
        statusAktif: true,
      },
    }),
    prisma.menu.create({
      data: {
        namaMenu: "Kebab Mini (Paket Hemat)",
        harga: 15000,
        deskripsi: "Kebab ukuran mini untuk camilan. Tersedia varian beef dan chicken.",
        gambarUtama: "https://images.unsplash.com/photo-1598306442928-2d50f5feaf3e?w=400",
        statusAktif: true,
      },
    }),
    prisma.menu.create({
      data: {
        namaMenu: "Kebab Super Jumbo",
        harga: 45000,
        deskripsi: "Kebab ukuran jumbo dengan double meat, extra topping, dan sauce overflow. Puas dijamin!",
        gambarUtama: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400",
        statusAktif: false,
      },
    }),
    prisma.menu.create({
      data: {
        namaMenu: "French Fries Large",
        harga: 18000,
        deskripsi: "Kentang goreng crispy dengan bumbu spesial. Tersedia ukuran regular dan large.",
        gambarUtama: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400",
        statusAktif: true,
      },
    }),
  ]);

  // Create menu images
  await prisma.menuImage.createMany({
    data: [
      { menuId: menus[0].id, urlGambar: "https://images.unsplash.com/photo-1645115512423-5e2fda2d8150?w=400" },
      { menuId: menus[1].id, urlGambar: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400" },
      { menuId: menus[2].id, urlGambar: "https://images.unsplash.com/photo-1603063872558-0e118b91d352?w=400" },
    ],
  });

  // Create gallery
  await prisma.galeri.createMany({
    data: [
      {
        urlGambar: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600",
        keterangan: "Suasana outlet Vibe Kebab Bekasi",
        tipe: "foto",
      },
      {
        urlGambar: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600",
        keterangan: "Dapur bersih dan modern",
        tipe: "foto",
      },
      {
        urlGambar: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600",
        keterangan: "Interior nyaman untuk nongkrong",
        tipe: "foto",
      },
      {
        urlGambar: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600",
        keterangan: "Proses pembuatan kebab",
        tipe: "foto",
      },
      {
        urlGambar: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=600",
        keterangan: "Outlet Vibe Kebab tampak depan",
        tipe: "foto",
      },
      {
        urlGambar: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=600",
        keterangan: "Suasana ramai pengunjung",
        tipe: "foto",
      },
    ],
  });

  // Create testimonials
  await prisma.testimoni.createMany({
    data: [
      {
        namaPelanggan: "Rina Amanda",
        isi: "Kebabnya enak banget! Dagingnya juicy, sausnya pas. Langganan deh tiap minggu ke sini. Cocok buat nongkrong juga suasananya nyaman.",
        rating: 5,
        statusTampil: true,
      },
      {
        namaPelanggan: "Budi Santoso",
        isi: "Porsinya besar, harga terjangkau. Double cheese kebab juara sih! Tempatnya juga instagramable banget.",
        rating: 5,
        statusTampil: true,
      },
      {
        namaPelanggan: "Siska Putri",
        isi: "Rekomendasi teman, dan ternyata ga nyesel! Kebab Crispy Chicken-nya favorit aku. Mayonya creamy banget. Next mau coba menu lain!",
        rating: 4,
        statusTampil: true,
      },
      {
        namaPelanggan: "Andre Wijaya",
        isi: "Kebab paling enak di Bekasi! Authentic taste, pelayanan cepat, harga mahasiswa friendly. Cocok buat anak kosan.",
        rating: 5,
        statusTampil: true,
      },
    ],
  });

  // Create banner promos
  await prisma.bannerPromo.createMany({
    data: [
      {
        judul: "Promo Grand Opening!",
        gambar: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=800",
        deskripsi: "Diskon 20% untuk semua menu! Berlaku hingga akhir bulan.",
        tanggalMulai: new Date("2026-06-01"),
        tanggalBerakhir: new Date("2026-06-30"),
        aktif: true,
      },
      {
        judul: "Paket Hemat Ngampus",
        gambar: "https://images.unsplash.com/photo-1598306442928-2d50f5feaf3e?w=800",
        deskripsi: "Kebab Mini + French Fries cuma Rp 25.000! Khusus mahasiswa.",
        tanggalMulai: new Date("2026-06-01"),
        tanggalBerakhir: new Date("2026-07-15"),
        aktif: true,
      },
    ],
  });

  // Create transactions (last 30 days)
  const transactionData = [];
  const today = new Date();
  for (let i = 30; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    date.setHours(10 + Math.floor(Math.random() * 12), Math.floor(Math.random() * 60), 0, 0);

    // Pemasukan - penjualan kebab
    const menuPrices = [25000, 22000, 30000, 15000, 45000, 18000];
    const menuNames = ["Kebab Original Beef", "Kebab Crispy Chicken", "Kebab Double Cheese", "Kebab Mini", "Kebab Super Jumbo", "French Fries"];
    const methods = ["Cash", "QRIS", "Transfer"];

    // 2-5 transactions per day
    const txCount = 2 + Math.floor(Math.random() * 4);
    for (let j = 0; j < txCount; j++) {
      const idx = Math.floor(Math.random() * menuPrices.length);
      const qty = 1 + Math.floor(Math.random() * 3);
      transactionData.push({
        tanggal: date,
        tipe: "pemasukan",
        jumlah: menuPrices[idx] * qty,
        keterangan: `Penjualan ${menuNames[idx]} (${qty}x)`,
        metodePembayaran: methods[Math.floor(Math.random() * methods.length)],
        userId: kasir.id,
      });
    }

    // 1 pengeluaran every few days
    if (i % 3 === 0) {
      transactionData.push({
        tanggal: date,
        tipe: "pengeluaran",
        jumlah: 50000 + Math.floor(Math.random() * 200000),
        keterangan: ["Belanja bahan baku", "Bayar listrik", "Beli gas", "Transportasi", "Beli kemasan"][Math.floor(Math.random() * 5)],
        metodePembayaran: "Cash",
        userId: owner.id,
      });
    }
  }

  await prisma.transaksi.createMany({ data: transactionData });

  // Create stock items
  await prisma.stok.createMany({
    data: [
      { namaBarang: "Daging Sapi Slice", jumlahStok: 15, satuan: "kg", hargaBeli: 120000, stokMinimal: 5 },
      { namaBarang: "Daging Ayam Fillet", jumlahStok: 12, satuan: "kg", hargaBeli: 45000, stokMinimal: 5 },
      { namaBarang: "Tortilla Wrap", jumlahStok: 80, satuan: "pcs", hargaBeli: 2500, stokMinimal: 20 },
      { namaBarang: "Keju Cheddar", jumlahStok: 8, satuan: "kg", hargaBeli: 85000, stokMinimal: 3 },
      { namaBarang: "Saus Mayonnaise", jumlahStok: 4, satuan: "botol", hargaBeli: 18000, stokMinimal: 5 },
      { namaBarang: "Saus Sambal", jumlahStok: 6, satuan: "botol", hargaBeli: 15000, stokMinimal: 3 },
      { namaBarang: "Sayuran (Selada)", jumlahStok: 3, satuan: "kg", hargaBeli: 20000, stokMinimal: 5 },
      { namaBarang: "Kentang Frozen", jumlahStok: 10, satuan: "kg", hargaBeli: 35000, stokMinimal: 5 },
      { namaBarang: "Kemasan Box", jumlahStok: 200, satuan: "pcs", hargaBeli: 1500, stokMinimal: 50 },
      { namaBarang: "Tissue", jumlahStok: 15, satuan: "pack", hargaBeli: 8000, stokMinimal: 5 },
    ],
  });

  // Create login activity
  await prisma.loginActivity.createMany({
    data: [
      { userId: admin.id, ipAddress: "192.168.1.1", timestamp: new Date(), status: "Success" },
      { userId: owner.id, ipAddress: "192.168.1.2", timestamp: new Date(Date.now() - 3600000), status: "Success" },
      { userId: kasir.id, ipAddress: "192.168.1.3", timestamp: new Date(Date.now() - 7200000), status: "Success" },
    ],
  });

  console.log("Seed data created successfully!");
  console.log("---");
  console.log("Login credentials:");
  console.log("Admin: admin / password123");
  console.log("Owner: owner / password123");
  console.log("Kasir: kasir / password123");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
