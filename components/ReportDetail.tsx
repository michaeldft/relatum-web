'use client'

import type { Service, ServiceOrder, Contract } from '@/lib/types'
import { serviceTypeLabel } from '@/lib/parser'
import DrillReportView from './reports/DrillReportView'

interface Props {
  service: Service
  order: ServiceOrder
  contract: Contract
  imageUrls: Record<string, string>
}

export default function ReportDetail({ service, order, contract, imageUrls }: Props) {
  const r = service.report as Record<string, unknown> | null
  if (!r) return <div className="p-8 text-gray-400">Relatório sem dados.</div>

  if (service.type === 'ServiceType.perfuracaoDirecional') {
    return <DrillReportView service={service} order={order} contract={contract} imageUrls={imageUrls} />
  }

  const imgUrl = (path: unknown) => {
    if (typeof path !== 'string' || !path) return null
    return imageUrls[path] ?? null
  }

  const findProf = (id: string | null) =>
    contract.professionals.find((p) => p.id === id)?.name ?? '-'

  return (
    <div className="p-8 max-w-3xl print:p-4">
      {/* Cabeçalho */}
      <div className="flex justify-between items-start mb-6 print:mb-4">
        <div>
          <p className="text-sm text-gray-500">
            {contract.contratoNumero} · AS {order.asNumeroDigits.padStart(3, '0')}
          </p>
          <h2 className="text-2xl font-bold text-blue-900">
            {serviceTypeLabel(service.type)}
          </h2>
          <p className="text-gray-500">
            Relatório {String(r.numeroRelatorio ?? '')}
            {r.data ? ` · ${String(r.data)}` : ''}
            {r.dataConclusao ? ` · ${String(r.dataConclusao)}` : ''}
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="print:hidden bg-blue-700 hover:bg-blue-600 text-white px-4 py-2 rounded text-sm"
        >
          🖨 Imprimir PDF
        </button>
      </div>

      {/* Logos */}
      <div className="flex gap-4 mb-6">
        {imgUrl(contract.logoContratantePath) && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imgUrl(contract.logoContratantePath)!} alt="Logo" className="h-12 object-contain" />
        )}
        {imgUrl(contract.logoContratadaPrincipalPath) && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imgUrl(contract.logoContratadaPrincipalPath)!} alt="Logo" className="h-12 object-contain" />
        )}
      </div>

      {/* Endereço */}
      <Section title="Endereço">
        <Fields
          data={[
            ['Logradouro', r.logradouro],
            ['Bairro', r.bairro],
            ['Cidade', r.cidade],
          ]}
        />
      </Section>

      {/* Campos específicos por tipo */}
      <ReportFields service={service} r={r} />

      {/* Fotos genéricas */}
      <PhotoGrid paths={r.fotosPaths as string[] | undefined} imgUrl={imgUrl} />
      <PhotoGrid paths={r.imagens as string[] | undefined} imgUrl={imgUrl} />
      {r.fotoPath && <SinglePhoto path={r.fotoPath as string} imgUrl={imgUrl} label="Foto" />}

      {/* Profissionais */}
      <Section title="Responsáveis Técnicos">
        <div className="grid grid-cols-2 gap-2">
          {[
            ['Eng. Mecânico', findProf(order.engenheiroMecanicoId)],
            ['Eng. Civil', findProf(order.engenheiroCivilId)],
            ['Inspetor de duto', findProf(order.inspetorDutoId)],
            ['Soldador', findProf(order.soldadorId)],
          ].map(([label, name]) =>
            name !== '-' ? (
              <div key={label as string} className="border rounded p-2">
                <p className="text-xs text-gray-500">{label as string}</p>
                <p className="font-medium">{name as string}</p>
              </div>
            ) : null
          )}
        </div>
      </Section>

      {r.anotacoes && (
        <Section title="Anotações">
          <p className="text-gray-700 whitespace-pre-wrap">{String(r.anotacoes)}</p>
        </Section>
      )}
      {r.anotacao && (
        <Section title="Anotações">
          <p className="text-gray-700 whitespace-pre-wrap">{String(r.anotacao)}</p>
        </Section>
      )}
    </div>
  )
}

