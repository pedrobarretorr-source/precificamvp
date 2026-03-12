import { Plus, MapPin } from 'lucide-react';
import type { RouteTemplate } from '@/data/routeTemplates';

interface RouteSelectorPanelProps {
  templates: RouteTemplate[];
  activeTemplateId: string | null;
  onSelectTemplate: (template: RouteTemplate) => void;
  onCreateBlank: () => void;
}

export function RouteSelectorPanel({
  templates,
  activeTemplateId,
  onSelectTemplate,
  onCreateBlank,
}: RouteSelectorPanelProps) {
  return (
    <div className="flex items-center gap-3 flex-wrap p-4 rounded-2xl bg-surface-50 border border-surface-200">
      <button
        onClick={onCreateBlank}
        className={[
          'flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all duration-200',
          activeTemplateId === null
            ? 'border-brand-navy bg-brand-navy text-white'
            : 'border-surface-300 bg-white text-surface-700 hover:border-brand-navy/50 hover:bg-brand-navy/5',
        ].join(' ')}
      >
        <Plus size={16} />
        CRIAR ROTEIRO
      </button>

      <span className="text-surface-400 text-xs font-semibold uppercase tracking-wide select-none">
        ou escolha um modelo
      </span>

      {templates.map(template => (
        <button
          key={template.id}
          onClick={() => onSelectTemplate(template)}
          className={[
            'flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all duration-200',
            activeTemplateId === template.id
              ? 'border-brand-blue bg-brand-blue/10 text-brand-navy'
              : 'border-surface-300 bg-white text-surface-700 hover:border-brand-blue/50 hover:bg-brand-blue/5',
          ].join(' ')}
        >
          <MapPin size={16} className="text-brand-blue flex-shrink-0" />
          <span>{template.name}</span>
          <span className="text-xs bg-surface-200 text-surface-500 px-1.5 py-0.5 rounded-md">
            {template.regionTag}
          </span>
        </button>
      ))}
    </div>
  );
}
