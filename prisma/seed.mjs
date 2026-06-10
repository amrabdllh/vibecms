import "dotenv/config";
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

async function seedUsers() {
  const hashedPassword = await bcrypt.hash("password123", 10);

  const users = [
    {
      username: "admin",
      namaLengkap: "Administrator",
      email: "admin@vibekebab.com",
      role: "Admin",
    },
    {
      username: "owner",
      namaLengkap: "Owner Vibe Kebab",
      email: "owner@vibekebab.com",
      role: "Owner",
    },
    {
      username: "kasir",
      namaLengkap: "Kasir Vibe Kebab",
      email: "kasir@vibekebab.com",
      role: "Kasir",
    },
  ];

  const created = [];
  for (const user of users) {
    created.push(
      await prisma.user.upsert({
        where: { username: user.username },
        update: {},
        create: {
          ...user,
          password: hashedPassword,
        },
      })
    );
  }

  return {
    admin: created[0],
    owner: created[1],
    kasir: created[2],
  };
}

async function seedMenus() {
  if ((await prisma.menu.count()) > 0) return;

  const menus = await Promise.all([
    prisma.menu.create({
      data: {
        namaMenu: "Kebab Original Beef",
        harga: 25000,
        deskripsi:
          "Kebab daging sapi pilihan dengan bumbu rahasia, dibalut tortilla hangat. Disajikan dengan sayuran segar dan saus spesial.",
        gambarUtama:
          "https://images.unsplash.com/photo-1645115512423-5e2fda2d8150?w=400",
        statusAktif: true,
      },
    }),
    prisma.menu.create({
      data: {
        namaMenu: "Kebab Crispy Chicken",
        harga: 22000,
        deskripsi:
          "Ayam crispy renyah dengan saus mayonnaise dan keju melted. Cocok untuk pecinta ayam.",
        gambarUtama:
          "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400",
        statusAktif: true,
      },
    }),
    prisma.menu.create({
      data: {
        namaMenu: "Kebab Double Cheese",
        harga: 30000,
        deskripsi:
          "Kebab premium dengan double cheese, daging beef slice, dan sauce creamy. Paling best seller!",
        gambarUtama:
          "https://images.unsplash.com/photo-1603063872558-0e118b91d352?w=400",
        statusAktif: true,
      },
    }),
    prisma.menu.create({
      data: {
        namaMenu: "Kebab Mini (Paket Hemat)",
        harga: 15000,
        deskripsi:
          "Kebab ukuran mini untuk camilan. Tersedia varian beef dan chicken.",
        gambarUtama:
          "https://images.unsplash.com/photo-1598306442928-2d50f5feaf3e?w=400",
        statusAktif: true,
      },
    }),
    prisma.menu.create({
      data: {
        namaMenu: "Kebab Super Jumbo",
        harga: 45000,
        deskripsi:
          "Kebab ukuran jumbo dengan double meat, extra topping, dan sauce overflow. Puas dijamin!",
        gambarUtama:
          "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400",
        statusAktif: false,
      },
    }),
    prisma.menu.create({
      data: {
        namaMenu: "French Fries Large",
        harga: 18000,
        deskripsi:
          "Kentang goreng crispy dengan bumbu spesial. Tersedia ukuran regular dan large.",
        gambarUtama:
          "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400",
        statusAktif: true,
      },
    }),
  ]);

  await prisma.menuImage.createMany({
    data: [
      {
        menuId: menus[0].id,
        urlGambar:
          "https://images.unsplash.com/photo-1645115512423-5e2fda2d8150?w=400",
      },
      {
        menuId: menus[1].id,
        urlGambar:
          "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400",
      },
      {
        menuId: menus[2].id,
        urlGambar:
          "https://images.unsplash.com/photo-1603063872558-0e118b91d352?w=400",
      },
    ],
  });
}

async function seedGallery() {
  if ((await prisma.galeri.count()) > 0) return;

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
}

async function seedTestimonials() {
  if ((await prisma.testimoni.count()) > 0) return;

  await prisma.testimoni.createMany({
    data: [
      {
        namaPelanggan: "Rina Amanda",
        isi: "Kebabnya enak banget! Dagingnya juicy, sausnya pas. Langganan deh tiap minggu ke sini.",
        rating: 5,
        statusTampil: true,
      },
      {
        namaPelanggan: "Budi Santoso",
        isi: "Porsinya besar, harga terjangkau. Double cheese kebab juara sih!",
        rating: 5,
        statusTampil: true,
      },
      {
        namaPelanggan: "Siska Putri",
        isi: "Kebab Crispy Chicken-nya favorit aku. Mayonya creamy banget.",
        rating: 4,
        statusTampil: true,
      },
      {
        namaPelanggan: "Andre Wijaya",
        isi: "Kebab paling enak di Bekasi! Pelayanan cepat dan harga friendly.",
        rating: 5,
        statusTampil: true,
      },
    ],
  });
}

