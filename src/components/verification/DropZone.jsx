import { useRef, useState, useCallback } from 'react'

/**
 * Drop zone for uploading certificate files (PDF / JSON).
 * Supports click-to-upload and drag-and-drop.
 */
export default function DropZone({ file, onFileSelect }) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleDragEnter = useCallback((e) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault()
      setIsDragging(false)
      const droppedFiles = e.dataTransfer.files
      if (droppedFiles.length > 0) {
        onFileSelect(droppedFiles[0])
      }
    },
    [onFileSelect],
  )

  const handleInputChange = useCallback(
    (e) => {
      if (e.target.files.length > 0) {
        onFileSelect(e.target.files[0])
      }
    },
    [onFileSelect],
  )

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      id="drop-zone"
      className={`border-2 border-dashed rounded-xl h-72 flex flex-col items-center justify-center transition-all cursor-pointer group ${
        isDragging
          ? 'border-primary bg-primary/5 border-2'
          : 'border-outline-variant bg-surface-container-low hover:border-primary/50'
      }`}
    >
      <div className="w-20 h-20 bg-surface-variant rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
        <span className="material-symbols-outlined text-primary text-5xl">upload_file</span>
      </div>

      {file ? (
        <p className="text-headline-lg text-primary font-bold">{`File Siap: ${file.name}`}</p>
      ) : (
        <>
          <p className="text-headline-lg text-on-surface mb-2">Seret &amp; Lepas File di Sini</p>
          <p className="text-on-surface-variant text-body-sm">
            Mendukung format ijazah digital terenkripsi (.pdf, .json)
          </p>
        </>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.json"
        className="hidden"
        id="file-input"
        onChange={handleInputChange}
      />
    </div>
  )
}
