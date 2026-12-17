import React from 'react';
import { X } from 'lucide-react';
import type { ProductionStage, StageId } from '../types';

interface StageConfigModalProps {
  open: boolean;
  stages: ProductionStage[];
  onClose: () => void;
  onUpdateStage: (stageId: StageId, label: string, enabled: boolean) => void;
}

export const StageConfigModal: React.FC<StageConfigModalProps> = ({
  open,
  stages,
  onClose,
  onUpdateStage,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-deep-charcoal/50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg w-full max-w-xl p-6 flex flex-col gap-4 shadow-xl max-h-[85vh]">
        <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
          <div>
            <h3 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface">
              Configuration des étapes de production
            </h3>
            <p className="font-body text-[12px] text-light-on-surface-variant">
              Personnalisez les libellés et la visibilité des colonnes du tableau Kanban.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto divide-y divide-light-outline-variant pe-1">
          {stages.map((stage, idx) => (
            <div key={stage.id} className="py-2.5 flex items-center justify-between gap-3">
              <span className="font-mono text-[12px] text-light-outline w-6 tabular-nums">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <input
                type="text"
                value={stage.label}
                onChange={(e) => onUpdateStage(stage.id, e.target.value, stage.enabled)}
                className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none"
              />
              <label className="flex items-center gap-2 text-[12px] text-light-on-surface-variant cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={stage.enabled}
                  disabled={stage.id === 'nouvelle' || stage.id === 'livre'}
                  onChange={(e) => onUpdateStage(stage.id, stage.label, e.target.checked)}
                  className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                />
                <span>Active</span>
              </label>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-3 border-t border-light-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-[14px] font-medium hover:bg-light-primary-container"
          >
            Enregistrer &amp; Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