async function seedBanners() {
  if ((await prisma.bannerPromo.count()) > 0) return;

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
}

async function seedStock() {
  if ((await prisma.stok.count()) > 0) return;

  await prisma.stok.createMany({
    data: [
      {
        namaBarang: "Daging Sapi Slice",
        jumlahStok: 15,
        satuan: "kg",
        hargaBeli: 120000,
        stokMinimal: 5,
      },
      {
        namaBarang: "Daging Ayam Fillet",
        jumlahStok: 12,
        satuan: "kg",
        hargaBeli: 45000,
        stokMinimal: 5,
      },
      {
        namaBarang: "Tortilla Wrap",
        jumlahStok: 80,
        satuan: "pcs",
        hargaBeli: 2500,
        stokMinimal: 20,
      },
      {
        namaBarang: "Keju Cheddar",
        jumlahStok: 8,
        satuan: "kg",
        hargaBeli: 85000,
        stokMinimal: 3,
      },
      {
        namaBarang: "Saus Mayonnaise",
        jumlahStok: 4,
        satuan: "botol",
        hargaBeli: 18000,
        stokMinimal: 5,
      },
      {
        namaBarang: "Saus Sambal",
        jumlahStok: 6,
        satuan: "botol",
        hargaBeli: 15000,
        stokMinimal: 3,
      },
      {
        namaBarang: "Sayuran (Selada)",
        jumlahStok: 3,
        satuan: "kg",
        hargaBeli: 20000,
        stokMinimal: 5,
      },
      {
        namaBarang: "Kentang Frozen",
        jumlahStok: 10,
        satuan: "kg",
        hargaBeli: 35000,
        stokMinimal: 5,
      },
      {
        namaBarang: "Kemasan Box",
        jumlahStok: 200,
        satuan: "pcs",
        hargaBeli: 1500,
        stokMinimal: 50,
      },
      {
        namaBarang: "Tissue",
        jumlahStok: 15,
        satuan: "pack",
        hargaBeli: 8000,
        stokMinimal: 5,
      },
    ],
  });
}

async function seedTransactions(kasir, owner) {
  if ((await prisma.transaksi.count()) > 0) return;

  const transactionData = [];
  const today = new Date();
  const menuPrices = [25000, 22000, 30000, 15000, 45000, 18000];
  const menuNames = [
    "Kebab Original Beef",
    "Kebab Crispy Chicken",
    "Kebab Double Cheese",
    "Kebab Mini",
    "Kebab Super Jumbo",
    "French Fries",
  ];
  const methods = ["Cash", "QRIS", "Transfer"];
  const expenseNames = [
    "Belanja bahan baku",
    "Bayar listrik",
    "Beli gas",
    "Transportasi",
    "Beli kemasan",
  ];

  for (let i = 30; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    date.setHours(10 + Math.floor(Math.random() * 12), Math.floor(Math.random() * 60), 0, 0);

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

    if (i % 3 === 0) {
      transactionData.push({
        tanggal: date,
        tipe: "pengeluaran",
        jumlah: 50000 + Math.floor(Math.random() * 200000),
        keterangan: expenseNames[Math.floor(Math.random() * expenseNames.length)],
        metodePembayaran: "Cash",
        userId: owner.id,
      });
    }
  }

  await prisma.transaksi.createMany({ data: transactionData });
}

async function seedLoginActivity(users) {
  if ((await prisma.loginActivity.count()) > 0) return;

  await prisma.loginActivity.createMany({
    data: [
      {
        userId: users.admin.id,
        ipAddress: "192.168.1.1",
        timestamp: new Date(),
        status: "Success",
      },
      {
        userId: users.owner.id,
        ipAddress: "192.168.1.2",
        timestamp: new Date(Date.now() - 3600000),
        status: "Success",
      },
      {
        userId: users.kasir.id,
        ipAddress: "192.168.1.3",
        timestamp: new Date(Date.now() - 7200000),
        status: "Success",
      },
    ],
  });
}

async function main() {
  const users = await seedUsers();
  await seedMenus();
  await seedGallery();
  await seedTestimonials();
  await seedBanners();
  await seedStock();
  await seedTransactions(users.kasir, users.owner);
  await seedLoginActivity(users);

  console.log("Seed data siap.");
  console.log("Login awal:");
  console.log("Admin: admin / password123");
  console.log("Owner: owner / password123");
  console.log("Kasir: kasir / password123");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
