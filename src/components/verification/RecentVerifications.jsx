/**
 * Table showing recent verification history.
 * Accepts `data` prop — if empty, displays an empty state placeholder.
 */

const COLUMNS = ['ID Sertifikat', 'Nama Pemilik', 'Institusi', 'Status', 'Tanggal']

export default function RecentVerifications({ data = [] }) {
  return (
    <section className="mt-16">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-headline-lg">Verifikasi Terbaru</h3>
        {data.length > 0 && (
          <button className="text-primary text-label-bold hover:underline cursor-pointer">
            Lihat Semua
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden etheric-shadow">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-low border-b border-outline-variant">
              {COLUMNS.map((col) => (
                <th key={col} className="px-6 py-5 text-label-bold text-on-surface-variant uppercase">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {data.length > 0 ? (
              data.map((row) => (
                <tr key={row.id} className="hover:bg-surface-container-low/50 transition-colors">
                  <td className="px-6 py-4 text-code-mono text-primary">{row.id}</td>
                  <td className="px-6 py-4 text-body-md font-medium">{row.name}</td>
                  <td className="px-6 py-4 text-body-md">{row.institution}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-secondary-container text-on-secondary-container rounded-full text-[10px] font-bold uppercase tracking-wider">
                      {row.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-on-surface-variant text-body-sm">{row.date}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={COLUMNS.length} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <span className="material-symbols-outlined text-5xl text-outline-variant">
                      inbox
                    </span>
                    <p className="text-on-surface-variant text-body-md">
                      Belum ada riwayat verifikasi
                    </p>
                    <p className="text-outline text-body-sm">
                      Hasil verifikasi dari blockchain akan muncul di sini
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
