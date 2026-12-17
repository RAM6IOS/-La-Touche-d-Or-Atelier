import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { STAFF_MEMBERS } from '../data/seedData';
import { TRANSLATIONS, type Lang } from '../i18n';
import type { AtelierOrder, ProductionStage, StageId } from '../types';

interface OrderDrawerProps {
  order: AtelierOrder | null;
  stages: ProductionStage[];
  lang: Lang;
  onClose: () => void;
  onAdvanceStage: (ref: string) => void;
  onMoveStage: (ref: string, stageId: StageId) => void;
  onUpdateDetails: (
    ref: string,
    patch: Partial<Pick<AtelierOrder, 'fittingNotes' | 'staff' | 'delay'>>
  ) => void;
  onRecordPayment: (ref: string, amount: number) => void;
  onToast: (msg: string) => void;
}

export const OrderDrawer: React.FC<OrderDrawerProps> = ({
  order,
  stages,
  lang,
  onClose,
  onAdvanceStage,
  onMoveStage,
  onUpdateDetails,
  onRecordPayment,
  onToast,
}) => {
  const t = TRANSLATIONS[lang];
  const [payAmount, setPayAmount] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (order) {
      setNotes(order.fittingNotes);
      setPayAmount('');
    }
  }, [order]);

  if (!order) return null;

  const enabledStages = stages.filter((s) => s.enabled);
  const currentStage = stages.find((s) => s.id === order.stage);
  const currentStageIdx = enabledStages.findIndex((s) => s.id === order.stage);
  const isFinalStage = currentStageIdx === enabledStages.length - 1;
  const balance = Math.max(0, order.total - order.paid);

  const handleRecordPay = () => {
    const amt = Number(payAmount) || 0;
    if (amt <= 0) return;
    onRecordPayment(order.ref, amt);
    setPayAmount('');
    onToast(
      lang === 'ar'
        ? `تم تسجيل دفعة بقيمة ${amt.toLocaleString('fr-FR')} دج`
        : `Paiement de ${amt.toLocaleString('fr-FR')} DZD enregistré`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-deep-charcoal/40 flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-light-surface-container-lowest border-s border-light-outline-variant min-h-screen p-6 flex flex-col gap-5 overflow-y-auto shadow-xl">
        <div className="flex items-start justify-between border-b border-light-outline-variant pb-4 gap-3">
          <div className="min-w-0">
            <span className="font-mono text-[13px] text-light-primary tabular-nums">
              {order.ref}
            </span>
            <h2 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface">
              {order.title}
            </h2>
            <p className="font-body text-[12px] text-light-on-surface-variant mt-0.5">
              {order.client} · {order.phone}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low shrink-0"
            aria-label={t.cancelBtn}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stage & Progress */}
        <div className="bg-light-surface-container-low rounded-md p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-[12px] font-medium text-light-on-surface-variant">
              {t.currentStage}
            </span>
            <select
              value={order.stage}
              onChange={(e) => {
                const next = e.target.value as StageId;
                onMoveStage(order.ref, next);
                const st = stages.find((s) => s.id === next);
                onToast(
                  `${order.ref} → ${st ? (lang === 'ar' ? st.labelAr : st.label) : next}`
                );
              }}
              className="px-2.5 py-1 rounded bg-light-surface-variant text-light-on-surface-variant font-label text-[11px] font-semibold border border-light-outline-variant focus:outline-none focus:border-light-primary"
            >
              {enabledStages.map((s) => (
                <option key={s.id} value={s.id}>
                  {lang === 'ar' ? s.labelAr : s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-light-on-surface-variant">{t.assignedStaff}</span>
            <select
              value={order.staff}
              onChange={(e) => {
                onUpdateDetails(order.ref, { staff: e.target.value });
                onToast(
                  lang === 'ar'
                    ? `تم تعيين الخياطة: ${e.target.value}`
                    : `Couturière mise à jour : ${e.target.value}`
                );
              }}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-0.5 text-[12px] font-medium text-light-on-surface"
            >
              {STAFF_MEMBERS.map((staff) => (
                <option key={staff} value={staff}>
                  {staff}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-light-on-surface-variant">{t.expectedDelivery}</span>
            <span className="font-mono text-[11px] text-light-on-surface tabular-nums">
              {order.date}
            </span>
          </div>
          <label className="flex items-center justify-between text-[12px] pt-1 border-t border-light-outline-variant cursor-pointer">
            <span className="text-light-on-surface-variant">{t.reportDelay}</span>
            <input
              type="checkbox"
              checked={order.delay}
              onChange={(e) => onUpdateDetails(order.ref, { delay: e.target.checked })}
              className="rounded border-light-outline text-light-error focus:ring-light-error"
            />
          </label>
        </div>

        {/* Measurements & Craft Details */}
        <div className="flex flex-col gap-2">
          <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
            {t.measurementsAndCraft}
          </h3>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 rounded bg-light-surface-container-low border border-light-outline-variant">
              <span className="block font-label text-[11px] font-semibold text-light-on-surface-variant">
                {t.chest}
              </span>
              <span className="font-mono text-[13px] font-medium text-light-on-surface tabular-nums">
                {order.measurements.chest} cm
              </span>
            </div>
            <div className="p-2 rounded bg-light-surface-container-low border border-light-outline-variant">
              <span className="block font-label text-[11px] font-semibold text-light-on-surface-variant">
                {t.waist}
              </span>
              <span className="font-mono text-[13px] font-medium text-light-on-surface tabular-nums">
                {order.measurements.waist} cm
              </span>
            </div>
            <div className="p-2 rounded bg-light-surface-container-low border border-light-outline-variant">
              <span className="block font-label text-[11px] font-semibold text-light-on-surface-variant">
                {t.shoulders}
              </span>
              <span className="font-mono text-[13px] font-medium text-light-on-surface tabular-nums">
                {order.measurements.shoulders} cm
              </span>
            </div>
          </div>
          <p className="text-[12px] text-light-on-surface-variant mt-1">{order.craft}</p>
        </div>

        {/* Fitting Notes */}
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] font-medium text-light-on-surface">
            {t.fittingNotesLabel}
          </span>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={() => {
              if (notes !== order.fittingNotes) {
                onUpdateDetails(order.ref, { fittingNotes: notes });
                onToast(
                  lang === 'ar' ? 'تم حفظ ملاحظات القياس' : 'Notes d’essayage enregistrées'
                );
              }
            }}
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-2.5 text-[12px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
          />
        </label>

        {/* Payment Tracking */}
        <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
              {t.paymentTracking}
            </h3>
            <span
              className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold ${
                balance === 0
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              {balance === 0 ? t.paidInFull : t.depositPaid}
            </span>
          </div>
          <div className="flex justify-between text-[12px]">
            <span className="text-light-on-surface-variant">{t.totalPrice}</span>
            <span className="font-mono text-[13px] text-light-on-surface tabular-nums">
              {order.total.toLocaleString('fr-FR')} {t.currency}
            </span>
          </div>
          <div className="flex justify-between text-[12px]">
            <span className="text-light-on-surface-variant">{t.paidAmount}</span>
            <span className="font-mono text-[13px] text-success tabular-nums">
              {order.paid.toLocaleString('fr-FR')} {t.currency}
            </span>
          </div>
          <div className="flex justify-between text-[14px] font-semibold border-t border-light-outline-variant pt-2">
            <span className="text-light-on-surface">{t.remainingBalance}</span>
            <span className="font-mono text-[13px] text-light-primary tabular-nums">
              {balance.toLocaleString('fr-FR')} {t.currency}
            </span>
          </div>
          {balance > 0 && (
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                max={balance}
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                placeholder={t.amountPlaceholder}
                className="flex-1 rounded border border-light-outline-variant px-3 py-1.5 text-[12px] font-mono bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={handleRecordPay}
                className="px-3.5 py-1.5 rounded bg-light-surface-variant text-light-on-surface font-label text-[12px] font-medium hover:bg-antique-gold hover:text-deep-charcoal transition-colors"
              >
                {t.recordPaymentBtn}
              </button>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-auto pt-4 border-t border-light-outline-variant flex items-center gap-3">
          <button
            type="button"
            disabled={isFinalStage}
            onClick={() => onAdvanceStage(order.ref)}
            className={`flex-1 px-4 py-2.5 rounded font-label text-[14px] font-medium transition-colors ${
              isFinalStage
                ? 'bg-success-container text-on-success-container cursor-default'
                : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
            }`}
          >
            {isFinalStage
              ? `${currentStage ? (lang === 'ar' ? currentStage.labelAr : currentStage.label) : ''}`
              : t.nextStageBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
