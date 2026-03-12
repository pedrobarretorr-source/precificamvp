import { useState } from 'react';
import { Trash2, Plus, Building2, ChevronDown, ChevronUp } from 'lucide-react';
import type { CompanyOverheadConfig, CompanyOverheadItem, OverheadCategory } from '@/types';
import { OVERHEAD_CATEGORY_LABELS } from '@/types';
import { formatBRL } from '@/lib/pricing-engine';

const OVERHEAD_ICONS: Record<OverheadCategory, string> = {
  folha_pagamento: '👥',
  aluguel: '🏢',
  impostos: '📋',
  contador: '🧮',
  internet_telefone: '📡',
  marketing: '📣',
  veiculo: '🚗',
  software: '💻',
  outro: '📦',
};

interface CompanyOverheadFormProps {
  config: CompanyOverheadConfig;
  overheadPerRoute: number;      // já filtrado pelo includeInPricing
  rawOverheadPerRoute: number;   // valor real independente do toggle
  onAddItem: (item: Omit<CompanyOverheadItem, 'id'>) => void;
  onRemoveItem: (id: string) => void;
  onSetRoutesPerMonth: (n: number) => void;
  onToggleInclude: () => void;
}

export function CompanyOverheadForm({
  config,
  rawOverheadPerRoute,
  onAddItem,
  onRemoveItem,
  onSetRoutesPerMonth,
  onToggleInclude,
}: CompanyOverheadFormProps) {
  const [open, setOpen] = useState(false);
  const [newCategory, setNewCategory] = useState<OverheadCategory>('outro');
  const [newValue, setNewValue] = useState('');

  const totalMonthly = config.items.reduce((sum, i) => sum + i.value, 0);

  const handleAdd = () => {
    if (!newValue || parseFloat(newValue) <= 0) return;
    onAddItem({
      label: OVERHEAD_CATEGORY_LABELS[newCategory],
      value: parseFloat(newValue),
      category: newCategory,
    });
    setNewValue('');
  };

  return (
    <div className="card">
      {/* Header — sempre visível */}
      <div className="flex items-center gap-3">
        {/* Botão de colapso */}
        <button
          className="flex items-center gap-3 flex-1 text-left min-w-0"
          onClick={() => setOpen(o => !o)}
        >
          <div className="w-8 h-8 rounded-lg bg-brand-navy/10 flex items-center justify-center flex-shrink-0">
            <Building2 size={16} className="text-brand-navy" />
          </div>
          <div className="min-w-0">
            <p className="text-base font-bold text-brand-navy">Custos fixos da empresa</p>
            <p className="text-xs text-surface-400 truncate">
              {config.items.length === 0
                ? 'Despesas mensais rateadas por roteiro — clique para configurar'
                : `${config.items.length} item${config.items.length > 1 ? 's' : ''} · Total: ${formatBRL(totalMonthly)}/mês · Rateio: ${formatBRL(rawOverheadPerRoute)}/roteiro`}
            </p>
          </div>
          {open ? <ChevronUp size={18} className="text-surface-400 flex-shrink-0" /> : <ChevronDown size={18} className="text-surface-400 flex-shrink-0" />}
        </button>

        {/* Toggle incluir na precificação — sempre visível */}
        <div className="flex items-center gap-2 flex-shrink-0 pl-3 border-l border-surface-200">
          <span className={`text-xs font-semibold ${config.includeInPricing ? 'text-brand-navy' : 'text-surface-400'}`}>
            {config.includeInPricing ? 'Incluído' : 'Excluído'}
          </span>
          <button
            onClick={e => { e.stopPropagation(); onToggleInclude(); }}
            className={[
              'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none',
              config.includeInPricing ? 'bg-brand-navy' : 'bg-surface-300',
            ].join(' ')}
            role="switch"
            aria-checked={config.includeInPricing}
            title={config.includeInPricing ? 'Rateio incluído na precificação' : 'Rateio excluído da precificação'}
          >
            <span
              className={[
                'inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200',
                config.includeInPricing ? 'translate-x-6' : 'translate-x-1',
              ].join(' ')}
            />
          </button>
        </div>
      </div>

      {/* Conteúdo colapsável */}
      {open && (
        <div className="mt-5 space-y-5">
          {/* Configuração de roteiros por mês */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="input-label">Roteiros por mês em média</label>
              <input
                type="number"
                className="input"
                min={1}
                max={200}
                value={config.estimatedRoutesPerMonth}
                onChange={e => onSetRoutesPerMonth(Math.max(1, parseInt(e.target.value) || 1))}
              />
              <p className="input-hint">Usado para calcular o rateio por roteiro</p>
            </div>

            {totalMonthly > 0 && (
              <div className="rounded-xl border border-surface-200 bg-surface-50 p-3">
                <p className="text-xs font-semibold text-surface-500 uppercase tracking-wide mb-2">
                  Sensibilidade do rateio
                </p>
                <div className="space-y-1">
                  {[
                    Math.max(1, Math.round(config.estimatedRoutesPerMonth * 0.5)),
                    config.estimatedRoutesPerMonth,
                    Math.round(config.estimatedRoutesPerMonth * 2),
                  ].map((r, i) => (
                    <div
                      key={r}
                      className={`flex justify-between text-xs ${i === 1 ? 'font-bold text-brand-navy' : 'text-surface-500'}`}
                    >
                      <span>{r} roteiro{r !== 1 ? 's' : ''}{i === 1 ? ' (atual)' : ''}</span>
                      <span>{formatBRL(totalMonthly / r)}/roteiro</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Lista de itens */}
          {config.items.length > 0 && (
            <div className="space-y-2">
              {config.items.map(item => (
                <div key={item.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-surface-50 border border-surface-200">
                  <span className="text-base w-6 text-center flex-shrink-0">{OVERHEAD_ICONS[item.category]}</span>
                  <span className="flex-1 text-sm font-medium text-surface-700">{item.label}</span>
                  <span className="text-sm font-bold text-brand-navy">{formatBRL(item.value)}/mês</span>
                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="p-1.5 rounded-lg text-surface-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Formulário de adição */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px_auto] gap-2 items-end">
            <div>
              <label className="input-label">Despesa</label>
              <select
                className="input"
                value={newCategory}
                onChange={e => setNewCategory(e.target.value as OverheadCategory)}
              >
                {(Object.entries(OVERHEAD_CATEGORY_LABELS) as [OverheadCategory, string][]).map(([k, v]) => (
                  <option key={k} value={k}>{OVERHEAD_ICONS[k]} {v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="input-label">Valor mensal (R$)</label>
              <input
                type="number"
                className="input"
                placeholder="0,00"
                min={0}
                value={newValue}
                onChange={e => setNewValue(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
              />
            </div>
            <button
              onClick={handleAdd}
              disabled={!newValue || parseFloat(newValue) <= 0}
              className="btn btn-primary btn-sm gap-1 h-[38px] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Plus size={14} />
              Adicionar
            </button>
          </div>

          {/* Rodapé com totais */}
          {totalMonthly > 0 && (
            <div className="flex items-center justify-between pt-4 border-t border-surface-200">
              <div>
                <p className="text-xs text-surface-400">Total mensal</p>
                <p className="text-sm font-semibold text-surface-600">{formatBRL(totalMonthly)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-surface-400">Rateio por roteiro</p>
                <p className="text-2xl font-extrabold text-brand-navy">{formatBRL(rawOverheadPerRoute)}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
