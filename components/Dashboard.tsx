'use client'

import { useState } from 'react'
import type { ExportPackage, Contract, ServiceOrder, Service } from '@/lib/types'
import { serviceTypeLabel, exportCSV } from '@/lib/parser'
import ReportDetail from './ReportDetail'

interface Props {
  pkg: ExportPackage
  onReset: () => void
}

export default function Dashboard({ pkg, onReset }: Props) {
  const [selectedContract, setSelectedContract] = useState<Contract | null>(
    pkg.contracts[0] ?? null
  )
  const [selectedOrder, setSelectedOrder] = useState<ServiceOrder | null>(null)
  const [selectedService, setSelectedService] = useState<Service | null>(null)

  const exportedDate = new Date(pkg.exportedAt).toLocaleString('pt-BR')

  return (
    <div className="flex h-screen overflow-hidden">
      {/* ── Sidebar ── */}
      <aside className="w-72 bg-blue-900 text-white flex flex-col shrink-0 print:hidden">
        <div className="p-4 border-b border-blue-800">
          <h1 className="text-xl font-bold">Relatum</h1>
          <p className="text-blue-300 text-xs mt-0.5">Exportado em {exportedDate}</p>
        </div>

        <nav className="flex-1 overflow-y-auto p-2">
          {pkg.contracts.map((c) => (
            <div key={c.id} className="mb-1">
              <button
                onClick={() => {
                  setSelectedContract(c)
                  setSelectedOrder(null)
                  setSelectedService(null)
                }}
                className={`w-full text-left px-3 py-2 rounded text-sm font-semibold transition ${
                  selectedContract?.id === c.id && !selectedOrder
                    ? 'bg-blue-700'
                    : 'hover:bg-blue-800'
                }`}
              >
                📋 Contrato {c.contratoNumero || '(sem nº)'}
                <span className="block text-xs font-normal text-blue-300 truncate">
                  {c.contratante}
                </span>
              </button>

              {selectedContract?.id === c.id &&
                c.serviceOrders.map((o) => (
                  <div key={o.id} className="ml-3 mt-0.5">
                    <button
                      onClick={() => {
                        setSelectedOrder(o)
                        setSelectedService(null)
                      }}
                      className={`w-full text-left px-3 py-1.5 rounded text-xs transition ${
                        selectedOrder?.id === o.id && !selectedService
                          ? 'bg-blue-600'
                          : 'hover:bg-blue-800'
                      }`}
                    >
                      📁 AS {o.asNumeroDigits.padStart(3, '0')}
                      <span className="block text-blue-300 truncate">{o.logradouro}</span>
                    </button>

                    {selectedOrder?.id === o.id &&
                      o.services.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => setSelectedService(s)}
                          className={`w-full text-left ml-3 px-2 py-1 rounded text-xs transition ${
                            selectedService?.id === s.id
                              ? 'bg-blue-500'
                              : 'hover:bg-blue-800'
                          }`}
                        >
                          📄 {serviceTypeLabel(s.type)}
                          <span className="block text-blue-300">
                            {(s.report as Record<string, unknown>)?.numeroRelatorio as string ?? ''}
                          </span>
                        </button>
                      ))}
                  </div>
                ))}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-blue-800 flex flex-col gap-2">
          <button
            onClick={() => exportCSV(pkg)}
            className="w-full bg-green-600 hover:bg-green-500 text-white text-sm py-2 rounded font-medium transition"
          >
            ⬇ Exportar CSV
          </button>
          <button
            onClick={onReset}
            className="w-full bg-blue-800 hover:bg-blue-700 text-white text-sm py-1.5 rounded transition"
          >
            Trocar arquivo
          </button>
        </div>
      </aside>

      {/* ── Conteúdo principal ── */}
      <main className="flex-1 overflow-y-auto print:w-full">
        {selectedService ? (
          <ReportDetail
            service={selectedService}
            order={selectedOrder!}
            contract={selectedContract!}
            imageUrls={pkg.imageUrls}
          />
        ) : selectedOrder ? (
          <OrderView order={selectedOrder} contract={selectedContract!} imageUrls={pkg.imageUrls} onSelect={setSelectedService} />
        ) : selectedContract ? (
          <ContractView contract={selectedContract} imageUrls={pkg.imageUrls} onSelectOrder={setSelectedOrder} />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            Selecione um item no menu
          </div>
        )}
      </main>
    </div>
  )
}

