/**
 * Sidebar navigation component.
 * Contains branding, navigation links relevant to ijazah verification,
 * and a "Verifikasi Baru" CTA button.
 */
export default function Sidebar({ activeTab, setActiveTab, onNewVerification }) {
  const navItems = [
    { id: 'verifikasi', icon: 'verified_user', label: 'Verifikasi' },
    { id: 'riwayat', icon: 'history', label: 'Riwayat' },
    { id: 'institusi', icon: 'school', label: 'Institusi' },
    { id: 'dokumen', icon: 'description', label: 'Dokumen Saya' },
    { id: 'pengaturan', icon: 'settings', label: 'Pengaturan' },
  ]

  return (
    <aside className="h-screen w-64 fixed left-0 top-0 bg-surface-container-lowest border-r border-outline-variant flex flex-col py-8 px-4 z-50">
      {/* Branding */}
      <div className="mb-10 px-2">
        <div className="flex items-center gap-2 mb-1">
          <span className="material-symbols-outlined text-primary text-[28px]">shield</span>
          <h1 className="text-headline-lg font-black text-primary">VeriChain</h1>
        </div>
        <p className="text-label-bold text-on-surface-variant opacity-60 pl-[36px]">
          Ijazah Digital
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer ${
                isActive
                  ? 'bg-surface-variant text-primary font-semibold'
                  : 'text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span className="text-body-md">{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Blockchain Status Indicator */}
      <div className="mb-4 px-2">
        <div className="flex items-center gap-2 text-body-sm text-on-surface-variant">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          <span>Jaringan Aktif</span>
        </div>
      </div>

      {/* CTA Button */}
      <div className="mt-auto">
        <button
          onClick={() => {
            setActiveTab('verifikasi')
            // Beri sedikit jeda agar DOM ter-render jika tab sebelumnya bukan verifikasi
            setTimeout(onNewVerification, 50)
          }}
          className="w-full purple-gradient text-on-primary py-3 rounded-xl text-label-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20 cursor-pointer"
        >
          <span className="material-symbols-outlined">add</span>
          Verifikasi Baru
        </button>
      </div>
    </aside>
  )
}
