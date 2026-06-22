'use client'

import { useState, useEffect } from 'react'
import type { Contract, ServiceOrder, Service } from '@/lib/types'

interface AsBuilt {
  estacaInicial: string
  estacaFinal: string
}

interface Props {
  service: Service
  order: ServiceOrder
  contract: Contract
  imageUrls: Record<string, string>
}

export default function DrillReportView({ service, order, contract, imageUrls }: Props) {
  const r = service.report as Record<string, unknown>

  const storageKey = `asbuilt_drill_${service.id}`
  const [asBuilt, setAsBuilt] = useState<AsBuilt>({ estacaInicial: '', estacaFinal: '' })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      if (raw) setAsBuilt(JSON.parse(raw))
    } catch { /* nada */ }
  }, [storageKey])

  function handleAsBuilt(field: keyof AsBuilt, value: string) {
    setSaved(false)
    setAsBuilt(prev => ({ ...prev, [field]: value }))
  }

  function salvar() {
    localStorage.setItem(storageKey, JSON.stringify(asBuilt))
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const findProf = (titleFilter: string) => {
    // tenta pelo id salvo na OS
    const idMap: Record<string, string | null | undefined> = {
      'Engenheiro Mecânico': order.engenheiroMecanicoId,
      'Inspetor de duto':    order.inspetorDutoId,
    }
    const id = idMap[titleFilter]
    if (id) {
      const p = contract.professionals.find(p => p.id === id)
      if (p) return p.name
    }
    return '-'
  }

  const imgUrl = (path: unknown): string | null => {
    if (typeof path !== 'string' || !path) return null
    return imageUrls[path] ?? null
  }

  const linhas = (r.linhas ?? []) as Record<string, unknown>[]

  function fmtComprimentoHaste(v: unknown) {
    const s = String(v ?? '').trim()
    if (!s) return '-'
    return s.endsWith('m') ? s : `${s}m`
  }

  function fmtAfastamento(v: unknown) {
    const s = String(v ?? '').trim()
    const up = s.toUpperCase()
    if (up === 'N/A') return 'N/A'
    if (!s) return '-'
    if (s.includes('-')) {
      const parts = s.split('-')
      return `${parts[0].trim()}m - ${parts[1].trim()}`
    }
    return `${s}m`
  }

  // Mesma fórmula do app: estaca × 20 + offset
  function stakeToMeters(raw: string): number | null {
    if (!raw || !raw.trim()) return null
    // Aceita "E005 + 10m", "E005 + 10,0m", "E05+10,0" etc.
    const s = raw.replace(/[Ee]/g, '').replace(/m/gi, '').trim()
    const parts = s.split(/\+/)
    if (parts.length < 2) return null
    const estaca = parseInt(parts[0].trim(), 10)
    const offset = parseFloat(parts[1].trim().replace(',', '.'))
    if (isNaN(estaca) || isNaN(offset)) return null
    return estaca * 20 + offset
  }

  function comprimentoCorrigido(): string | null {
    const ini = stakeToMeters(asBuilt.estacaInicial)
    const fim = stakeToMeters(asBuilt.estacaFinal)
    if (ini === null || fim === null) return null
    const comp = Math.abs(fim - ini)
    // Uma casa decimal, vírgula como separador
    return comp.toFixed(1).replace('.', ',')
  }

  function fmtSentido(v: unknown) {
    if (v === 'fluxo') return 'Fluxo'
    if (v === 'contra-fluxo') return 'Contra fluxo'
    return '-'
  }

  function endereco() {
    const p1 = [r.logradouro, r.numero].map(v => String(v ?? '').trim()).filter(Boolean).join(', ')
    const p2 = [r.bairro, r.cidade].map(v => String(v ?? '').trim()).filter(Boolean).join(' - ')
    if (!p1 && !p2) return '-'
    if (!p2) return p1
    if (!p1) return p2
    return `${p1} - ${p2}`
  }

  // linha AS e nº relatório no cabeçalho
  const asDigits = order.asNumeroDigits.replace(/\D/g, '')
  const asFmt = asDigits ? `AS ${asDigits.padStart(3, '0')}` : 'AS ---'
  const relFmt = String(r.numeroRelatorio ?? '').trim()
  const subline = [asFmt, relFmt ? `Relatório ${relFmt}` : ''].filter(Boolean).join(' - ')

  return (
    <>
      {/* ── Barra de ação (não imprime) ── */}
      <div className="print:hidden flex items-center gap-3 px-8 py-3 border-b bg-gray-50 sticky top-0 z-10">
        <button
          onClick={() => window.print()}
          className="bg-blue-700 hover:bg-blue-600 text-white px-5 py-2 rounded text-sm font-medium"
        >
          🖨 Imprimir / Salvar PDF
        </button>
        <button
          onClick={salvar}
          className="bg-green-700 hover:bg-green-600 text-white px-5 py-2 rounded text-sm font-medium"
        >
          💾 Salvar As Built
        </button>
        {saved && <span className="text-green-700 text-sm font-medium">✓ Salvo</span>}
      </div>

      {/* ── Documento — simula A4 ── */}
      <div className="px-8 py-6 max-w-3xl mx-auto print:max-w-none print:px-0 print:py-0 print:mx-0">

        {/* CABEÇALHO */}
        <div className="mb-1">
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm font-bold leading-snug" style={{ maxWidth: '60%' }}>
              RELATÓRIO DE PERFURAÇÃO DIRECIONAL
            </p>
            <div className="flex gap-3 items-center">
              {imgUrl(contract.logoContratantePath) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imgUrl(contract.logoContratantePath)!} alt="" className="h-11 max-w-[90px] object-contain" />
              )}
              {imgUrl(contract.logoContratadaPrincipalPath) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imgUrl(contract.logoContratadaPrincipalPath)!} alt="" className="h-11 max-w-[90px] object-contain" />
              )}
              {imgUrl(r.logoContratadaPerfuracaoPath) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imgUrl(r.logoContratadaPerfuracaoPath)!} alt="" className="h-11 max-w-[90px] object-contain" />
              )}
            </div>
          </div>
          <p className="text-xs font-bold mt-1">{subline}</p>
          <hr className="my-2 border-gray-400" />
        </div>

        {/* CONTRATO */}
        <Sec title="CONTRATO" />
        <KV label="Contratante:" value={contract.contratante} />
        <KV label="Contratada principal:" value={contract.contratadaPrincipal} />
        <KV label="Contrato:" value={String(r.contrato ?? contract.contratoNumero ?? '')} />
        <Spacer />

        {/* RESPONSÁVEIS TÉCNICOS */}
        <Sec title="RESPONSÁVEIS TÉCNICOS" />
        <KV label="Engenheiro Mecânico:" value={findProf('Engenheiro Mecânico')} />
        <KV label="Inspetor de duto:"    value={findProf('Inspetor de duto')} />
        <Spacer />

        {/* DADOS GERAIS */}
        <Sec title="DADOS GERAIS" />
        <KV label="Data:"                      value={String(r.data ?? '')} />
        <KV label="Comprimento da haste:"      value={fmtComprimentoHaste(r.comprimentoHaste)} />
        <KV label="Tubo:"                      value={String(r.duto ?? '')} />
        <KV label="Navegador:"                 value={String(r.navegador ?? '')} />
        <KV label="Operador:"                  value={String(r.operador ?? '')} />
        <KV label="Fabricante da perfuratriz:" value={String(r.fabricantePerfuratriz ?? '')} />
        <KV label="Modelo da perfuratriz:"     value={String(r.modeloPerfuratriz ?? '')} />
        <Spacer />

        {/* PERFURAÇÃO */}
        <Sec title="PERFURAÇÃO" />
        <KV label="Endereço do relatório:"  value={endereco()} />
        <KV label="Contratada perfuração:" value={String(r.contratadaSecundaria ?? '')} />
        <Spacer />

        {/* TABELA DE HASTES */}
        {linhas.length > 0 && (
          <>
            <Sec title="Tabela - Log de hastes" />
            <table className="w-full text-xs border-collapse mb-3">
              <thead>
                <tr className="bg-gray-300">
                  {[
                    { label: 'Haste',              w: 42 },
                    { label: 'Comprimento (m)',     w: 85 },
                    { label: 'Pitch',               w: 42 },
                    { label: 'Profundidade (m)',    w: 85 },
                    { label: 'Afastamento (m)',     w: 85 },
                  ].map(col => (
                    <th key={col.label}
                      className="text-center font-bold py-1 px-1 border border-gray-400"
                      style={{ width: col.w }}>
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {linhas.map((l, i) => (
                  <tr key={i} className="border-b border-gray-200">
                    <td className="text-center py-0.5 px-1">{String(l.haste ?? '')}</td>
                    <td className="text-center py-0.5 px-1">{String(l.comprimento ?? '')}</td>
                    <td className="text-center py-0.5 px-1">{String(l.pitch ?? '')}</td>
                    <td className="text-center py-0.5 px-1">{String(l.profundidade ?? '') || '-'}</td>
                    <td className="text-center py-0.5 px-1">{fmtAfastamento(l.afastamento)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* ALARGADOR */}
        <Sec title="Alargador" />
        <KV label="Alargador:" value={r.alargadorSim ? 'Sim' : 'Não'} />
        {r.alargadorSim && (
          <>
            <KV label="Tipo:"     value={String(r.alargadorTipo ?? '')} />
            <KV label="Diâmetro:" value={String(r.alargadorDiametro ?? '')} />
          </>
        )}
        <Spacer />

        {/* DADOS FINAIS */}
        <Sec title="Dados Finais" />
        <KV label="Sentido do fluxo:"      value={fmtSentido(r.sentido)} />

        {/* Estaca inicial — campo + as built */}
        <div className="flex items-start mb-0.5 text-xs">
          <span className="font-bold shrink-0" style={{ width: 145 }}>Estaca inicial:</span>
          <span className="flex-1">{String(r.inicio ?? '') || '-'}</span>
          <AsBuiltInline
            value={asBuilt.estacaInicial}
            onChange={v => handleAsBuilt('estacaInicial', v)}
          />
        </div>
        {asBuilt.estacaInicial && (
          <div className="flex items-start mb-0.5 text-xs">
            <span className="font-bold shrink-0 text-blue-700" style={{ width: 145 }}>Estaca inicial (As Built):</span>
            <span className="flex-1 text-blue-700">{asBuilt.estacaInicial}</span>
          </div>
        )}

        {/* Estaca final — campo + as built */}
        <div className="flex items-start mb-0.5 text-xs">
          <span className="font-bold shrink-0" style={{ width: 145 }}>Estaca final:</span>
          <span className="flex-1">{String(r.fim ?? '') || '-'}</span>
          <AsBuiltInline
            value={asBuilt.estacaFinal}
            onChange={v => handleAsBuilt('estacaFinal', v)}
          />
        </div>
        {asBuilt.estacaFinal && (
          <div className="flex items-start mb-0.5 text-xs">
            <span className="font-bold shrink-0 text-blue-700" style={{ width: 145 }}>Estaca final (As Built):</span>
            <span className="flex-1 text-blue-700">{asBuilt.estacaFinal}</span>
          </div>
        )}

        <KV label="Comprimento calculado:" value={String(r.comprimento ?? '')} />
        {comprimentoCorrigido() && (
          <div className="flex items-start mb-0.5 text-xs">
            <span className="font-bold shrink-0 text-blue-700" style={{ width: 145 }}>Comprimento calculado corrigido:</span>
            <span className="flex-1 text-blue-700">{comprimentoCorrigido()} m</span>
          </div>
        )}
        <Spacer />

        {/* OBSERVAÇÕES */}
        <Sec title="Observações" />
        <p className="text-xs mb-3">
          {String(r.observacoes ?? '').trim() || 'Nenhuma observação inserida'}
        </p>

        {/* CROQUI */}
        <Sec title="Croqui" />
        {imgUrl(r.croquiPath) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imgUrl(r.croquiPath)!} alt="Croqui" className="max-w-full max-h-[520px] object-contain" />
        ) : (
          <p className="text-xs text-gray-500">Nenhum croqui anexado.</p>
        )}

      </div>
    </>
  )
}

/* ── Sub-componentes internos ── */

function Sec({ title }: { title: string }) {
  return (
    <p className="text-xs font-bold mt-3 mb-1">{title}</p>
  )
}

function KV({ label, value }: { label: string; value: string }) {
  const display = value.trim() === '' ? '-' : value
  return (
    <div className="flex items-start mb-0.5 text-xs">
      <span className="font-bold shrink-0" style={{ width: 145 }}>{label}</span>
      <span className="flex-1">{display}</span>
    </div>
  )
}

function Spacer() {
  return <div className="h-2" />
}

function AsBuiltInline({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-1 ml-4 print:hidden shrink-0">
      <span className="text-blue-600 font-medium whitespace-nowrap">As Built:</span>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="—"
        className="border border-blue-300 rounded px-2 py-0.5 text-xs font-mono w-32 focus:outline-none focus:ring-1 focus:ring-blue-400"
      />
    </div>
  )
}
