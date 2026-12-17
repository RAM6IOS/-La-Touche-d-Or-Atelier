import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckSquare,
  Kanban,
  Plus,
  Sparkles,
  Truck,
  Wallet,
} from 'lucide-react';
import { MONTHLY_STATS } from '../data/seedData';
import { TRANSLATIONS, type Lang } from '../i18n';
import type {
  Appointment,
  AtelierOrder,
  AtelierTask,
  Customer,
  NavSection,
  ProductionStage,
} from '../types';

interface DashboardViewProps {
  orders: AtelierOrder[];
  tasks: AtelierTask[];
  appointments: Appointment[];
  customers: Customer[];
  stages: ProductionStage[];
  searchQuery: string;
  lang: Lang;
  onNavigate: (section: NavSection) => void;
  onSelectOrder: (ref: string) => void;
  onToggleTask: (id: string) => void;
  onAddTask: (title: string, meta: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  orders,
  tasks,
  appointments,
  customers,
  stages,
  searchQuery,
  lang,
  onNavigate,
  onSelectOrder,
  onToggleTask,
  onAddTask,
}) => {
  const t = TRANSLATIONS[lang];
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(MONTHLY_STATS.length - 1);

  const activeOrdersCount = orders.filter((o) => o.stage !== 'livre').length;
  const newOrdersCount = orders.filter(
    (o) => o.stage === 'nouvelle' || o.stage === 'design'
  ).length;
  const toDeliverCount = orders.filter(
    (o) => o.stage === 'pret' || o.stage === 'finition'
  ).length;
  const delayedCount = orders.filter((o) => o.delay).length;
  const upcomingAppointments = appointments.filter((a) => !a.completed);
  const todayFittingsCount = upcomingAppointments.filter(
    (a) => a.type === 'Essayage' && a.date === '16/12/2026'
  ).length;

  const ordersWithBalance = orders.filter((o) => o.total - o.paid > 0);
  const totalPendingDzd = ordersWithBalance.reduce(
    (acc, o) => acc + Math.max(0, o.total - o.paid),
    0
  );

  const q = searchQuery.trim().toLowerCase();
  const filteredOrders = orders.filter(
    (o) =>
      !q ||
      o.ref.toLowerCase().includes(q) ||
      o.client.toLowerCase().includes(q) ||
      o.title.toLowerCase().includes(q) ||
      o.cat.toLowerCase().includes(q)
  );

  const completedTasksCount = tasks.filter((tk) => tk.done).length;

  const prepCount = orders.filter((o) =>
    ['nouvelle', 'design', 'mesures', 'tissu', 'coupe'].includes(o.stage)
  ).length;
  const craftCount = orders.filter((o) =>
    ['couture', 'broderie'].includes(o.stage)
  ).length;
  const fittingCount = orders.filter((o) =>
    ['essayage', 'retouches', 'finition'].includes(o.stage)
  ).length;
  const readyCount = orders.filter((o) => o.stage === 'pret').length;
  const totalActiveForBars = Math.max(1, prepCount + craftCount + fittingCount + readyCount);

  const getStageLabel = (stageId: string) => {
    const st = stages.find((s) => s.id === stageId);
    if (!st) return stageId;
    return lang === 'ar' ? st.labelAr : st.label;
  };

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask(
      newTaskTitle,
      lang === 'ar' ? 'ورشة البليدة · أولوية اليوم' : 'Atelier Blida · Priorité jour'
    );
    setNewTaskTitle('');
  };

  const activeMonth = MONTHLY_STATS[selectedMonthIdx];

  return (
    <main className="flex-1 p-6 flex flex-col gap-6">
      {/* Page Title Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] leading-[36px] font-semibold tracking-tight text-light-on-surface">
            {t.pageTitle}
          </h1>
          <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
            {t.pageSubtitle}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('production')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-150 whitespace-nowrap"
          >
            <Kanban className="w-[18px] h-[18px] text-light-primary" />
            <span className="font-label text-[14px] font-medium">{t.openKanban}</span>
          </button>
        </div>
      </div>

      {/* 6 Summary KPI Cards */}
      <section
        aria-label={lang === 'ar' ? 'المؤشرات الرئيسية' : 'Indicateurs clés'}
        className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4"
      >
        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="text-start bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col justify-between gap-2 hover:border-antique-gold transition-colors"
        >
          <div className="w-full flex items-center justify-between gap-2">
            <span className="font-label text-[12px] font-medium text-light-on-surface-variant">
              {t.kpiActive}
            </span>
            <CheckSquare className="w-[18px] h-[18px] text-light-primary shrink-0" />
          </div>
          <p className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
            {activeOrdersCount}
          </p>
          <span className="font-body text-[12px] text-success">{t.kpiActiveSub}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('production')}
          className="text-start bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col justify-between gap-2 hover:border-antique-gold transition-colors"
        >
          <div className="w-full flex items-center justify-between gap-2">
            <span className="font-label text-[12px] font-medium text-light-on-surface-variant">
              {t.kpiNew}
            </span>
            <Sparkles className="w-[18px] h-[18px] text-light-primary shrink-0" />
          </div>
          <p className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
            {newOrdersCount}
          </p>
          <span className="font-body text-[12px] text-light-on-surface-variant">{t.kpiNewSub}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('production')}
          className="text-start bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col justify-between gap-2 hover:border-antique-gold transition-colors"
        >
          <div className="w-full flex items-center justify-between gap-2">
            <span className="font-label text-[12px] font-medium text-light-on-surface-variant">
              {t.kpiToDeliver}
            </span>
            <Truck className="w-[18px] h-[18px] text-success shrink-0" />
          </div>
          <p className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
            {toDeliverCount}
          </p>
          <span className="font-body text-[12px] text-light-on-surface-variant">
            {t.kpiToDeliverSub}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('production')}
          className="text-start bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col justify-between gap-2 hover:border-light-error transition-colors"
        >
          <div className="w-full flex items-center justify-between gap-2">
            <span className="font-label text-[12px] font-medium text-light-on-surface-variant">
              {t.kpiDelayed}
            </span>
            <AlertTriangle className="w-[18px] h-[18px] text-light-error shrink-0" />
          </div>
          <p className="font-headline text-[28px] leading-[36px] font-semibold text-light-error tabular-nums">
            {delayedCount}
          </p>
          <span className="font-body text-[12px] text-light-error">
            {delayedCount > 0 ? t.kpiDelayedSub : t.kpiNoDelay}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('calendar')}
          className="text-start bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col justify-between gap-2 hover:border-antique-gold transition-colors"
        >
          <div className="w-full flex items-center justify-between gap-2">
            <span className="font-label text-[12px] font-medium text-light-on-surface-variant">
              {t.kpiAppointments}
            </span>
            <Calendar className="w-[18px] h-[18px] text-light-primary shrink-0" />
          </div>
          <p className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
            {upcomingAppointments.length}
          </p>
          <span className="font-body text-[12px] text-light-on-surface-variant">
            {todayFittingsCount} {t.kpiAppointmentsToday}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('payments')}
          className="text-start bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col justify-between gap-2 hover:border-antique-gold transition-colors"
        >
          <div className="w-full flex items-center justify-between gap-2">
            <span className="font-label text-[12px] font-medium text-light-on-surface-variant">
              {t.kpiPayments}
            </span>
            <Wallet className="w-[18px] h-[18px] text-warning shrink-0" />
          </div>
          <p className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
            {totalPendingDzd.toLocaleString('fr-FR')} {t.currency}
          </p>
          <span className="font-body text-[12px] text-warning">
            {ordersWithBalance.length} {t.kpiPaymentsSub}
          </span>
        </button>
      </section>

      {/* Row 2: Recent Orders Table (8 cols) + Today's Tasks (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md flex flex-col">
          <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between gap-4">
            <div>
              <h2 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
                {t.recentOrders}
              </h2>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                {t.recentOrdersSub}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('production')}
              className="text-[12px] font-label font-medium text-light-primary hover:underline whitespace-nowrap"
            >
              {t.seeAllKanban}
            </button>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th scope="col" className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                    {t.colRef}
                  </th>
                  <th scope="col" className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                    {t.colClient}
                  </th>
                  <th scope="col" className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                    {t.colOutfit}
                  </th>
                  <th scope="col" className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                    {t.colStage}
                  </th>
                  <th scope="col" className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                    {t.colDelivery}
                  </th>
                  <th scope="col" className="px-4 py-3 text-end font-label text-[12px] font-medium text-light-on-surface-variant">
                    {t.colBalance}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredOrders.slice(0, 6).map((order) => {
                  const balance = Math.max(0, order.total - order.paid);
                  const isReady = order.stage === 'pret' || order.stage === 'livre';
                  return (
                    <tr
                      key={order.ref}
                      onClick={() => onSelectOrder(order.ref)}
                      className="hover:bg-light-surface-container-low transition-colors duration-150 cursor-pointer"
                    >
                      <td className="px-4 py-3">
                        <span className="font-mono text-[13px] font-medium text-light-primary tabular-nums whitespace-nowrap">
                          {order.ref}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-body text-[14px] text-light-on-surface whitespace-nowrap">
                          {order.client}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-body text-[14px] text-light-on-surface-variant">
                          {order.title}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {order.delay ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-[11px] font-semibold whitespace-nowrap">
                            {t.delayLabel} {order.delayDays ?? 2}j
                          </span>
                        ) : isReady ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px] font-semibold whitespace-nowrap">
                            {getStageLabel(order.stage)}
                          </span>
                        ) : (
                          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-[11px] font-semibold whitespace-nowrap">
                            {getStageLabel(order.stage)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`font-mono text-[11px] tabular-nums whitespace-nowrap ${
                            order.delay ? 'text-light-error' : 'text-light-on-surface-variant'
                          }`}
                        >
                          {order.date}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-end">
                        <span
                          className={`font-mono text-[13px] font-medium tabular-nums whitespace-nowrap ${
                            balance === 0 ? 'text-success' : 'text-light-on-surface'
                          }`}
                        >
                          {balance.toLocaleString('fr-FR')} {t.currency}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[13px] text-light-on-surface-variant">
                      {lang === 'ar'
                        ? `لا توجد طلبات مطابقة لـ « ${searchQuery} ».`
                        : `Aucune commande trouvée pour « ${searchQuery} ».`}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Tâches du jour */}
        <section className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
              {t.todaysTasks}
            </h2>
            <span className="font-label text-[12px] font-medium text-light-primary tabular-nums">
              {completedTasksCount} / {tasks.length} {t.tasksDone}
            </span>
          </div>
          <ul className="flex flex-col gap-2.5 flex-1">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-start gap-3 p-2.5 rounded bg-light-surface-container-low"
              >
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => onToggleTask(task.id)}
                  className="mt-0.5 rounded border-light-outline text-light-primary focus:ring-light-primary cursor-pointer"
                />
                <div className="text-[12px] leading-[16px]">
                  <p
                    className={`font-medium text-light-on-surface ${
                      task.done ? 'line-through text-light-outline' : ''
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="text-light-on-surface-variant">{task.meta}</p>
                </div>
              </li>
            ))}
          </ul>
          <form onSubmit={handleTaskSubmit} className="flex gap-2 pt-2 border-t border-light-outline-variant">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder={t.newTaskPlaceholder}
              className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 text-[12px] text-light-on-surface focus:border-light-primary focus:outline-none"
            />
            <button
              type="submit"
              aria-label={t.newTaskPlaceholder}
              className="px-2.5 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>
        </section>
      </div>

      {/* Row 3: Production Status Overview (4 cols) + Upcoming Deliveries (4 cols) + Monthly Stats Chart (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4">
          <h2 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
            {t.prodOverview}
          </h2>
          <div className="flex flex-col gap-3.5">
            <div>
              <div className="flex justify-between text-[12px] mb-1">
                <span className="text-light-on-surface">{t.phaseCutFabric}</span>
                <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                  {prepCount} {t.ordersUnit}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-antique-gold rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(10, Math.round((prepCount / totalActiveForBars) * 100))}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[12px] mb-1">
                <span className="text-light-on-surface">{t.phaseCraftFetla}</span>
                <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                  {craftCount} {t.ordersUnit}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-light-primary rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(10, Math.round((craftCount / totalActiveForBars) * 100))}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[12px] mb-1">
                <span className="text-light-on-surface">{t.phaseFittingRetouch}</span>
                <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                  {fittingCount} {t.ordersUnit}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-warning rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(10, Math.round((fittingCount / totalActiveForBars) * 100))}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[12px] mb-1">
                <span className="text-light-on-surface">{t.phaseReady}</span>
                <span className="font-mono text-[11px] text-success tabular-nums">
                  {readyCount} {t.ordersUnit}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-success rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(10, Math.round((readyCount / totalActiveForBars) * 100))}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Livraisons & Activité récente */}
        <section className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4">
          <h2 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
            {t.deliveriesActivity}
          </h2>
          <ul className="divide-y divide-light-outline-variant text-[12px]">
            {orders
              .filter((o) => o.stage === 'pret' || o.stage === 'essayage')
              .slice(0, 2)
              .map((o) => {
                const bal = Math.max(0, o.total - o.paid);
                return (
                  <li key={o.ref}>
                    <button
                      type="button"
                      onClick={() => onSelectOrder(o.ref)}
                      className="w-full text-start py-2.5 flex items-center justify-between gap-2 hover:bg-light-surface-container-low px-1 rounded transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-light-on-surface truncate">
                          {o.cat} · {o.client}
                        </p>
                        <p className="text-light-on-surface-variant truncate">
                          {lang === 'ar' ? 'التسليم' : 'Livraison'} {o.date.slice(0, 5)} ·{' '}
                          {bal === 0
                            ? t.paidInFull
                            : `${t.colBalance} ${bal.toLocaleString('fr-FR')} ${t.currency}`}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold shrink-0 ${
                          bal === 0
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {o.stage === 'pret' ? t.readyBadge : t.depositBadge}
                      </span>
                    </button>
                  </li>
                );
              })}
            <li>
              <button
                type="button"
                onClick={() => onNavigate('measurements')}
                className="w-full text-start py-2.5 flex items-center justify-between gap-2 hover:bg-light-surface-container-low px-1 rounded transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-medium text-light-on-surface truncate">
                    {lang === 'ar' ? 'مقاسات جديدة' : 'Nouvelles mesures'} ·{' '}
                    {customers[4]?.name ?? 'Mme Lynda Belkacem'}
                  </p>
                  <p className="text-light-on-surface-variant truncate">
                    {lang === 'ar' ? 'سُجلت بواسطة' : 'Enregistrées par'}{' '}
                    {customers[4]?.measuredBy ?? 'Samira Boudiaf'}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-[11px] font-semibold shrink-0">
                  {t.measurementsBadge}
                </span>
              </button>
            </li>
          </ul>
        </section>

        {/* Statistiques mensuelles des commandes */}
        <section className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
                {t.monthlyStats}
              </h2>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                {t.monthlyStatsSub}
              </p>
            </div>
            <span className="font-mono text-[13px] font-medium text-light-primary tabular-nums">
              +18%
            </span>
          </div>

          <div className="flex items-end justify-between gap-3 h-32 pt-2">
            {MONTHLY_STATS.map((stat, idx) => {
              const isSelected = idx === selectedMonthIdx;
              const isHighlight = idx >= 3;
              return (
                <button
                  key={stat.monthFr}
                  type="button"
                  onClick={() => setSelectedMonthIdx(idx)}
                  className="flex-1 flex flex-col items-center gap-1.5 group focus:outline-none"
                  title={`${lang === 'ar' ? stat.monthAr : stat.monthFr} : ${stat.ordersCount} · ${stat.revenueDzd.toLocaleString('fr-FR')} ${t.currency}`}
                >
                  <div
                    className={`w-full rounded-t transition-opacity ${stat.heightClass} ${
                      idx === MONTHLY_STATS.length - 1
                        ? 'bg-light-primary'
                        : isHighlight
                          ? 'bg-antique-gold'
                          : 'bg-light-surface-variant'
                    } ${isSelected ? 'ring-2 ring-light-primary ring-offset-1' : 'opacity-90 group-hover:opacity-100'}`}
                  />
                  <span
                    className={`font-label text-[11px] font-semibold ${
                      isSelected ? 'text-light-primary' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {lang === 'ar' ? stat.monthAr : stat.monthFr}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between text-[12px]">
            <span className="text-light-on-surface-variant">
              {lang === 'ar' ? activeMonth.monthAr : activeMonth.monthFr} 2026 ·{' '}
              <span className="font-mono tabular-nums font-medium text-light-on-surface">
                {activeMonth.ordersCount} {t.deliveredUnit}
              </span>
            </span>
            <span className="font-mono font-semibold text-light-primary tabular-nums">
              {activeMonth.revenueDzd.toLocaleString('fr-FR')} {t.currency}
            </span>
          </div>
        </section>
      </div>
    </main>
  );
};
