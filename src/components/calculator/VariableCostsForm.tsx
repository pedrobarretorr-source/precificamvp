import type { VariableCost } from '@/types';

interface VariableCostsFormProps {
  costs: VariableCost[];
  onUpdate: (id: string, percentage: number) => void;
  hasAgent: boolean;
  onToggleAgent: (v: boolean) => void;
}

export function VariableCostsForm({ costs, onUpdate, hasAgent, onToggleAgent }: VariableCostsFormProps) {
  const totalPercent = costs.reduce((sum, v) => sum + v.percentage, 0) + (hasAgent ? 10 : 0);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-brand-navy">Custos variáveis</h3>
        <span className="text-sm font-semibold text-surface-500">
          Total: <span className="text-brand-navy">{totalPercent.toFixed(1)}%</span> do preço
        </span>
      </div>

      <p className="text-xs text-surface-400 mb-4">
        Percentuais aplicados sobre o preço de venda. Valores sugeridos para o mercado de turismo.
      </p>

      {/* Toggle agenciador */}
      <div className="flex items-center justify-between mb-4 p-3 rounded-xl bg-surface-50 border border-surface-200">
        <div>
          <p className="text-sm font-semibold text-surface-700">Venda via agenciador?</p>
          <p className="text-xs text-surface-400">Adiciona 10% sobre o valor total</p>
        </div>
        <button
          onClick={() => onToggleAgent(!hasAgent)}
          className={[
            'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none',
            hasAgent ? 'bg-brand-orange' : 'bg-surface-300',
          ].join(' ')}
          role="switch"
          aria-checked={hasAgent}
        >
          <span
            className={[
              'inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200',
              hasAgent ? 'translate-x-6' : 'translate-x-1',
            ].join(' ')}
          />
        </button>
      </div>

      <div className="space-y-3">
        {costs.map(cost => (
          <div key={cost.id} className="flex items-center gap-4">
            <label className="flex-1 text-sm font-medium text-surface-700">
              {cost.label}
            </label>
            <div className="flex items-center gap-2 w-48">
              <input
                type="range"
                min="0"
                max="30"
                step="0.5"
                value={cost.percentage}
                onChange={e => onUpdate(cost.id, parseFloat(e.target.value))}
                className="flex-1 h-1.5 rounded-full appearance-none cursor-pointer
                           bg-surface-300 accent-brand-orange"
              />
              <div className="w-16 text-right">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={cost.percentage}
                  onChange={e => onUpdate(cost.id, parseFloat(e.target.value) || 0)}
                  className="w-full text-right text-sm font-bold text-brand-navy
                             bg-surface-100 border border-surface-300 rounded-lg px-2 py-1
                             focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                />
              </div>
              <span className="text-xs text-surface-400 w-4">%</span>
            </div>
          </div>
        ))}

        {/* Linha do agenciador (não editável) */}
        {hasAgent && (
          <div className="flex items-center gap-4 pt-2 border-t border-brand-orange/20">
            <span className="flex-1 text-sm font-semibold text-brand-orange">Agenciador</span>
            <div className="flex items-center gap-2 w-48">
              <div className="flex-1 h-1.5 rounded-full bg-brand-orange/20" />
              <div className="w-16 text-right">
                <span className="inline-block w-full text-right text-sm font-bold text-brand-orange
                                 bg-brand-orange/10 border border-brand-orange/20 rounded-lg px-2 py-1">
                  10
                </span>
              </div>
              <span className="text-xs text-brand-orange w-4">%</span>
            </div>
          </div>
        )}
      </div>

      {/* Visual bar */}
      <div className="mt-4 pt-3 border-t border-surface-200">
        <div className="h-2 rounded-full bg-surface-200 overflow-hidden">
          <div
            className="h-full rounded-full gradient-accent transition-all duration-500"
            style={{ width: `${Math.min(totalPercent, 100)}%` }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-xs text-surface-400">0%</span>
          <span className="text-xs text-surface-400">
            {totalPercent > 50 && '⚠️ '}
            {totalPercent.toFixed(1)}% do preço vai para custos variáveis
          </span>
        </div>
      </div>
    </div>
  );
}
