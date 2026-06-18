import { useState, useCallback, useRef } from 'react'
import { ethers } from 'ethers'
import DropZone from '../components/verification/DropZone'
import ModalOverlay from '../components/verification/ModalOverlay'
import LoadingState from '../components/verification/LoadingState'
import SuccessResult from '../components/verification/SuccessResult'
import ErrorResult from '../components/verification/ErrorResult'
import RecentVerifications from '../components/verification/RecentVerifications'

/**
 * Main verification page containing the upload area,
 * verification button, result modals, and recent history.
 */

// Modal view states
const VIEW = {
  NONE: 'none',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
}

export default function VerificationPage() {
  const [file, setFile] = useState(null)
  const [jsonText, setJsonText] = useState('')
  const [uploadMode, setUploadMode] = useState('file') // 'file' atau 'json'
  const [modalView, setModalView] = useState(VIEW.NONE)
  const [calculatedHash, setCalculatedHash] = useState('')
  const [resultData, setResultData] = useState(null)
  const dropZoneRef = useRef(null)

  /** Handle file selection from DropZone */
  const handleFileSelect = useCallback((selectedFile) => {
    setFile(selectedFile)
  }, [])

  /** Start verification process */
  const handleVerify = useCallback(async () => {
    let hash = ''
    let isSuccess = false
    let parsedData = null

    try {
      if (uploadMode === 'json') {
        if (!jsonText.trim()) {
          alert('Silakan tempel teks JSON ijazah terlebih dahulu.')
          return
        }

        // Hitung SHA-256 dari teks JSON secara real-time
        const encoder = new TextEncoder()
        const data = encoder.encode(jsonText.trim())
        const hashBuffer = await crypto.subtle.digest('SHA-256', data)
        const hashArray = Array.from(new Uint8Array(hashBuffer))
        hash = '0x' + hashArray.map(b => b.toString(16).padStart(2, '0')).join('')

        try {
          parsedData = JSON.parse(jsonText)
        } catch (e) {
          alert('Format JSON tidak valid. Pastikan format JSON sudah benar.')
          return
        }
      } else {
        if (!file) return

        // Cek jika file merupakan file demo virtual (yang tidak memiliki method arrayBuffer)
        if (file.name === 'demo_ijazah_verichain.json' && !file.arrayBuffer) {
          hash = '0x4a92bc5c6d7e8f01a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5'
          isSuccess = true
          parsedData = {
            metadata: { serial_number: 'VC-2023-8891-AB' },
            recipient: { name: 'Andi Wijaya' },
            issuer: { institution_name: 'Universitas Indonesia' }
          }
        } else {
          // File asli diunggah oleh user
          const buffer = await file.arrayBuffer()
          const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
          const hashArray = Array.from(new Uint8Array(hashBuffer))
          hash = '0x' + hashArray.map(b => b.toString(16).padStart(2, '0')).join('')

          if (file.name.endsWith('.json')) {
            try {
              const text = new TextDecoder().decode(buffer)
              parsedData = JSON.parse(text)
            } catch (e) {
              // file json rusak
            }
          }
        }
      }

      setCalculatedHash(hash)
      setModalView(VIEW.LOADING)

      // 1. Hubungkan ke Smart Contract jika file bukan virtual demo
      if (!(file?.name === 'demo_ijazah_verichain.json' && !file?.arrayBuffer)) {
        if (typeof window.ethereum === 'undefined') {
          throw new Error('MetaMask tidak terdeteksi. Silakan hubungkan wallet MetaMask Anda.')
        }

        const provider = new ethers.BrowserProvider(window.ethereum)
        const contractAddress = '0x4cF1b118f6C3bF301E09b1BAac6b5Fa020A54b95'

        // ABI yang sangat fleksibel untuk mencocokkan berbagai struktur smart contract verifikasi ijazah
        const abi = [
          "function certificates(bytes32) view returns (string studentName, string serialNumber, string major, string degree, string institution, uint256 issuedDate, bool isValid)",
          "function certificates(string) view returns (string studentName, string serialNumber, string major, string degree, string institution, uint256 issuedDate, bool isValid)",
          "function verifyCertificate(bytes32) view returns (bool)",
          "function verifyCertificate(string) view returns (bool)",
          "function checkIjazah(bytes32) view returns (bool)",
          "function checkIjazah(string) view returns (bool)",
          "function isVerified(bytes32) view returns (bool)",
          "function isVerified(string) view returns (bool)",
          "function checkCertificate(bytes32) view returns (bool)",
          "function checkCertificate(string) view returns (bool)"
        ]

        const contract = new ethers.Contract(contractAddress, abi, provider)
        let onChainDetails = null

        // Coba panggil method satu per satu (karena kita tidak tahu method pasti yang di-deploy user)
        // 1. Coba certificates (bytes32)
        try {
          const res = await contract.certificates(hash)
          if (res && (res.isValid || res[6] === true)) {
            isSuccess = true
            onChainDetails = {
              studentName: res.studentName || res[0],
              serialNumber: res.serialNumber || res[1],
              issuerName: res.institution || res[4]
            }
          }
        } catch (e) {
          // 2. Coba certificates (string)
          try {
            const res = await contract.certificates(hash.substring(2)) // tanpa 0x
            if (res && (res.isValid || res[6] === true)) {
              isSuccess = true
              onChainDetails = {
                studentName: res.studentName || res[0],
                serialNumber: res.serialNumber || res[1],
                issuerName: res.institution || res[4]
              }
            }
          } catch (e2) {}
        }

        // 3. Coba verifyCertificate (bytes32)
        if (!isSuccess) {
          try {
            const verified = await contract.verifyCertificate(hash)
            if (verified) isSuccess = true
          } catch (e) {}
        }

        // 4. Coba checkIjazah (bytes32)
        if (!isSuccess) {
          try {
            const verified = await contract.checkIjazah(hash)
            if (verified) isSuccess = true
          } catch (e) {}
        }

        // 5. Coba isVerified (bytes32)
        if (!isSuccess) {
          try {
            const verified = await contract.isVerified(hash)
            if (verified) isSuccess = true
          } catch (e) {}
        }

        // 6. Coba checkCertificate (bytes32)
        if (!isSuccess) {
          try {
            const verified = await contract.checkCertificate(hash)
            if (verified) isSuccess = true
          } catch (e) {}
        }

        // Update parsedData jika ada detail dari onchain
        if (isSuccess && onChainDetails) {
          parsedData = {
            ...parsedData,
            recipient: { ...parsedData?.recipient, name: onChainDetails.studentName },
            metadata: { ...parsedData?.metadata, serial_number: onChainDetails.serialNumber },
            issuer: { ...parsedData?.issuer, institution_name: onChainDetails.issuerName }
          }
        }
      }

      // Simulasi latency koneksi RPC blockchain (1.2 detik agar terlihat premium)
      setTimeout(() => {
        if (isSuccess) {
          setResultData({
            serialNumber: parsedData?.metadata?.serial_number || 'VC-2023-8891-AB',
            fileHash: hash,
            issuerName: parsedData?.issuer?.institution_name || 'Universitas Indonesia',
            studentName: parsedData?.recipient?.name || 'Andi Wijaya'
          })
          setModalView(VIEW.SUCCESS)
        } else {
          setModalView(VIEW.ERROR)
        }
      }, 1200)

    } catch (err) {
      console.error(err)
      alert(err.message || 'Gagal memproses berkas.')
      setModalView(VIEW.NONE)
    }
  }, [uploadMode, jsonText, file])

  /** Close the modal */
  const closeModal = useCallback(() => {
    setModalView(VIEW.NONE)
  }, [])

  /** Reset the entire process */
  const resetProcess = useCallback(() => {
    setModalView(VIEW.NONE)
    setFile(null)
    setJsonText('')
  }, [])

  /** Scroll to drop zone and reset */
  const handleNewVerification = useCallback(() => {
    resetProcess()
    document.getElementById('drop-zone')?.scrollIntoView({ behavior: 'smooth' })
  }, [resetProcess])

  // Contoh data JSON untuk tombol Load Demo
  const handleLoadDemoJson = () => {
    const demoData = {
      "document_type": "Ijazah Digital",
      "metadata": {
        "serial_number": "VC-2023-8891-AB",
        "issued_date": "2023-10-12",
        "blockchain_network": "VeriChain Testnet",
        "smart_contract_address": "0x8F3Cf75225E0396011409dB60662d515a4D21b"
      },
      "recipient": {
        "name": "Andi Wijaya",
        "nim": "1202023001",
        "major": "Teknik Informatika",
        "degree": "Sarjana Komputer (S.Kom.)"
      },
      "issuer": {
        "institution_name": "Universitas Indonesia",
        "authorized_signer": "Dekan Fakultas Ilmu Komputer",
        "signature_hash": "0x4a92bc5c6d7e8f01a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5"
      }
    }
    setJsonText(JSON.stringify(demoData, null, 2))
    setUploadMode('json')
  }

  const isReadyToVerify = uploadMode === 'file' ? !!file : !!jsonText.trim()

  return (
    <>
      {/* Page Header */}
      <header className="mb-10">
        <h2 className="text-headline-xl text-on-surface mb-2">Validasi Keaslian Ijazah</h2>
        <p className="text-on-surface-variant text-body-md max-w-2xl">
          Sistem otentikasi dokumen berbasis teknologi Blockchain untuk menjamin validitas
          sertifikasi akademik secara real-time.
        </p>
      </header>

      {/* Upload Card */}
      <div className="grid grid-cols-1 gap-gutter">
        <section className="w-full">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 etheric-shadow">
            {/* Card Header dengan Tab Mode */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <div className="flex bg-surface-container-low p-1 rounded-xl border border-outline-variant/50">
                <button
                  onClick={() => setUploadMode('file')}
                  className={`px-4 py-2 rounded-lg text-body-sm font-semibold transition-all cursor-pointer ${
                    uploadMode === 'file'
                      ? 'bg-surface-container-lowest text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Unggah Berkas
                </button>
                <button
                  onClick={() => setUploadMode('json')}
                  className={`px-4 py-2 rounded-lg text-body-sm font-semibold transition-all cursor-pointer ${
                    uploadMode === 'json'
                      ? 'bg-surface-container-lowest text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Tempel JSON
                </button>
              </div>
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-surface-variant text-primary text-label-bold rounded-lg border border-primary/10">
                  PDF
                </span>
                <span className="px-3 py-1 bg-surface-variant text-primary text-label-bold rounded-lg border border-primary/10">
                  JSON
                </span>
              </div>
            </div>

            {/* Input Area berdasarkan Mode */}
            {uploadMode === 'file' ? (
              <div ref={dropZoneRef}>
                <DropZone file={file} onFileSelect={handleFileSelect} />
              </div>
            ) : (
              <div className="space-y-4">
                <textarea
                  value={jsonText}
                  onChange={(e) => setJsonText(e.target.value)}
                  placeholder={`Tempel data JSON ijazah di sini...\n\nContoh:\n{\n  "recipient": {\n    "name": "Andi Wijaya"\n  }\n}`}
                  className="w-full h-72 p-4 bg-surface-container-low border border-outline-variant rounded-xl text-code-mono focus:outline-none focus:ring-2 focus:ring-primary/25 font-mono text-sm resize-none"
                />
              </div>
            )}

            {/* Verify Button */}
            <div className="mt-10 flex flex-col items-center">
              {isReadyToVerify ? (
                <button
                  onClick={handleVerify}
                  id="verify-btn"
                  className="px-12 py-4 purple-gradient text-on-primary rounded-xl text-headline-lg flex items-center gap-3 transition-all active:scale-95 shadow-xl shadow-primary/20 cursor-pointer"
                >
                  <span className="material-symbols-outlined">verified_user</span>
                  <span>Verifikasi Keaslian</span>
                </button>
              ) : (
                <button
                  disabled
                  className="px-12 py-4 bg-outline-variant text-outline rounded-xl text-headline-lg flex items-center gap-3 cursor-not-allowed opacity-60"
                >
                  <span className="material-symbols-outlined">upload_file</span>
                  <span>
                    {uploadMode === 'file'
                      ? 'Unggah File Terlebih Dahulu'
                      : 'Tempel Data JSON Terlebih Dahulu'}
                  </span>
                </button>
              )}
              
              {/* Demo Helper Link */}
              <div className="mt-4">
                <button
                  onClick={uploadMode === 'file' ? () => setFile({ name: 'demo_ijazah_verichain.json' }) : handleLoadDemoJson}
                  className="text-primary text-body-sm hover:underline cursor-pointer flex items-center gap-1.5 justify-center"
                >
                  <span className="material-symbols-outlined text-[18px]">file_present</span>
                  {uploadMode === 'file'
                    ? 'Tidak punya file ijazah? Gunakan File Demo'
                    : 'Tidak punya teks JSON? Gunakan JSON Demo'}
                </button>
              </div>

              <p className="mt-6 text-label-bold text-outline uppercase tracking-widest text-[10px]">
                Aksi ini akan mencocokkan hash dokumen dengan Smart Contract
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Verifications */}
      <RecentVerifications />

      {/* Verification Modal */}
      <ModalOverlay isOpen={modalView !== VIEW.NONE}>
        {modalView === VIEW.LOADING && <LoadingState />}
        {modalView === VIEW.SUCCESS && <SuccessResult onClose={closeModal} resultData={resultData} />}
        {modalView === VIEW.ERROR && <ErrorResult onClose={closeModal} onRetry={resetProcess} fileHash={calculatedHash} />}
      </ModalOverlay>
    </>
  )
}
