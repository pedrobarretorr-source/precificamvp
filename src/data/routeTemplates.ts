import type { CostItem } from '@/types';

export interface RouteTemplate {
  id: string;
  name: string;
  description: string;
  regionTag: string;
  buildFixedCosts: () => Omit<CostItem, 'id'>[];
}

export const ROUTE_TEMPLATES: RouteTemplate[] = [
  {
    id: 'gran-sabana',
    name: 'Viagem Gran Sabana',
    description: 'Expedição com custos fixos pré-configurados',
    regionTag: 'Venezuela',
    buildFixedCosts: () => [
      { label: 'Transporte',         value: 450, category: 'transfer',    currency: 'BRL' },
      { label: 'Hospedagem (p/ pax)', value: 80,  category: 'hospedagem',  currency: 'BRL' },
      { label: 'Guia (2 dias)',       value: 350, category: 'guia',        currency: 'BRL' },
      { label: 'Alimentação (p/ pax)', value: 35, category: 'alimentacao', currency: 'BRL' },
    ],
  },
];
