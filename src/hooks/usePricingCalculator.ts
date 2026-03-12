import { useState, useMemo, useCallback } from 'react';
import type {
  CostItem, VariableCost, SimulationSummary,
  CompanyOverheadConfig, CompanyOverheadItem,
} from '@/types';
import { DEFAULT_VARIABLE_COSTS, DEFAULT_OVERHEAD_CONFIG } from '@/types';
import {
  runSimulation, calcReversePrice, calcTotalFixedCosts, calcOverheadPerRoute,
} from '@/lib/pricing-engine';
import { generateId } from '@/lib/utils';
import type { RouteTemplate } from '@/data/routeTemplates';

interface UsePricingCalculatorReturn {
  // State
  routeName: string;
  fixedCosts: CostItem[];
  variableCosts: VariableCost[];
  estimatedPrice: number;
  maxPax: number;
  discounts: number;
  companyOverhead: CompanyOverheadConfig;
  overheadPerRoute: number;
  hasAgent: boolean;

  // Setters
  setRouteName: (name: string) => void;
  setEstimatedPrice: (price: number) => void;
  setMaxPax: (pax: number) => void;
  setDiscounts: (d: number) => void;
  setHasAgent: (v: boolean) => void;

  // Route cost management
  addFixedCost: (item: Omit<CostItem, 'id'>) => void;
  removeFixedCost: (id: string) => void;
  updateFixedCost: (id: string, updates: Partial<CostItem>) => void;
  updateVariableCost: (id: string, percentage: number) => void;

  // Overhead management
  addOverheadItem: (item: Omit<CompanyOverheadItem, 'id'>) => void;
  removeOverheadItem: (id: string) => void;
  updateOverheadItem: (id: string, updates: Partial<CompanyOverheadItem>) => void;
  setEstimatedRoutesPerMonth: (n: number) => void;
  toggleIncludeInPricing: () => void;
  rawOverheadPerRoute: number;

  // Template actions
  applyTemplate: (template: RouteTemplate) => void;
  resetCalculator: () => void;

  // Computed
  simulation: SimulationSummary;
  totalFixedCosts: number;
  reversePrice: (desiredProfit: number, pax: number) => number;

  // Scenario keys (for relevant pax counts to highlight)
  keyScenarios: number[];
}

