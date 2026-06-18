/**
 * Footer component with copyright and real-time blockchain indicators.
 */
export default function Footer({ blockNumber, networkName = 'Disconnected' }) {
  const currentYear = new Date().getFullYear()

  const links = [
    { label: 'Security Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
    { label: 'Blockchain Explorer', href: '#' },
  ]

  return (
    <footer className="w-full py-6 bg-surface-container-lowest/80 backdrop-blur-md border-t border-outline-variant mt-12 relative z-20">
      <div className="flex flex-col md:flex-row justify-between items-center px-margin-desktop max-w-[1280px] mx-auto gap-4">
        
        {/* Left Side: Copyright */}
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
          <p className="text-label-bold text-on-surface-variant opacity-70 text-center sm:text-left">
            © {currentYear} VeriChain Protocol. Secured by Blockchain.
          </p>
          
          {/* Blockchain Node Status */}
          <div className="flex items-center gap-2 px-3 py-1 bg-surface-variant/50 rounded-lg border border-outline-variant/30">
            <span className={`w-2 h-2 rounded-full ${networkName !== 'Disconnected' ? 'bg-secondary animate-pulse' : 'bg-outline'}`} />
            <span className="text-[11px] font-mono text-on-surface-variant font-bold uppercase tracking-wider">
              {networkName}
            </span>
            {blockNumber && (
              <>
                <span className="text-outline/40">|</span>
                <span className="text-[11px] font-mono text-primary flex items-center gap-1">
                  <span className="material-symbols-outlined text-[12px] animate-spin-slow">sync</span>
                  Block #{blockNumber}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Right Side: Links */}
        <div className="flex gap-8">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-label-bold text-on-surface-variant hover:text-primary transition-colors text-xs"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}
