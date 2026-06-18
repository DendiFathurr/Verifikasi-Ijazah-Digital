/**
 * Reusable modal overlay with backdrop blur.
 * Wraps children in a centered container.
 */
export default function ModalOverlay({ isOpen, children }) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 bg-on-surface/20 backdrop-blur-md z-[100] flex items-center justify-center p-4"
      id="modal-overlay"
    >
      <div className="animate-fade-in">{children}</div>
    </div>
  )
}
