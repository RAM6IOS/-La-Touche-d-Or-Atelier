import React, { useState } from 'react';
import { Plus, Ruler, Save, UserPlus } from 'lucide-react';
import type { AtelierOrder, Customer, Measurements } from '../types';

interface CustomersViewProps {
  customers: Customer[];
  orders: AtelierOrder[];
  searchQuery: string;
  onAddCustomer: (payload: {
    name: string;
    phone: string;
    city: string;
    notes: string;
    measurements: Measurements;
  }) => void;
  onSelectOrder: (ref: string) => void;
  onToast: (msg: string) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  orders,
  searchQuery,
  onAddCustomer,
  onSelectOrder,
  onToast,
}) => {
  const [selectedId, setSelectedId] = useState<string>(customers[0]?.id ?? '');
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Blida');
  const [notes, setNotes] = useState('');

  const q = searchQuery.trim().toLowerCase();
  const filtered = customers.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q)
  );

  const selectedCustomer =
    filtered.find((c) => c.id === selectedId) ?? filtered[0] ?? null;

  const customerOrders = selectedCustomer
    ? orders.filter((o) => o.customerId === selectedCustomer.id)
    : [];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddCustomer({
      name,
      phone: phone || '0550 00 00 00',
      city,
      notes,
      measurements: { chest: 92, waist: 72, hips: 98, shoulders: 39, length: 142, sleeve: 58 },
    });
    onToast(`Cliente ${name} ajoutée au répertoire`);
    setName('');
    setPhone('');
    setNotes('');
    setShowAddForm(false);
  };

  return (
    <main className="flex-1 p-6 flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface">
            Répertoire des clientes
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant">
            {customers.length} fiches clientes enregistrées · Maison La Touche d&apos;Or, Blida
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-[14px] font-medium transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          <span>Nouvelle cliente</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
        >
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-medium text-light-on-surface">
              Nom complet
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mme..."
              className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-[14px]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-medium text-light-on-surface">
              Téléphone
            </span>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0554 00 00 00"
              className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-[14px] font-mono"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-medium text-light-on-surface">
              Ville / Quartier
            </span>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-[14px]"
            />
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-[14px] font-medium hover:bg-light-primary-container"
            >
              Enregistrer
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-2 rounded border border-light-outline-variant text-light-on-surface font-label text-[14px]"
            >
              Annuler
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Customer List */}
        <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                  Cliente
                </th>
                <th className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                  Téléphone
                </th>
                <th className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                  Ville
                </th>
                <th className="px-4 py-3 text-end font-label text-[12px] font-medium text-light-on-surface-variant">
                  Commandes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.map((cust) => {
                const count = orders.filter((o) => o.customerId === cust.id).length;
                const isSelected = selectedCustomer?.id === cust.id;
                return (
                  <tr
                    key={cust.id}
                    onClick={() => setSelectedId(cust.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-light-surface-variant/60'
                        : 'hover:bg-light-surface-container-low'
                    }`}
                  >
                    <td className="px-4 py-3 font-body text-[14px] font-medium text-light-on-surface">
                      {cust.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                      {cust.phone}
                    </td>
                    <td className="px-4 py-3 font-body text-[13px] text-light-on-surface-variant">
                      {cust.city}
                    </td>
                    <td className="px-4 py-3 text-end font-mono text-[13px] font-medium text-light-primary tabular-nums">
                      {count}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        {/* Selected Customer Profile */}
        {selectedCustomer && (
          <section className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4">
            <div className="border-b border-light-outline-variant pb-3">
              <h2 className="font-headline text-[22px] font-semibold text-light-on-surface">
                {selectedCustomer.name}
              </h2>
              <p className="font-mono text-[12px] text-light-on-surface-variant tabular-nums mt-0.5">
                {selectedCustomer.phone} · {selectedCustomer.city}
              </p>
            </div>

            <div>
              <h3 className="font-label text-[12px] font-semibold text-light-on-surface-variant mb-2">
                Dernières mesures ({selectedCustomer.lastMeasured})
              </h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded bg-light-surface-container-low border border-light-outline-variant">
                  <span className="block text-[11px] text-light-on-surface-variant">Poitrine</span>
                  <span className="font-mono text-[13px] font-medium tabular-nums">
                    {selectedCustomer.measurements.chest} cm
                  </span>
                </div>
                <div className="p-2 rounded bg-light-surface-container-low border border-light-outline-variant">
                  <span className="block text-[11px] text-light-on-surface-variant">Taille</span>
                  <span className="font-mono text-[13px] font-medium tabular-nums">
                    {selectedCustomer.measurements.waist} cm
                  </span>
                </div>
                <div className="p-2 rounded bg-light-surface-container-low border border-light-outline-variant">
                  <span className="block text-[11px] text-light-on-surface-variant">Hanches</span>
                  <span className="font-mono text-[13px] font-medium tabular-nums">
                    {selectedCustomer.measurements.hips} cm
                  </span>
                </div>
              </div>
            </div>

            {selectedCustomer.notes && (
              <p className="text-[13px] text-light-on-surface-variant bg-light-surface-container-low p-3 rounded">
                {selectedCustomer.notes}
              </p>
            )}

            <div className="flex flex-col gap-2">
              <h3 className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Historique des commandes ({customerOrders.length})
              </h3>
              {customerOrders.map((ord) => (
                <button
                  key={ord.ref}
                  type="button"
                  onClick={() => onSelectOrder(ord.ref)}
                  className="text-start p-3 rounded border border-light-outline-variant hover:border-antique-gold bg-light-surface-container-low flex items-center justify-between gap-2 transition-colors"
                >
                  <div>
                    <p className="font-mono text-[12px] text-light-primary tabular-nums">
                      {ord.ref}
                    </p>
                    <p className="font-body text-[13px] font-medium text-light-on-surface">
                      {ord.title}
                    </p>
                  </div>
                  <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                    {ord.date}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

interface MeasurementsViewProps {
  customers: Customer[];
  currentUserName: string;
  onUpdateMeasurements: (
    customerId: string,
    measurements: Measurements,
    measuredBy: string
  ) => void;
  onToast: (msg: string) => void;
}

const GARMENT_TEMPLATES = [
  { name: 'Karakou Algérois', focus: 'Épaules, tour de poitrine, longueur veste & sarouel' },
  { name: 'Blousa Oranaise', focus: 'Tour de buste, emmanchure, tombé fluide' },
  { name: 'Caftan Broderie Fetla', focus: 'Taille cintrée (Mdemma), longueur totale, manches' },
  { name: 'Robe Berbère Kabyle', focus: 'Carrure, ampleur jupe, longueur ceinture' },
  { name: 'Gandoura Constantinoise', focus: 'Ligne d’épaules, longueur traîne, col' },
];

export const MeasurementsView: React.FC<MeasurementsViewProps> = ({
  customers,
  currentUserName,
  onUpdateMeasurements,
  onToast,
}) => {
  const [selectedId, setSelectedId] = useState(customers[0]?.id ?? '');
  const activeCustomer = customers.find((c) => c.id === selectedId) ?? customers[0];
  const [draft, setDraft] = useState<Measurements>(
    activeCustomer?.measurements ?? {
      chest: 92,
      waist: 72,
      hips: 98,
      shoulders: 39,
      length: 142,
      sleeve: 58,
    }
  );

  const handleSelectCustomer = (id: string) => {
    setSelectedId(id);
    const found = customers.find((c) => c.id === id);
    if (found) setDraft(found.measurements);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCustomer) return;
    onUpdateMeasurements(activeCustomer.id, draft, currentUserName);
    onToast(`Mesures mises à jour pour ${activeCustomer.name}`);
  };

  return (
    <main className="flex-1 p-6 flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface">
          Fiches de mesures &amp; Gabarits
        </h1>
        <p className="font-body text-[14px] text-light-on-surface-variant">
          Profils de mesures sur mesure (cm) synchronisés avec les commandes en production.
        </p>
      </div>

      {/* Garment Templates */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        {GARMENT_TEMPLATES.map((tpl) => (
          <div
            key={tpl.name}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1.5"
          >
            <div className="flex items-center gap-2 text-light-primary">
              <Ruler className="w-4 h-4 shrink-0" />
              <span className="font-title text-[14px] font-semibold text-light-on-surface">
                {tpl.name}
              </span>
            </div>
            <p className="font-body text-[12px] text-light-on-surface-variant">{tpl.focus}</p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-2">
          <h2 className="font-title text-[16px] font-semibold text-light-on-surface pb-2 border-b border-light-outline-variant">
            Sélectionner une cliente
          </h2>
          {customers.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => handleSelectCustomer(c.id)}
              className={`w-full text-start px-3 py-2.5 rounded flex items-center justify-between transition-colors ${
                c.id === activeCustomer?.id
                  ? 'bg-light-primary text-light-on-primary'
                  : 'hover:bg-light-surface-container-low text-light-on-surface'
              }`}
            >
              <span className="font-body text-[14px] font-medium">{c.name}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  c.id === activeCustomer?.id
                    ? 'text-light-on-primary/90'
                    : 'text-light-on-surface-variant'
                }`}
              >
                {c.lastMeasured}
              </span>
            </button>
          ))}
        </section>

        {activeCustomer && (
          <form
            onSubmit={handleSave}
            className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-4">
              <div>
                <h2 className="font-headline text-[22px] font-semibold text-light-on-surface">
                  {activeCustomer.name}
                </h2>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  Dernier relevé le {activeCustomer.lastMeasured} par {activeCustomer.measuredBy}
                </p>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-[14px] font-medium"
              >
                <Save className="w-4 h-4" />
                <span>Enregistrer les mesures</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {(
                [
                  { key: 'chest', label: 'Tour de poitrine (cm)' },
                  { key: 'waist', label: 'Tour de taille (cm)' },
                  { key: 'hips', label: 'Tour de hanches (cm)' },
                  { key: 'shoulders', label: 'Largeur épaules (cm)' },
                  { key: 'length', label: 'Longueur totale (cm)' },
                  { key: 'sleeve', label: 'Longueur manches (cm)' },
                ] as const
              ).map((field) => (
                <label
                  key={field.key}
                  className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1.5"
                >
                  <span className="font-label text-[12px] font-medium text-light-on-surface-variant">
                    {field.label}
                  </span>
                  <input
                    type="number"
                    value={draft[field.key] ?? 0}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        [field.key]: Number(e.target.value) || 0,
                      }))
                    }
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-mono text-[15px] font-medium text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                  />
                </label>
              ))}
            </div>
          </form>
        )}
      </div>
    </main>
  );
};
