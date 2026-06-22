'use client'

import { useState, useCallback } from 'react'
import { parseZip } from '@/lib/parser'
import type { ExportPackage } from '@/lib/types'
import Dashboard from '@/components/Dashboard'

export default function Home() {
  const [pkg, setPkg] = useState<ExportPackage | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFile = useCallback(async (file: File) => {
    setLoading(true)
    setError(null)
    try {
      const result = await parseZip(file)
      setPkg(result)
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  if (pkg) return <Dashboard pkg={pkg} onReset={() => setPkg(null)} />

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-blue-900">Relatum</h1>
        <p className="text-gray-500 mt-1">Dashboard de relatórios de campo</p>
      </div>

      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className="border-2 border-dashed border-blue-300 rounded-2xl p-16 flex flex-col items-center gap-4 bg-white hover:border-blue-500 transition cursor-pointer w-full max-w-md"
        onClick={() => document.getElementById('fileInput')?.click()}
      >
        <svg className="w-16 h-16 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M12 16v-8m0 0-3 3m3-3 3 3M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1" />
        </svg>
        <p className="text-gray-600 text-center">
          Arraste o arquivo <span className="font-semibold">.zip</span> exportado pelo app<br />
          ou clique para selecionar
        </p>
        <input
          id="fileInput"
          type="file"
          accept=".zip"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFile(file)
          }}
        />
      </div>

      {loading && (
        <p className="mt-6 text-blue-600 animate-pulse">Carregando pacote…</p>
      )}
      {error && (
        <p className="mt-6 text-red-600 bg-red-50 px-4 py-2 rounded">{error}</p>
      )}
    </main>
  )
}