function ContractView({
  contract,
  imageUrls,
  onSelectOrder,
}: {
  contract: Contract
  imageUrls: Record<string, string>
  onSelectOrder: (o: ServiceOrder) => void
}) {
  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-start gap-6 mb-8">
        {contract.logoContratantePath && imageUrls[contract.logoContratantePath] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrls[contract.logoContratantePath]} alt="Logo contratante" className="h-16 object-contain" />
        )}
        {contract.logoContratadaPrincipalPath && imageUrls[contract.logoContratadaPrincipalPath] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrls[contract.logoContratadaPrincipalPath]} alt="Logo contratada" className="h-16 object-contain" />
        )}
      </div>

      <h2 className="text-2xl font-bold text-blue-900 mb-1">
        Contrato {contract.contratoNumero}
      </h2>
      <div className="text-gray-600 mb-6 space-y-0.5">
        <p><span className="font-medium">Contratante:</span> {contract.contratante}</p>
        <p><span className="font-medium">Contratada:</span> {contract.contratadaPrincipal}</p>
      </div>

      <h3 className="font-semibold text-gray-700 mb-3">Profissionais</h3>
      <div className="grid grid-cols-2 gap-2 mb-8">
        {contract.professionals.map((p) => (
          <div key={p.id} className="bg-white border rounded-lg p-3">
            <p className="text-xs text-gray-500">{p.title}</p>
            <p className="font-medium">{p.name}</p>
          </div>
        ))}
      </div>

      <h3 className="font-semibold text-gray-700 mb-3">
        Autorizações de Serviço ({contract.serviceOrders.length})
      </h3>
      <div className="space-y-2">
        {contract.serviceOrders.map((o) => (
          <button
            key={o.id}
            onClick={() => onSelectOrder(o)}
            className="w-full text-left bg-white border rounded-lg p-4 hover:border-blue-400 hover:shadow-sm transition"
          >
            <p className="font-semibold text-blue-900">
              AS {o.asNumeroDigits.padStart(3, '0')}
            </p>
            <p className="text-sm text-gray-500">
              {[o.logradouro, o.bairro, o.cidade].filter(Boolean).join(' · ')}
            </p>
            <p className="text-xs text-gray-400 mt-1">{o.services.length} serviço(s)</p>
          </button>
        ))}
      </div>
    </div>
  )
}

function OrderView({
  order,
  contract,
  imageUrls,
  onSelect,
}: {
  order: ServiceOrder
  contract: Contract
  imageUrls: Record<string, string>
  onSelect: (s: Service) => void
}) {
  const findProfName = (id: string | null) =>
    contract.professionals.find((p) => p.id === id)?.name ?? '-'

  return (
    <div className="p-8 max-w-3xl">
      <h2 className="text-2xl font-bold text-blue-900 mb-1">
        AS {order.asNumeroDigits.padStart(3, '0')}
      </h2>
      <p className="text-gray-500 mb-6">
        {[order.logradouro, order.numero, order.bairro, order.cidade].filter(Boolean).join(', ')}
      </p>

      <div className="grid grid-cols-2 gap-3 mb-8">
        {[
          ['Eng. Mecânico', findProfName(order.engenheiroMecanicoId)],
          ['Eng. Civil', findProfName(order.engenheiroCivilId)],
          ['Inspetor de duto', findProfName(order.inspetorDutoId)],
          ['Soldador', findProfName(order.soldadorId)],
        ].map(([label, name]) => (
          <div key={label} className="bg-white border rounded-lg p-3">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="font-medium">{name}</p>
          </div>
        ))}
      </div>

      <h3 className="font-semibold text-gray-700 mb-3">Serviços ({order.services.length})</h3>
      <div className="space-y-2">
        {order.services.map((s) => {
          const r = s.report as Record<string, unknown> | null
          return (
            <button
              key={s.id}
              onClick={() => onSelect(s)}
              className="w-full text-left bg-white border rounded-lg p-4 hover:border-blue-400 hover:shadow-sm transition"
            >
              <p className="font-semibold text-blue-800">{serviceTypeLabel(s.type)}</p>
              {r && (
                <p className="text-sm text-gray-500">
                  Relatório {String(r.numeroRelatorio ?? '')}
                  {r.data ? ` · ${r.data}` : ''}
                </p>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
