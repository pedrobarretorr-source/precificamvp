// ── Cost item ──
export interface CostItem {
  id: string;
  label: string;
  value: number;
  category: CostCategory;
  currency: Currency;
}

export type CostCategory =
  | 'transfer'
  | 'hospedagem'
  | 'alimentacao'
  | 'guia'
  | 'ingresso'
  | 'equipamento'
  | 'seguro'
  | 'outro';

export const COST_CATEGORY_LABELS: Record<CostCategory, string> = {
  transfer: 'Transfer / Transporte',
  hospedagem: 'Hospedagem',
  alimentacao: 'Alimentação',
  guia: 'Guia local',
  ingresso: 'Ingresso / Taxa',
  equipamento: 'Equipamento',
  seguro: 'Seguro',
  outro: 'Outro',
};

// ── Variable costs (% over price) ──
export interface VariableCost {
  id: string;
  label: string;
  percentage: number; // 0-100
}

export const DEFAULT_VARIABLE_COSTS: VariableCost[] = [
  { id: 'admin', label: 'Administrativo', percentage: 10 },
  { id: 'comissao', label: 'Comissão', percentage: 10 },
  { id: 'encargos', label: 'Encargos', percentage: 12.5 },
  { id: 'taxas', label: 'Taxas / Cartão', percentage: 4 },
];

// ── Currency ──
export type Currency = 'BRL' | 'USD' | 'EUR' | 'VES';

export const CURRENCY_LABELS: Record<Currency, string> = {
  BRL: 'Real (R$)',
  USD: 'Dólar (US$)',
  EUR: 'Euro (€)',
  VES: 'Bolívar (Bs)',
};

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  BRL: 'R$',
  USD: 'US$',
  EUR: '€',
  VES: 'Bs',
};

// ── Route day (for multi-day) ──
export interface RouteDay {
  id: string;
  dayNumber: number;
  title: string;
  fixedCosts: CostItem[];
  isOptional: boolean;
}

// ── Route (main entity) ──
export interface Route {
  id: string;
  name: string;
  client: string;
  date: string;
  contact: string;
  notes: string;
  region: string;
  type: RouteType;
  // Costs
  fixedCosts: CostItem[];
  variableCosts: VariableCost[];
  // Pricing
  estimatedPrice: number;
  currency: Currency;
  // Multi-day
  days: RouteDay[];
  isMultiDay: boolean;
  hasAgent: boolean;
  // Meta
  createdAt: string;
  updatedAt: string;
}

export type RouteType =
  | 'city_tour'
  | 'trilha'
  | 'expedicao'
  | 'passeio_barco'
  | 'cultural'
  | 'aventura'
  | 'gastronomico'
  | 'outro';

export const ROUTE_TYPE_LABELS: Record<RouteType, string> = {
  city_tour: 'City Tour',
  trilha: 'Trilha',
  expedicao: 'Expedição',
  passeio_barco: 'Passeio de Barco',
  cultural: 'Cultural',
  aventura: 'Aventura',
  gastronomico: 'Gastronômico',
  outro: 'Outro',
};

// ── Custos fixos da empresa (overhead operacional) ──
export type OverheadCategory =
  | 'folha_pagamento'
  | 'aluguel'
  | 'impostos'
  | 'contador'
  | 'internet_telefone'
  | 'marketing'
  | 'veiculo'
  | 'software'
  | 'outro';

export const OVERHEAD_CATEGORY_LABELS: Record<OverheadCategory, string> = {
  folha_pagamento: 'Folha de pagamento',
  aluguel: 'Aluguel do ponto',
  impostos: 'Impostos fixos',
  contador: 'Contador',
  internet_telefone: 'Internet / Telefone',
  marketing: 'Marketing mensal',
  veiculo: 'Manutenção de veículo',
  software: 'Software / Sistemas',
  outro: 'Outro',
};

export interface CompanyOverheadItem {
  id: string;
  label: string;
  value: number; // valor mensal em R$
  category: OverheadCategory;
}

export interface CompanyOverheadConfig {
  items: CompanyOverheadItem[];
  estimatedRoutesPerMonth: number;
  includeInPricing: boolean;
}

export const DEFAULT_OVERHEAD_CONFIG: CompanyOverheadConfig = {
  items: [],
  estimatedRoutesPerMonth: 10,
  includeInPricing: false,
};

// ── Simulation result (per passenger count) ──
export interface SimulationRow {
  pax: number;
  costPerPax: number;
  totalCost: number;
  estimatedPrice: number;
  revenue: number;
  partialResult: number;
  discounts: number;
  finalResult: number;
  margin: number; // percentage
}

// ── Simulation summary ──
export interface SimulationSummary {
  breakEvenPax: number | null; // minimum pax to profit
  rows: SimulationRow[];
  totalFixedCosts: number;       // custo fixo do roteiro (sem overhead)
  overheadPerRoute: number;      // rateio da empresa por roteiro
  totalVariableCostsPercent: number;
}
