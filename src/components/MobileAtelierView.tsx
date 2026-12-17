import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Monitor,
  Plus,
  ReceiptText,
  Search,
  Users,
} from 'lucide-react';
import { TRANSLATIONS, type Lang } from '../i18n';
import type {
  AtelierOrder,
  AtelierTask,
  Customer,
  ProductionStage,
  UserRoleProfile,
} from '../types';

interface MobileAtelierViewProps {
  orders: AtelierOrder[];
  tasks: AtelierTask[];
  customers: Customer[];
  stages: ProductionStage[];
  lang: Lang;
  currentRole: UserRoleProfile;
  onToggleLang: () => void;
  onAdvanceOrder: (ref: string) => void;
  onToggleTask: (id: string) => void;
  onSelectOrder: (ref: string) => void;
  onOpenNewOrder: () => void;
}

type MobileTab = 'orders' | 'tasks' | 'clients' | 'bureau';

export const MobileAtelierView: React.FC<MobileAtelierViewProps> = ({
  orders,
  tasks,
  customers,
  stages,
  lang,
  currentRole,
  onToggleLang,
  onAdvanceOrder,
  onToggleTask,
  onSelectOrder,
  onOpenNewOrder,
}) => {
  const t = TRANSLATIONS[lang];
  const [activeTab, setActiveTab] = useState<MobileTab>('orders');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const enabledStages = stages.filter((s) => s.enabled);

  const activeOrders = orders
    .filter((o) => o.stage !== 'livre')
    .filter(
      (o) =>
        !q ||
        o.ref.toLowerCase().includes(q) ||
        o.client.toLowerCase().includes(q) ||
        o.title.toLowerCase().includes(q)
    );

  const filteredCustomers = customers.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q)
  );

  const getNextStage = (stageId: string) => {
    const idx = enabledStages.findIndex((s) => s.id === stageId);
    if (idx === -1 || idx >= enabledStages.length - 1) return null;
    return enabledStages[idx + 1];
  };

  const getStageLabel = (stageId: string) => {
    const st = stages.find((s) => s.id === stageId);
    if (!st) return stageId;
    return lang === 'ar' ? st.labelAr : st.label;
  };

  return (
    <div className="md:hidden min-h-screen flex flex-col bg-light-surface pb-20">
      {/* Mobile Top Header */}
      <header className="bg-deep-charcoal text-light-inverse-on-surface px-4 py-3 flex items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded bg-antique-gold text-deep-charcoal flex items-center justify-center font-headline font-bold text-[14px] shrink-0">
            TO
          </div>
          <div className="min-w-0">
            <h1 className="font-headline text-[16px] text-light-inverse-on-surface leading-tight truncate">
              {t.brandName}
            </h1>
            <p className="font-body text-[12px] text-dark-on-surface-variant leading-tight truncate">
              {currentRole.name.split(' ')[0]} · {t.brandLoc}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleLang}
          className="px-2.5 py-1 rounded border border-dark-outline-variant text-dark-on-surface-variant font-label text-[11px] font-semibold shrink-0"
        >
          FR / عربي
        </button>
      </header>

      {/* Search Bar */}
      <div className="px-4 pt-4 pb-2">
        <label className="relative flex items-center">
          <Search
            className="w-[18px] h-[18px] text-light-on-surface-variant absolute start-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.mobileSearchPlaceholder}
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest ps-9 pe-3.5 py-2 text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
          />
        </label>
      </div>

      {/* Segmented View Tabs */}
      <div className="px-4 py-2 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`py-2 rounded font-label text-[12px] font-medium transition-colors ${
            activeTab === 'orders'
              ? 'bg-light-primary text-light-on-primary'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          {t.mobileTabOrders}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tasks')}
          className={`py-2 rounded font-label text-[12px] font-medium transition-colors ${
            activeTab === 'tasks'
              ? 'bg-light-primary text-light-on-primary'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          {t.mobileTabTasks} ({tasks.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('clients')}
          className={`py-2 rounded font-label text-[12px] font-medium transition-colors ${
            activeTab === 'clients'
              ? 'bg-light-primary text-light-on-primary'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          {t.mobileTabClients}
        </button>
      </div>

      {/* Tab 1: Quick Order Status Updates */}
      {activeTab === 'orders' && (
        <main className="px-4 py-2 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface">
              {t.mobileQuickUpdates}
            </h2>
            <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
              {activeOrders.length} {t.mobileActiveCount}
            </span>
          </div>

          {activeOrders.map((order) => {
            const nextStage = getNextStage(order.stage);
            const balance = Math.max(0, order.total - order.paid);
            const isReady = order.stage === 'pret';

            return (
              <article
                key={order.ref}
                className={`bg-light-surface-container-lowest border rounded-md p-4 flex flex-col gap-3 ${
                  order.delay ? 'border-light-error' : 'border-light-outline-variant'
                }`}
              >
                <div
                  className="flex items-center justify-between cursor-pointer"
                  onClick={() => onSelectOrder(order.ref)}
                >
                  <span className="font-mono text-[11px] text-light-primary tabular-nums">
                    {order.ref}
                  </span>
                  {order.delay ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-[11px] font-semibold">
                      {t.delayLabel} · {getStageLabel(order.stage)}
                    </span>
                  ) : isReady ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px] font-semibold">
                      {getStageLabel(order.stage)}
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-[11px] font-semibold">
                      {getStageLabel(order.stage)}
                    </span>
                  )}
                </div>

                <div onClick={() => onSelectOrder(order.ref)} className="cursor-pointer">
                  <p className="font-title text-[16px] font-semibold text-light-on-surface">
                    {order.client}
                  </p>
                  <p className="font-body text-[12px] text-light-on-surface-variant">
                    {order.title} ·{' '}
                    {balance === 0
                      ? t.paidInFull
                      : `${t.colBalance} ${balance.toLocaleString('fr-FR')} ${t.currency}`}
                  </p>
                </div>

                {nextStage && (
                  <button
                    type="button"
                    onClick={() => onAdvanceOrder(order.ref)}
                    className={`w-full py-2.5 rounded font-label text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors ${
                      isReady
                        ? 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface'
                        : 'bg-light-primary text-light-on-primary'
                    }`}
                  >
                    <span>
                      {isReady
                        ? t.mobileMarkDelivered
                        : `${t.mobileAdvancePrefix} ${lang === 'ar' ? nextStage.labelAr : nextStage.label}`}
                    </span>
                    {isReady ? (
                      <Check className="w-4 h-4" />
                    ) : lang === 'ar' ? (
                      <ArrowLeft className="w-4 h-4" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}
                  </button>
                )}
              </article>
            );
          })}
        </main>
      )}

      {/* Tab 2: Today's Tasks */}
      {activeTab === 'tasks' && (
        <section className="px-4 py-2 flex flex-col gap-3">
          <h2 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface">
            {t.mobileTasksTitle}
          </h2>
          {tasks.map((task) => (
            <label
              key={task.id}
              className="flex items-start gap-3 p-3.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant cursor-pointer"
            >
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => onToggleTask(task.id)}
                className="mt-0.5 rounded border-light-outline text-light-primary focus:ring-light-primary"
              />
              <div className="text-[12px]">
                <p
                  className={`font-medium text-light-on-surface ${
                    task.done ? 'line-through text-light-outline' : ''
                  }`}
                >
                  {task.title}
                </p>
                <p className="text-light-on-surface-variant">{task.meta}</p>
              </div>
            </label>
          ))}
        </section>
      )}

      {/* Tab 3: Customer Search & Quick Profile */}
      {activeTab === 'clients' && (
        <section className="px-4 py-2 flex flex-col gap-3">
          <h2 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface">
            {t.mobileClientsTitle}
          </h2>
          {filteredCustomers.map((cust) => {
            const cmdCount = orders.filter((o) => o.customerId === cust.id).length;
            return (
              <article
                key={cust.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-title text-[16px] font-semibold text-light-on-surface truncate">
                    {cust.name}
                  </p>
                  <p className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                    {cust.phone} · {t.chest} {cust.measurements.chest} cm
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-[11px] font-semibold shrink-0">
                  {cmdCount}
                </span>
              </article>
            );
          })}
        </section>
      )}

      {/* Tab 4: Mobile Bureau Overview */}
      {activeTab === 'bureau' && (
        <section className="px-4 py-2 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface">
              {t.mobileSummaryTitle}
            </h2>
            <button
              type="button"
              onClick={onOpenNewOrder}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-[12px] font-medium"
            >
              <Plus className="w-4 h-4" />
              <span>{t.mobileNewShort}</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5">
              <span className="font-label text-[11px] text-light-on-surface-variant">
                {t.mobileInProgress}
              </span>
              <p className="font-headline text-[24px] font-semibold text-light-on-surface tabular-nums">
                {orders.filter((o) => o.stage !== 'livre').length}
              </p>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5">
              <span className="font-label text-[11px] text-light-on-surface-variant">
                {t.kpiDelayed}
              </span>
              <p className="font-headline text-[24px] font-semibold text-light-error tabular-nums">
                {orders.filter((o) => o.delay).length}
              </p>
            </div>
            <div className="col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5">
              <span className="font-label text-[11px] text-light-on-surface-variant">
                {t.mobilePendingBalances}
              </span>
              <p className="font-headline text-[22px] font-semibold text-light-primary tabular-nums">
                {orders
                  .reduce((acc, o) => acc + Math.max(0, o.total - o.paid), 0)
                  .toLocaleString('fr-FR')}{' '}
                {t.currency}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Bottom Navigation (compact <= 56px height) */}
      <nav className="fixed bottom-0 inset-x-0 h-14 bg-light-surface-container-lowest border-t border-light-outline-variant px-2 grid grid-cols-4 gap-1 z-30">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`flex flex-col items-center justify-center gap-0.5 ${
            activeTab === 'orders' ? 'text-light-primary' : 'text-light-on-surface-variant'
          }`}
        >
          <ReceiptText className="w-5 h-5" />
          <span className="font-label text-[11px] font-semibold">{t.mobileTabOrders}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tasks')}
          className={`flex flex-col items-center justify-center gap-0.5 ${
            activeTab === 'tasks' ? 'text-light-primary' : 'text-light-on-surface-variant'
          }`}
        >
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-label text-[11px] font-semibold">{t.mobileTabTasks}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('clients')}
          className={`flex flex-col items-center justify-center gap-0.5 ${
            activeTab === 'clients' ? 'text-light-primary' : 'text-light-on-surface-variant'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="font-label text-[11px] font-semibold">{t.mobileTabClients}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('bureau')}
          className={`flex flex-col items-center justify-center gap-0.5 ${
            activeTab === 'bureau' ? 'text-light-primary' : 'text-light-on-surface-variant'
          }`}
        >
          <Monitor className="w-5 h-5" />
          <span className="font-label text-[11px] font-semibold">{t.mobileTabDesktop}</span>
        </button>
      </nav>
    </div>
  );
};
