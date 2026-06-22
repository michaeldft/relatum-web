import JSZip from 'jszip'
import type { ExportPackage } from './types'

export async function parseZip(file: File): Promise<ExportPackage> {
  const zip = await JSZip.loadAsync(file)

  // Lê data.json
  const jsonFile = zip.file('data.json')
  if (!jsonFile) throw new Error('data.json não encontrado no pacote.')
  const jsonText = await jsonFile.async('string')
  const data = JSON.parse(jsonText)

  // Cria blob URLs para cada imagem
  const imageUrls: Record<string, string> = {}
  const imageFolder = zip.folder('images')
  if (imageFolder) {
    const files: Promise<void>[] = []
    imageFolder.forEach((relativePath, zipEntry) => {
      if (zipEntry.dir) return
      files.push(
        zipEntry.async('blob').then((blob) => {
          const url = URL.createObjectURL(blob)
          imageUrls[`images/${relativePath}`] = url
        })
      )
    })
    await Promise.all(files)
  }

  return { ...data, imageUrls }
}

export function serviceTypeLabel(type: string): string {
  const map: Record<string, string> = {
    'ServiceType.perfuracaoDirecional': 'Perfuração Direcional',
    'ServiceType.aberturaVala': 'Abertura de Vala',
    'ServiceType.abaixamento': 'Abaixamento',
    'ServiceType.cobertura': 'Cobertura',
    'ServiceType.soldagem': 'Soldagem',
    'ServiceType.estanqueidade': 'Ensaio de Estanqueidade',
    'ServiceType.recomposicao': 'Recomposição',
    'ServiceType.sinalizacao': 'Sinalização Vertical',
    'ServiceType.limpeza': 'Limpeza/Purga',
    'ServiceType.sinalizacaoTachoes': 'Sinalização Tachões',
  }
  return map[type] ?? type
}

export function exportCSV(pkg: ExportPackage): void {
  const rows: string[][] = []
  rows.push([
    'Contrato', 'Contratante', 'Contratada', 'AS', 'Tipo de Serviço',
    'Relatório Nº', 'Data', 'Logradouro', 'Bairro', 'Cidade',
    'Estaca Inicial', 'Estaca Final', 'Comprimento',
    'Nº Solda', 'Fabricante', 'DN', 'Tensão (V)', 'Tempo (s)', 'Lat', 'Long',
  ])

  for (const contract of pkg.contracts) {
    for (const order of contract.serviceOrders) {
      for (const service of order.services) {
        const r = service.report as Record<string, unknown> | null
        if (!r) continue

        const baseRow = [
          contract.contratoNumero,
          contract.contratante,
          contract.contratadaPrincipal,
          `AS ${order.asNumeroDigits.padStart(3, '0')}`,
          serviceTypeLabel(service.type),
          String(r.numeroRelatorio ?? ''),
          String(r.data ?? r.dataConclusao ?? ''),
          String(r.logradouro ?? ''),
          String(r.bairro ?? ''),
          String(r.cidade ?? ''),
          String(r.inicio ?? r.estacaInicial ?? ''),
          String(r.fim ?? r.estacaFinal ?? ''),
          String(r.comprimento ?? r.comprimentoTrecho ?? ''),
        ]

        const soldas = r.soldas as Record<string, unknown>[] | undefined
        if (soldas && soldas.length > 0) {
          for (const s of soldas) {
            rows.push([
              ...baseRow,
              String(s.numeroSerie ?? ''),
              String(s.fabricante ?? ''),
              String(s.diametroNominal ?? ''),
              String(s.tensaoFusaoV ?? ''),
              String(s.tempoFusaoS ?? ''),
              String(s.latitude ?? ''),
              String(s.longitude ?? ''),
            ])
          }
        } else {
          rows.push([...baseRow, '', '', '', '', '', '', ''])
        }
      }
    }
  }

  const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `relatum_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