export function usePricingCalculator(): UsePricingCalculatorReturn {
  const [routeName, setRouteName] = useState('');
  const [fixedCosts, setFixedCosts] = useState<CostItem[]>([]);
  const [variableCosts, setVariableCosts] = useState<VariableCost[]>(DEFAULT_VARIABLE_COSTS);
  const [estimatedPrice, setEstimatedPrice] = useState(0);
  const [maxPax, setMaxPax] = useState(50);
  const [discounts, setDiscounts] = useState(0);
  const [companyOverhead, setCompanyOverhead] = useState<CompanyOverheadConfig>(DEFAULT_OVERHEAD_CONFIG);
  const [hasAgent, setHasAgent] = useState(false);

  // ── Route cost management ──
  const addFixedCost = useCallback((item: Omit<CostItem, 'id'>) => {
    setFixedCosts(prev => [...prev, { ...item, id: generateId() }]);
  }, []);

  const removeFixedCost = useCallback((id: string) => {
    setFixedCosts(prev => prev.filter(c => c.id !== id));
  }, []);

  const updateFixedCost = useCallback((id: string, updates: Partial<CostItem>) => {
    setFixedCosts(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  }, []);

  const updateVariableCost = useCallback((id: string, percentage: number) => {
    setVariableCosts(prev => prev.map(v => v.id === id ? { ...v, percentage } : v));
  }, []);

  // ── Overhead management ──
  const addOverheadItem = useCallback((item: Omit<CompanyOverheadItem, 'id'>) => {
    setCompanyOverhead(prev => ({
      ...prev,
      items: [...prev.items, { ...item, id: generateId() }],
    }));
  }, []);

  const removeOverheadItem = useCallback((id: string) => {
    setCompanyOverhead(prev => ({
      ...prev,
      items: prev.items.filter(i => i.id !== id),
    }));
  }, []);

  const updateOverheadItem = useCallback((id: string, updates: Partial<CompanyOverheadItem>) => {
    setCompanyOverhead(prev => ({
      ...prev,
      items: prev.items.map(i => i.id === id ? { ...i, ...updates } : i),
    }));
  }, []);

  const setEstimatedRoutesPerMonth = useCallback((n: number) => {
    setCompanyOverhead(prev => ({ ...prev, estimatedRoutesPerMonth: n }));
  }, []);

  const toggleIncludeInPricing = useCallback(() => {
    setCompanyOverhead(prev => ({ ...prev, includeInPricing: !prev.includeInPricing }));
  }, []);

  // ── Template actions ──
  const applyTemplate = useCallback((template: RouteTemplate) => {
    setRouteName(template.name);
    setFixedCosts(template.buildFixedCosts().map(item => ({ ...item, id: generateId() })));
    setEstimatedPrice(0);
    setMaxPax(50);
    setDiscounts(0);
    setHasAgent(false);
    // companyOverhead mantido — configuração global da empresa
  }, []);

  const resetCalculator = useCallback(() => {
    setRouteName('');
    setFixedCosts([]);
    setEstimatedPrice(0);
    setMaxPax(50);
    setDiscounts(0);
    setVariableCosts(DEFAULT_VARIABLE_COSTS);
    setHasAgent(false);
    // companyOverhead mantido — configuração global da empresa
  }, []);

  // ── Computed ──
  const overheadPerRoute = useMemo(
    () => companyOverhead.includeInPricing ? calcOverheadPerRoute(companyOverhead) : 0,
    [companyOverhead]
  );

  const rawOverheadPerRoute = useMemo(
    () => calcOverheadPerRoute(companyOverhead),
    [companyOverhead]
  );

  const effectiveVariableCosts = useMemo(() => {
    if (!hasAgent) return variableCosts;
    return [...variableCosts, { id: 'agenciador', label: 'Agenciador', percentage: 10 }];
  }, [variableCosts, hasAgent]);

  const totalFixedCosts = useMemo(() => calcTotalFixedCosts(fixedCosts), [fixedCosts]);

  const simulation = useMemo(
    () => runSimulation(fixedCosts, effectiveVariableCosts, estimatedPrice, maxPax, discounts, overheadPerRoute),
    [fixedCosts, effectiveVariableCosts, estimatedPrice, maxPax, discounts, overheadPerRoute]
  );

  const reversePrice = useCallback(
    (desiredProfit: number, pax: number) =>
      calcReversePrice(desiredProfit, pax, totalFixedCosts + overheadPerRoute, effectiveVariableCosts, discounts),
    [totalFixedCosts, overheadPerRoute, effectiveVariableCosts, discounts]
  );

  const keyScenarios = useMemo(() => {
    const scenarios = [1, 5, 10, 15, 20, 30, 40, 50].filter(n => n <= maxPax);
    if (simulation.breakEvenPax && !scenarios.includes(simulation.breakEvenPax)) {
      scenarios.push(simulation.breakEvenPax);
      scenarios.sort((a, b) => a - b);
    }
    return scenarios;
  }, [maxPax, simulation.breakEvenPax]);

  return {
    routeName, fixedCosts, variableCosts, estimatedPrice, maxPax, discounts,
    companyOverhead, overheadPerRoute, hasAgent,
    setRouteName, setEstimatedPrice, setMaxPax, setDiscounts, setHasAgent,
    addFixedCost, removeFixedCost, updateFixedCost, updateVariableCost,
    addOverheadItem, removeOverheadItem, updateOverheadItem, setEstimatedRoutesPerMonth, toggleIncludeInPricing, rawOverheadPerRoute,
    applyTemplate, resetCalculator,
    simulation, totalFixedCosts, reversePrice, keyScenarios,
  };
}
