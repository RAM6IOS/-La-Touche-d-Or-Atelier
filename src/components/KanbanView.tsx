import React, { useState } from 'react';
import { TRANSLATIONS, type Lang } from '../i18n';
import type { AtelierOrder, ProductionStage, StageId, StagePhase } from '../types';

interface KanbanViewProps {
  orders: AtelierOrder[];
  stages: ProductionStage[];
  searchQuery: string;
  lang: Lang;
  onMoveOrder: (ref: string, stageId: StageId) => void;
  onSelectOrder: (ref: string) => void;
  onToast: (msg: string) => void;
}

export const KanbanView: React.FC<KanbanViewProps> = ({
  orders,
  stages,
  searchQuery,
  lang,
  onMoveOrder,
  onSelectOrder,
  onToast,
}) => {
  const t = TRANSLATIONS[lang];
  const [activePhase, setActivePhase] = useState<'all' | StagePhase>('all');
  const [dragOverStage, setDragOverStage] = useState<StageId | null>(null);

  const enabledStages = stages.filter((s) => s.enabled);
  const visibleStages = enabledStages.filter(
    (s) => activePhase === 'all' || s.phase === activePhase
  );

  const q = searchQuery.trim().toLowerCase();

  const phaseButtons: { id: 'all' | StagePhase; label: string }[] = [
    { id: 'all', label: `${t.allStages} (${enabledStages.length})` },
    { id: 'prep', label: t.phasePrep },
    { id: 'craft', label: t.phaseCraft },
    { id: 'finish', label: t.phaseFinish },
  ];

  return (
    <main className="flex-1 p-6 flex flex-col gap-5 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] leading-[36px] font-semibold tracking-tight text-light-on-surface">
            {t.kanbanTitle}
          </h1>
          <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
            {t.kanbanSubtitle}
          </p>
        </div>

        {/* Stage Group Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {phaseButtons.map((btn) => {
            const isActive = activePhase === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setActivePhase(btn.id)}
                className={`px-3 py-1.5 rounded-full font-label text-[12px] font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-variant'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Horizontal Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4 items-start flex-1 kanban-scroll">
        {visibleStages.map((stage) => {
          const stageIdx = enabledStages.findIndex((x) => x.id === stage.id);
          const progressPct = Math.round(((stageIdx + 1) / enabledStages.length) * 100);
          const stageOrders = orders.filter(
            (o) =>
              o.stage === stage.id &&
              (!q ||
                o.ref.toLowerCase().includes(q) ||
                o.client.toLowerCase().includes(q) ||
                o.staff.toLowerCase().includes(q) ||
                o.title.toLowerCase().includes(q))
          );

          const isDropTarget = dragOverStage === stage.id;

          return (
            <section
              key={stage.id}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverStage(stage.id);
              }}
              onDragLeave={() => setDragOverStage(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverStage(null);
                const ref = e.dataTransfer.getData('text/plain');
                if (ref) {
                  onMoveOrder(ref, stage.id);
                  onToast(`${ref} → ${lang === 'ar' ? stage.labelAr : stage.label}`);
                }
              }}
              className={`w-72 shrink-0 rounded-md p-3 flex flex-col gap-3 border transition-colors ${
                isDropTarget
                  ? 'bg-light-surface-variant/60 border-antique-gold'
                  : 'bg-light-surface-container-low border-light-outline-variant'
              }`}
            >
              <header className="flex items-center justify-between gap-2 pb-2 border-b border-light-outline-variant">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  {lang === 'ar' ? stage.labelAr : stage.label}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-light-surface-container-highest font-mono text-[11px] font-medium text-light-on-surface tabular-nums">
                  {stageOrders.length}
                </span>
              </header>

              <div className="flex flex-col gap-2.5 min-h-[120px]">
                {stageOrders.map((order) => (
                  <article
                    key={order.ref}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', order.ref)}
                    onClick={() => onSelectOrder(order.ref)}
                    className={`bg-light-surface-container-lowest border rounded p-3.5 flex flex-col gap-2 hover:border-antique-gold cursor-pointer transition-colors ${
                      order.delay ? 'border-light-error' : 'border-light-outline-variant'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium text-light-primary tabular-nums">
                        {order.ref}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-[11px] font-semibold">
                        {order.cat}
                      </span>
                    </div>

                    <div>
                      <p className="font-title text-[14px] font-semibold text-light-on-surface">
                        {order.client}
                      </p>
                      <p className="font-body text-[12px] text-light-on-surface-variant">
                        {order.title}
                      </p>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-light-surface-container-high overflow-hidden">
                      <div
                        className="h-full bg-light-primary rounded-full transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[12px] pt-1">
                      <span className="text-light-on-surface-variant truncate">{order.staff}</span>
                      {order.delay ? (
                        <span className="px-2 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-[11px] font-semibold shrink-0">
                          {t.delayLabel}
                        </span>
                      ) : (
                        <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums shrink-0">
                          {order.date}
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
};
