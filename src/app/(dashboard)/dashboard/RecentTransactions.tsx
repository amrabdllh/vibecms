interface Transaction {
  id: string;
  tipe: string;
  keterangan: string | null;
  jumlah: number;
  metodePembayaran: string | null;
  tanggal: Date | string;
  user?: { namaLengkap: string | null } | null;
}

export default function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  const formatRupiah = (value: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(value);

  const formatDate = (date: Date | string) =>
    new Date(date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

  if (transactions.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
        Belum ada transaksi hari ini
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700">
            <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Tanggal</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Tipe</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Keterangan</th>
            <th className="px-4 py-3 text-right font-medium text-gray-500 dark:text-gray-400">Jumlah</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Metode</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx.id} className="border-b border-gray-100 dark:border-gray-800">
              <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{formatDate(tx.tanggal)}</td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                    tx.tipe === "pemasukan"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                  }`}
                >
                  {tx.tipe === "pemasukan" ? "Pemasukan" : "Pengeluaran"}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{tx.keterangan ?? "-"}</td>
              <td
                className={`px-4 py-3 text-right font-medium ${
                  tx.tipe === "pemasukan" ? "text-green-600" : "text-red-600"
                }`}
              >
                {tx.tipe === "pemasukan" ? "+" : "-"}{formatRupiah(tx.jumlah)}
              </td>
              <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{tx.metodePembayaran ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
