/**
 * Displayed when the document passes blockchain verification.
 */
export default function SuccessResult({ onClose, resultData }) {
  const {
    serialNumber = 'VC-2023-8891-AB',
    fileHash = '0x4a92...ef01',
    issuerName = 'Universitas Indonesia',
    studentName = 'Andi Wijaya'
  } = resultData || {}

  const details = [
    { label: 'NAMA MAHASISWA', value: studentName, mono: false },
    { label: 'NOMOR SERI', value: serialNumber, mono: true },
    { label: 'HASH DOKUMEN', value: fileHash, mono: true },
    { label: 'PENERBIT', value: issuerName, mono: false },
  ]

  return (
    <div className="flex flex-col items-center bg-surface-container-lowest p-10 rounded-2xl etheric-shadow max-w-lg w-full border-t-[6px] border-primary animate-slide-up">
      {/* Icon */}
      <div className="w-20 h-20 bg-secondary-container text-on-secondary-container rounded-full flex items-center justify-center mb-6">
        <span className="material-symbols-outlined text-5xl">check_circle</span>
      </div>

      {/* Heading */}
      <h3 className="text-headline-xl text-primary mb-2 text-center">IJAZAH VALID &amp; ASLI</h3>
      <p className="text-label-bold text-primary bg-surface-variant px-4 py-1.5 rounded-full mb-8 uppercase tracking-wider">
        Terverifikasi Blockchain
      </p>

      {/* Details */}
      <div className="w-full bg-surface-container-low rounded-xl p-6 space-y-4 mb-8 border border-outline-variant">
        {details.map((item, idx) => (
          <div
            key={item.label}
            className={`flex flex-col gap-1 ${
              idx < details.length - 1 ? 'border-b border-outline-variant/30 pb-3' : ''
            }`}
          >
            <span className="text-on-surface-variant text-[11px] font-bold uppercase tracking-wider">{item.label}</span>
            <span className={item.mono ? 'text-code-mono text-primary text-xs break-all' : 'text-body-md font-bold text-on-surface'}>
              {item.value}
            </span>
          </div>
        ))}
      </div>

      {/* Close Button */}
      <button
        onClick={onClose}
        className="w-full py-4 purple-gradient text-on-primary rounded-xl text-headline-lg hover:opacity-90 transition-opacity shadow-lg shadow-primary/20 cursor-pointer"
      >
        Selesai
      </button>
    </div>
  )
}
