export interface Professional {
  id: string
  title: string
  name: string
}

export interface ReportLine {
  haste: string
  comprimento: string
  pitch: string
  profundidade: string
  afastamento: string
}

export interface WeldingJoint {
  id: string
  fabricante: string
  tipoConexao: string
  diametroNominal: string
  sdr: string
  material: string
  tensaoFusaoV: string
  tempoFusaoS: string
  lote: string
  numeroSerie: string
  rawDataMatrix: string
  dataHora: string
  latitude: string
  longitude: string
}

export interface DrillReport {
  id: string
  contratante: string
  contratadaPrincipal: string
  contratadaSecundaria: string
  asNumero: string
  logradouro: string
  numero: string
  bairro: string
  cidade: string
  numeroRelatorio: string
  data: string
  comprimentoHaste: string
  duto: string
  navegador: string
  operador: string
  fabricantePerfuratriz: string
  modeloPerfuratriz: string
  observacoes: string
  sentido: string
  inicio: string
  fim: string
  comprimento: string
  alargadorSim: boolean
  alargadorTipo: string
  alargadorDiametro: string
  linhas: ReportLine[]
  croquiPath: string | null
  logoContratadaPerfuracaoPath: string
}

export interface WeldingReport {
  id: string
  numeroRelatorio: string
  estacaReferencia: string
  offsetReferencia: string
  logradouro: string
  bairro: string
  cidade: string
  data: string
  fotosPaths: string[]
  soldas: WeldingJoint[]
  anotacoes: string
}

export interface LoweringReport {
  id: string
  numeroRelatorio: string
  estacaInicial: string
  estacaFinal: string
  comprimentoTrecho: string
  diametroTubo: string
  logradouro: string
  bairro: string
  cidade: string
  dataConclusao: string
  anotacao: string
  imagens: string[]
}

// Tipo genérico para relatórios ainda não mapeados em detalhe
export type AnyReport = Record<string, unknown>

export interface Service {
  id: string
  contractId: string
  serviceOrderId: string
  type: string
  reportId: string
  createdAtIso: string
  report: AnyReport | null
}

export interface ServiceOrder {
  id: string
  contractId: string
  asNumeroDigits: string
  logradouro: string
  numero: string
  bairro: string
  cidade: string
  observacoes: string
  engenheiroMecanicoId: string | null
  engenheiroCivilId: string | null
  inspetorDutoId: string | null
  soldadorId: string | null
  services: Service[]
}

export interface Contract {
  id: string
  contratante: string
  contratadaPrincipal: string
  contratoNumero: string
  logoContratantePath: string
  logoContratadaPrincipalPath: string
  professionals: Professional[]
  serviceOrders: ServiceOrder[]
}

export interface ExportPackage {
  exportedAt: string
  version: string
  contracts: Contract[]
  /** URLs de objeto para as imagens (blob:) keyed pelo caminho relativo */
  imageUrls: Record<string, string>
}
