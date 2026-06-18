/**
 * Displayed when document verification fails (hash mismatch / manipulation detected).
 */
export default function ErrorResult({ onClose, onRetry, fileHash }) {
  return (
    <div className="flex flex-col items-center bg-surface-container-lowest p-10 rounded-2xl etheric-shadow max-w-lg w-full border-t-[6px] border-error animate-slide-up">
      {/* Icon */}
      <div className="w-20 h-20 bg-error-container text-on-error-container rounded-full flex items-center justify-center mb-6">
        <span className="material-symbols-outlined text-5xl">warning</span>
      </div>

      {/* Heading */}
      <h3 className="text-headline-xl text-error mb-2 text-center uppercase">Data Tidak Valid</h3>
      <p className="text-on-surface-variant text-center mb-6">
        Ditemukan ketidaksesuaian antara hash dokumen dan rekaman pada jaringan Blockchain. <br/>
        <span className="font-bold text-on-surface">Terindikasi Manipulasi Dokumen atau Format Salah.</span>
      </p>

      {/* Calculated Hash display */}
      <div className="w-full bg-error-container/20 rounded-xl p-4 mb-8 border border-error/10 text-center">
        <span className="text-[10px] font-bold uppercase tracking-wider text-error block mb-1">Hash Dokumen Anda (SHA-256)</span>
        <span className="text-code-mono text-xs text-error font-mono break-all">{fileHash || 'Tidak Terdeteksi'}</span>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 w-full">
        <button
          onClick={onClose}
          className="flex-1 py-3 border border-outline-variant text-on-surface rounded-xl text-label-bold hover:bg-surface-container-low transition-colors cursor-pointer"
        >
          Tutup
        </button>
        <button
          onClick={onRetry}
          className="flex-1 py-3 bg-error text-on-error rounded-xl text-label-bold hover:opacity-90 transition-opacity cursor-pointer"
        >
          Ulangi Verifikasi
        </button>
      </div>
    </div>
  )
}
