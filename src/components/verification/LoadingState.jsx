/**
 * Loading spinner shown while "checking blockchain".
 */
export default function LoadingState() {
  return (
    <div className="flex flex-col items-center bg-surface-container-lowest p-12 rounded-xl etheric-shadow max-w-sm w-full border border-outline-variant">
      <div className="relative mb-6">
        <span className="material-symbols-outlined text-6xl text-primary animate-spin-slow">
          pending
        </span>
      </div>
      <h3 className="text-headline-lg text-on-surface">Mengecek Blockchain...</h3>
      <p className="text-on-surface-variant mt-2 text-center text-body-sm">
        Menghubungkan ke node VeriChain dan mencocokkan signature digital.
      </p>
    </div>
  )
}