function ReportFields({ service, r }: { service: Service; r: Record<string, unknown> }) {
  const type = service.type

  if (type === 'ServiceType.perfuracaoDirecional') {
    const linhas = r.linhas as Record<string, unknown>[] | undefined
    return (
      <>
        <Section title="Dados da Perfuração">
          <Fields
            data={[
              ['Sentido', r.sentido],
              ['Estaca inicial', r.inicio],
              ['Estaca final', r.fim],
              ['Comprimento', r.comprimento ? `${r.comprimento} m` : null],
              ['Tubo', r.duto],
              ['Comp. haste', r.comprimentoHaste ? `${r.comprimentoHaste} m` : null],
              ['Navegador', r.navegador],
              ['Operador', r.operador],
              ['Fabricante', r.fabricantePerfuratriz],
              ['Modelo', r.modeloPerfuratriz],
              ['Contratada perf.', r.contratadaSecundaria],
            ]}
          />
          {r.alargadorSim && (
            <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm">
              <span className="font-medium">Alargador:</span> {String(r.alargadorTipo ?? '')} · Ø {String(r.alargadorDiametro ?? '')}
            </div>
          )}
        </Section>
        {linhas && linhas.length > 0 && (
          <Section title={`Tabela de Hastes (${linhas.length})`}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-blue-50 text-blue-900">
                    {['Haste', 'Comp.', 'Pitch', 'Prof.', 'Afastamento'].map((h) => (
                      <th key={h} className="border px-2 py-1 text-left">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {linhas.map((l, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="border px-2 py-1">{String(l.haste ?? '')}</td>
                      <td className="border px-2 py-1">{String(l.comprimento ?? '')}</td>
                      <td className="border px-2 py-1">{String(l.pitch ?? '')}</td>
                      <td className="border px-2 py-1">{String(l.profundidade ?? '')}</td>
                      <td className="border px-2 py-1">{String(l.afastamento ?? '')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        )}
      </>
    )
  }

  if (type === 'ServiceType.soldagem') {
    const soldas = r.soldas as Record<string, unknown>[] | undefined
    return (
      <>
        <Section title="Ponto de Montagem">
          <Fields
            data={[
              ['Estaca', r.estacaReferencia ? `E${r.estacaReferencia}+${r.offsetReferencia}` : null],
            ]}
          />
        </Section>
        {soldas && soldas.length > 0 && (
          <Section title={`Soldas (${soldas.length})`}>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-blue-50 text-blue-900">
                    {['Fabricante', 'Tipo', 'DN', 'SDR', 'Tensão V', 'Tempo s', 'Lote', 'Série', 'Data/Hora', 'Lat', 'Long'].map((h) => (
                      <th key={h} className="border px-2 py-1 text-left whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {soldas.map((s, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="border px-2 py-1">{String(s.fabricante ?? '')}</td>
                      <td className="border px-2 py-1">{String(s.tipoConexao ?? '')}</td>
                      <td className="border px-2 py-1">{String(s.diametroNominal ?? '')}</td>
                      <td className="border px-2 py-1">{String(s.sdr ?? '')}</td>
                      <td className="border px-2 py-1">{String(s.tensaoFusaoV ?? '')}</td>
                      <td className="border px-2 py-1">{String(s.tempoFusaoS ?? '')}</td>
                      <td className="border px-2 py-1">{String(s.lote ?? '')}</td>
                      <td className="border px-2 py-1">{String(s.numeroSerie ?? '')}</td>
                      <td className="border px-2 py-1 whitespace-nowrap">{String(s.dataHora ?? '')}</td>
                      <td className="border px-2 py-1">{String(s.latitude ?? '')}</td>
                      <td className="border px-2 py-1">{String(s.longitude ?? '')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        )}
      </>
    )
  }

  if (type === 'ServiceType.abaixamento') {
    return (
      <Section title="Dados do Abaixamento">
        <Fields
          data={[
            ['Tubo', r.diametroTubo],
            ['Estaca inicial', r.estacaInicial],
            ['Estaca final', r.estacaFinal],
            ['Comprimento', r.comprimentoTrecho],
          ]}
        />
      </Section>
    )
  }

  // Demais tipos: exibe todos os campos string como tabela genérica
  return (
    <Section title="Dados">
      <Fields
        data={Object.entries(r)
          .filter(([k]) => !['id', 'serviceOrderId', 'fotosPaths', 'imagens', 'soldas', 'linhas'].includes(k))
          .map(([k, v]) => [k, typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' ? v : null])}
      />
    </Section>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">{title}</h3>
      <div className="bg-white border rounded-xl p-4">{children}</div>
    </div>
  )
}

function Fields({ data }: { data: [unknown, unknown][] }) {
  const visible = data.filter(([, v]) => v !== null && v !== undefined && v !== '' && v !== false)
  if (visible.length === 0) return <p className="text-gray-400 text-sm">—</p>
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
      {visible.map(([label, value]) => (
        <div key={String(label)}>
          <dt className="text-gray-500 text-xs">{String(label)}</dt>
          <dd className="font-medium">{String(value)}</dd>
        </div>
      ))}
    </dl>
  )
}

function PhotoGrid({ paths, imgUrl }: { paths?: string[]; imgUrl: (p: unknown) => string | null }) {
  if (!paths || paths.length === 0) return null
  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">Fotos</h3>
      <div className="grid grid-cols-3 gap-2">
        {paths.map((p, i) => {
          const url = imgUrl(p)
          return url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={url} alt={`Foto ${i + 1}`} className="rounded-lg object-cover aspect-square w-full" />
          ) : null
        })}
      </div>
    </div>
  )
}

function SinglePhoto({ path, imgUrl, label }: { path: string; imgUrl: (p: unknown) => string | null; label: string }) {
  const url = imgUrl(path)
  if (!url) return null
  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">{label}</h3>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={label} className="rounded-lg max-h-64 object-contain" />
    </div>
  )
}
