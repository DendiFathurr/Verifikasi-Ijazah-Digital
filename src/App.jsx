import { useState, useCallback, useEffect } from 'react'
import { ethers } from 'ethers'
import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import VerificationPage from './pages/VerificationPage'
import RecentVerifications from './components/verification/RecentVerifications'

/**
 * Root application component.
 * Manages wallet connection state, active tab routing, and layouts.
 */
export default function App() {
  const [walletAddress, setWalletAddress] = useState(null)
  const [activeTab, setActiveTab] = useState('verifikasi')
  const [blockNumber, setBlockNumber] = useState(null)
  const [networkName, setNetworkName] = useState('Disconnected')

  // States untuk Panel Registrasi Ijazah On-chain
  const [regHash, setRegHash] = useState('')
  const [regName, setRegName] = useState('')
  const [regSerial, setRegSerial] = useState('')
  const [regInstitution, setRegInstitution] = useState('')
  const [regFunctionName, setRegFunctionName] = useState('addCertificate')
  const [isRegistering, setIsRegistering] = useState(false)

  const handleRegisterOnChain = async (e) => {
    e.preventDefault()
    if (!walletAddress) {
      alert('Silakan hubungkan wallet MetaMask terlebih dahulu.')
      return
    }
    if (!regHash || !regName || !regSerial || !regInstitution) {
      alert('Semua data form registrasi wajib diisi.')
      return
    }

    setIsRegistering(true)
    try {
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const contractAddress = '0x4cF1b118f6C3bF301E09b1BAac6b5Fa020A54b95'

      // ABI fleksibel sesuai input fungsi dari pengguna
      const abi = [
        `function ${regFunctionName}(bytes32 hash, string studentName, string serialNumber, string institution) public`,
        `function ${regFunctionName}(bytes32 hash, string studentName, string serialNumber, string major, string degree, string institution) public`,
        `function ${regFunctionName}(string hash, string studentName, string serialNumber, string institution) public`
      ]

      const contract = new ethers.Contract(contractAddress, abi, signer)

      alert('Transaksi terkirim ke MetaMask! Setujui pop-up MetaMask Anda...')
      
      let tx
      try {
        tx = await contract[regFunctionName](regHash, regName, regSerial, regInstitution)
      } catch (errA) {
        console.warn('Gagal dengan format 4-parameter, mencoba format 6-parameter...', errA)
        tx = await contract[regFunctionName](regHash, regName, regSerial, "Teknik", "Sarjana", regInstitution)
      }

      alert('Menunggu konfirmasi jaringan blockchain...')
      await tx.wait()
      alert('Selamat! Ijazah berhasil didaftarkan ke Blockchain secara nyata.')
      
      setRegHash('')
      setRegName('')
      setRegSerial('')
      setRegInstitution('')
    } catch (err) {
      console.error(err)
      alert(`Gagal mengirim transaksi: ${err.reason || err.message || err}`)
    } finally {
      setIsRegistering(false)
    }
  }

  // Real-time Blockchain updates for Footer and MetaMask listeners
  useEffect(() => {
    let provider = null
    let active = true

    async function initBlockchainInfo() {
      if (typeof window.ethereum !== 'undefined') {
        try {
          provider = new ethers.BrowserProvider(window.ethereum)
          
          // Get current network info
          const network = await provider.getNetwork()
          let name = network.name
          if (network.chainId === 11155111n) name = 'Sepolia Testnet'
          else if (network.chainId === 1n) name = 'Ethereum Mainnet'
          else if (network.chainId === 137n) name = 'Polygon Mainnet'
          else if (network.chainId === 5777n) name = 'Ganache / Local'
          else name = `Chain ID: ${network.chainId.toString()}`
          
          if (active) setNetworkName(name)

          // Get latest block
          const block = await provider.getBlockNumber()
          if (active) setBlockNumber(block)

          // Listen for new blocks
          provider.on('block', (newBlock) => {
            if (active) setBlockNumber(newBlock)
          })

          // Check if already connected
          const accounts = await provider.listAccounts()
          if (accounts.length > 0 && active) {
            setWalletAddress(accounts[0].address)
          }
        } catch (err) {
          console.warn('Gagal membaca info blockchain real-time:', err)
        }
      }
    }

    initBlockchainInfo()

    // Listen to network/account change
    if (typeof window.ethereum !== 'undefined') {
      const handleChainChanged = () => {
        window.location.reload()
      }
      const handleAccountsChanged = (accounts) => {
        if (accounts.length > 0) {
          setWalletAddress(accounts[0])
        } else {
          setWalletAddress(null)
        }
      }

      window.ethereum.on('chainChanged', handleChainChanged)
      window.ethereum.on('accountsChanged', handleAccountsChanged)

      return () => {
        active = false
        if (window.ethereum.removeListener) {
          window.ethereum.removeListener('chainChanged', handleChainChanged)
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
        }
      }
    }

    return () => {
      active = false
    }
  }, [])

  /** Request MetaMask wallet connection */
  const handleConnectWallet = useCallback(async () => {
    if (typeof window.ethereum === 'undefined') {
      alert('MetaMask tidak terdeteksi. Silakan install MetaMask terlebih dahulu.')
      return
    }

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      })
      if (accounts.length > 0) {
        setWalletAddress(accounts[0])
      }
    } catch (err) {
      console.error('Gagal connect MetaMask:', err)
    }
  }, [])

  /** Scroll to drop zone for new verification */
  const handleNewVerification = useCallback(() => {
    document.getElementById('drop-zone')?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  /** Render content based on activeTab */
  const renderContent = () => {
    switch (activeTab) {
      case 'verifikasi':
        return <VerificationPage />
      
      case 'riwayat':
        return (
          <div className="animate-fade-in">
            <header className="mb-10">
              <h2 className="text-headline-xl text-on-surface mb-2">Riwayat Verifikasi</h2>
              <p className="text-on-surface-variant text-body-md max-w-2xl">
                Daftar semua dokumen ijazah yang telah diperiksa keasliannya melalui node smart contract VeriChain.
              </p>
            </header>
            <RecentVerifications data={[]} />
          </div>
        )

      case 'institusi':
        return (
          <div className="animate-fade-in">
            <header className="mb-10">
              <h2 className="text-headline-xl text-on-surface mb-2">Institusi Terdaftar</h2>
              <p className="text-on-surface-variant text-body-md max-w-2xl">
                Daftar Universitas dan Lembaga Pendidikan Resmi yang tanda tangan digitalnya telah terintegrasi di smart contract VeriChain.
              </p>
            </header>
            
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-12 etheric-shadow text-center max-w-2xl mx-auto">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="material-symbols-outlined text-primary text-4xl font-light">school</span>
              </div>
              <h3 className="text-headline-lg font-bold mb-2">Belum Ada Institusi Terdaftar</h3>
              <p className="text-on-surface-variant text-body-md mb-6 max-w-md mx-auto">
                Belum ada institusi pendidikan terdaftar di Smart Contract pada alamat jaringan blockchain saat ini.
              </p>
              <div className="p-4 bg-surface-container-low rounded-xl text-xs text-outline border border-outline-variant/30 font-mono text-center inline-block max-w-full overflow-x-auto">
                Daftarkan institusi pertama melalui method <strong>registerInstitution(...)</strong> pada smart contract.
              </div>
            </div>
          </div>
        )

      case 'dokumen':
        return (
          <div className="animate-fade-in">
            <header className="mb-10">
              <h2 className="text-headline-xl text-on-surface mb-2">Dokumen Saya</h2>
              <p className="text-on-surface-variant text-body-md max-w-2xl">
                Akses cepat ke ijazah digital terenkripsi yang terikat langsung dengan wallet address Anda.
              </p>
            </header>
            
            {walletAddress ? (
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 etheric-shadow text-center max-w-xl mx-auto">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="material-symbols-outlined text-primary text-4xl font-light">wallet</span>
                </div>
                <h3 className="text-headline-lg font-bold mb-2">Wallet Terhubung</h3>
                <p className="text-code-mono text-primary bg-surface-variant px-4 py-2 rounded-lg inline-block mb-8 text-sm break-all">
                  {walletAddress}
                </p>
                <div className="border border-dashed border-outline-variant rounded-xl p-6 bg-surface-container-low text-on-surface-variant text-body-sm">
                  <span className="material-symbols-outlined text-3xl mb-2 text-outline">inbox</span>
                  <p>Tidak ada ijazah terbitan yang terikat dengan alamat wallet ini.</p>
                  <p className="text-xs text-outline mt-1">Silakan hubungi institusi penerbit ijazah untuk minting token ijazah ke wallet Anda.</p>
                </div>
              </div>
            ) : (
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 etheric-shadow text-center max-w-xl mx-auto">
                <div className="w-20 h-20 bg-error-container text-on-error-container rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="material-symbols-outlined text-4xl">account_balance_wallet</span>
                </div>
                <h3 className="text-headline-lg font-bold mb-2">Dompet Belum Terhubung</h3>
                <p className="text-on-surface-variant text-body-md mb-8">
                  Untuk melihat dokumen ijazah yang Anda miliki di blockchain, silakan hubungkan wallet MetaMask Anda terlebih dahulu.
                </p>
                <button
                  onClick={handleConnectWallet}
                  className="px-8 py-3.5 purple-gradient text-on-primary rounded-xl text-body-sm font-semibold flex items-center justify-center gap-2 mx-auto transition-all shadow-lg shadow-primary/20 cursor-pointer active:scale-95"
                >
                  <span className="material-symbols-outlined">link</span>
                  Hubungkan MetaMask
                </button>
              </div>
            )}
          </div>
        )

      case 'pengaturan':
        return (
          <div className="animate-fade-in">
            <header className="mb-10">
              <h2 className="text-headline-xl text-on-surface mb-2">Pengaturan Sistem</h2>
              <p className="text-on-surface-variant text-body-md max-w-2xl">
                Konfigurasi node blockchain, status RPC jaringan, dan manajemen kredensial dompet digital Anda.
              </p>
            </header>
            
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 etheric-shadow max-w-3xl space-y-8">
              {/* Wallet Section */}
              <div>
                <h3 className="text-headline-lg font-bold mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">account_balance_wallet</span>
                  Koneksi Dompet (MetaMask)
                </h3>
                {walletAddress ? (
                  <div className="flex justify-between items-center p-4 bg-surface-variant rounded-xl border border-outline-variant/30">
                    <div>
                      <p className="text-body-sm font-bold text-on-surface">Status: Terhubung</p>
                      <p className="text-code-mono text-primary text-xs mt-1 break-all">{walletAddress}</p>
                    </div>
                    <button
                      onClick={() => setWalletAddress(null)}
                      className="px-4 py-2 border border-error text-error hover:bg-error/5 rounded-lg text-body-sm transition-colors cursor-pointer"
                    >
                      Putuskan
                    </button>
                  </div>
                ) : (
                  <div className="p-4 bg-surface-container-low rounded-xl text-on-surface-variant text-body-sm flex justify-between items-center">
                    <span>MetaMask belum terhubung.</span>
                    <button
                      onClick={handleConnectWallet}
                      className="px-4 py-2 bg-primary text-on-primary rounded-lg text-body-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      Hubungkan
                    </button>
                  </div>
                )}
              </div>

              {/* Node RPC Info */}
              <div className="pt-6 border-t border-outline-variant/30">
                <h3 className="text-headline-lg font-bold mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">dns</span>
                  Konfigurasi Node Jaringan
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant/35">
                    <span className="text-xs text-outline font-bold uppercase">Provider RPC</span>
                    <p className="text-body-md font-bold mt-1 text-on-surface">VeriChain Testnet Node 1</p>
                    <p className="text-code-mono text-xs text-primary mt-1">https://rpc.testnet.verichain.id</p>
                  </div>
                  <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant/35">
                    <span className="text-xs text-outline font-bold uppercase">Smart Contract Address</span>
                    <p className="text-body-md font-bold mt-1 text-on-surface">VeriChainCertToken</p>
                    <p className="text-code-mono text-xs text-primary mt-1 break-all">0x4cF1b118f6C3bF301E09b1BAac6b5Fa020A54b95</p>
                  </div>
                </div>
              </div>

              {/* Write/Register Certificate Section */}
              <div className="pt-6 border-t border-outline-variant/30">
                <h3 className="text-headline-lg font-bold mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">app_registration</span>
                  Daftarkan Ijazah Baru (On-Chain)
                </h3>
                <form onSubmit={handleRegisterOnChain} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-outline font-bold uppercase block mb-1">Nama Fungsi Register di Contract</label>
                      <input
                        type="text"
                        value={regFunctionName}
                        onChange={(e) => setRegFunctionName(e.target.value)}
                        placeholder="contoh: addCertificate"
                        className="w-full p-3 bg-surface-container-low border border-outline-variant rounded-xl text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-xs text-outline font-bold uppercase block mb-1">Hash Dokumen (SHA-256 / bytes32)</label>
                      <input
                        type="text"
                        value={regHash}
                        onChange={(e) => setRegHash(e.target.value)}
                        placeholder="0x..."
                        className="w-full p-3 bg-surface-container-low border border-outline-variant rounded-xl text-code-mono text-xs focus:outline-none focus:ring-2 focus:ring-primary/20"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-xs text-outline font-bold uppercase block mb-1">Nama Pemilik Ijazah</label>
                      <input
                        type="text"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Nama Mahasiswa"
                        className="w-full p-3 bg-surface-container-low border border-outline-variant rounded-xl text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-xs text-outline font-bold uppercase block mb-1">Nomor Seri Ijazah</label>
                      <input
                        type="text"
                        value={regSerial}
                        onChange={(e) => setRegSerial(e.target.value)}
                        placeholder="VC-2023-XXXX"
                        className="w-full p-3 bg-surface-container-low border border-outline-variant rounded-xl text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-outline font-bold uppercase block mb-1">Nama Institusi (Universitas)</label>
                    <input
                      type="text"
                      value={regInstitution}
                      onChange={(e) => setRegInstitution(e.target.value)}
                      placeholder="Universitas Indonesia"
                      className="w-full p-3 bg-surface-container-low border border-outline-variant rounded-xl text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isRegistering}
                    className="w-full md:w-auto px-8 py-3 bg-primary text-on-primary font-semibold rounded-xl text-body-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[18px]">publish</span>
                    {isRegistering ? 'Memproses Transaksi...' : 'Daftarkan ke Blockchain'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )

      default:
        return <VerificationPage />
    }
  }

  return (
    <div className="min-h-screen bg-animated-gradient text-on-surface">
      {/* Floating Background Decorations */}
      <span className="material-symbols-outlined bg-decor-shield">verified_user</span>
      <span className="material-symbols-outlined bg-decor-certificate">school</span>

      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewVerification={handleNewVerification}
      />

      {/* Main Wrapper */}
      <div className="ml-64 flex flex-col min-h-screen relative z-10">
        <Header
          walletAddress={walletAddress}
          onConnectWallet={handleConnectWallet}
        />

        {/* Main Content */}
        <main className="flex-1 p-margin-desktop max-w-[1280px] mx-auto w-full">
          {renderContent()}
        </main>

        <Footer blockNumber={blockNumber} networkName={networkName} />
      </div>
    </div>
  )
}
