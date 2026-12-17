import React, { useState } from 'react';
import { X } from 'lucide-react';
import { STAFF_MEMBERS } from '../data/seedData';
import { TRANSLATIONS, type Lang } from '../i18n';
import type { GarmentCategory } from '../types';

interface NewOrderModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onCreate: (payload: {
    client: string;
    phone: string;
    cat: GarmentCategory;
    title: string;
    date: string;
    total: number;
    deposit: number;
    staff: string;
  }) => void;
}

export const NewOrderModal: React.FC<NewOrderModalProps> = ({
  open,
  lang,
  onClose,
  onCreate,
}) => {
  const t = TRANSLATIONS[lang];
  const [client, setClient] = useState('');
  const [phone, setPhone] = useState('0554 00 11 22');
  const [cat, setCat] = useState<GarmentCategory>('Karakou');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('05/01/2027');
  const [total, setTotal] = useState(75000);
  const [deposit, setDeposit] = useState(30000);
  const [staff, setStaff] = useState(STAFF_MEMBERS[0]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!client.trim()) return;
    onCreate({
      client,
      phone,
      cat,
      title: title.trim() || `${cat} Sur Mesure`,
      date,
      total: Number(total) || 0,
      deposit: Number(deposit) || 0,
      staff,
    });
    setClient('');
    setTitle('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-deep-charcoal/50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg w-full max-w-lg p-6 flex flex-col gap-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
          <h3 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface">
            {t.newOrderTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
            aria-label={t.cancelBtn}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium text-light-on-surface">
                {t.colClient}
              </span>
              <input
                type="text"
                required
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder={lang === 'ar' ? 'مثال: السيدة أمل بوزيد' : 'Ex. Mme Amel Bouzid'}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-[14px] focus:border-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium text-light-on-surface">
                {lang === 'ar' ? 'رقم الهاتف' : 'Téléphone'}
              </span>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-[14px] font-mono focus:border-light-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium text-light-on-surface">
                {lang === 'ar' ? 'فئة اللباس' : 'Catégorie de tenue'}
              </span>
              <select
                value={cat}
                onChange={(e) => setCat(e.target.value as GarmentCategory)}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-[14px] focus:border-light-primary focus:outline-none"
              >
                <option value="Karakou">Karakou / كاراكو</option>
                <option value="Caftan">Caftan / قفطان</option>
                <option value="Blousa">Blousa / بلوزة</option>
                <option value="Robe Berbère">Robe Berbère / جبة قبائلية</option>
                <option value="Gandoura">Gandoura / قندورة</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium text-light-on-surface">
                {lang === 'ar' ? 'الموديل / الوصف' : 'Modèle / Intitulé'}
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={lang === 'ar' ? 'كاراكو قطيفة أخضر زمردي' : 'Ex. Karakou Velours Grenat'}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-[14px] focus:border-light-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium text-light-on-surface">
                {t.assignedStaff}
              </span>
              <select
                value={staff}
                onChange={(e) => setStaff(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-[14px] focus:border-light-primary focus:outline-none"
              >
                {STAFF_MEMBERS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium text-light-on-surface">
                {t.expectedDelivery}
              </span>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-[14px] font-mono focus:border-light-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium text-light-on-surface">
                {t.totalPrice} ({t.currency})
              </span>
              <input
                type="number"
                value={total}
                onChange={(e) => setTotal(Number(e.target.value))}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-[14px] font-mono focus:border-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium text-light-on-surface">
                {lang === 'ar' ? 'العربون المدفوع' : 'Acompte versé'} ({t.currency})
              </span>
              <input
                type="number"
                value={deposit}
                onChange={(e) => setDeposit(Number(e.target.value))}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-[14px] font-mono focus:border-light-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-light-outline-variant text-light-on-surface font-label text-[14px] font-medium hover:bg-light-surface-container-low"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-[14px] font-medium hover:bg-light-primary-container"
            >
              {t.createOrderBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
