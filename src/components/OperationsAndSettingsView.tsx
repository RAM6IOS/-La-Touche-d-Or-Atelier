import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarPlus,
  Minus,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { MONTHLY_STATS, ROLES, STAFF_MEMBERS } from '../data/seedData';
import type {
  Appointment,
  AtelierOrder,
  MaterialItem,
  UserRoleProfile,
} from '../types';

interface CalendarViewProps {
  appointments: Appointment[];
  onToggleCompleted: (id: string) => void;
  onAddAppointment: (payload: Omit<Appointment, 'id' | 'completed'>) => void;
  onToast: (msg: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  appointments,
  onToggleCompleted,
  onAddAppointment,
  onToast,
}) => {
  const [client, setClient] = useState('');
  const [type, setType] = useState<Appointment['type']>('Essayage');
  const [date, setDate] = useState('19/12/2026');
  const [time, setTime] = useState('15h00');
  const [staff, setStaff] = useState(STAFF_MEMBERS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!client.trim()) return;
    onAddAppointment({
      client: client.trim(),
      type,
      date,
      time,
      location: 'Salon privé Blida',
      staff,
    });
    onToast(`Rendez-vous planifié pour ${client}`);
    setClient('');
  };

  return (
    <main className="flex-1 p-6 flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface">
          Calendrier des rendez-vous &amp; essayages
        </h1>
        <p className="font-body text-[14px] text-light-on-surface-variant">
          Planification des essayages en salon privé, prises de mesures et livraisons.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
      >
        <label className="flex flex-col gap-1 lg:col-span-2">
          <span className="font-label text-[12px] font-medium">Cliente</span>
          <input
            type="text"
            required
            value={client}
            onChange={(e) => setClient(e.target.value)}
            placeholder="Ex. Mme Yasmine Benali"
            className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-[13px]"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-[12px] font-medium">Type</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as Appointment['type'])}
            className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-[13px]"
          >
            <option value="Essayage">Essayage</option>
            <option value="Prise de mesures">Prise de mesures</option>
            <option value="Livraison">Livraison</option>
            <option value="Consultation">Consultation</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-[12px] font-medium">Date</span>
          <input
            type="text"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-[13px] font-mono"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-[12px] font-medium">Heure</span>
          <input
            type="text"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-[13px] font-mono"
          />
        </label>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-[13px] font-medium"
        >
          <CalendarPlus className="w-4 h-4" />
          <span>Planifier</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {appointments.map((apt) => (
          <label
            key={apt.id}
            className={`bg-light-surface-container-lowest border rounded-md p-4 flex items-start justify-between gap-3 cursor-pointer transition-colors ${
              apt.completed
                ? 'border-light-outline-variant opacity-70'
                : 'border-light-outline-variant hover:border-antique-gold'
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={apt.completed}
                onChange={() => onToggleCompleted(apt.id)}
                className="mt-1 rounded border-light-outline text-light-primary focus:ring-light-primary"
              />
              <div>
                <p
                  className={`font-title text-[16px] font-semibold text-light-on-surface ${
                    apt.completed ? 'line-through' : ''
                  }`}
                >
                  {apt.client}
                </p>
                <p className="font-body text-[13px] text-light-on-surface-variant">
                  {apt.type} · {apt.location} · {apt.staff}
                </p>
              </div>
            </div>
            <div className="text-end shrink-0">
              <p className="font-mono text-[13px] font-semibold text-light-primary tabular-nums">
                {apt.time}
              </p>
              <p className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                {apt.date}
              </p>
            </div>
          </label>
        ))}
      </div>
    </main>
  );
};

interface MaterialsViewProps {
  materials: MaterialItem[];
  onAdjustStock: (id: string, delta: number) => void;
  onAddMaterial: (payload: Omit<MaterialItem, 'id'>) => void;
  onToast: (msg: string) => void;
}

export const MaterialsView: React.FC<MaterialsViewProps> = ({
  materials,
  onAdjustStock,
  onAddMaterial,
  onToast,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<MaterialItem['category']>('Tissu');
  const [stock, setStock] = useState(10);
  const [unit, setUnit] = useState('mètres');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddMaterial({
      name: name.trim(),
      category,
      stock: Number(stock) || 0,
      minThreshold: 5,
      unit,
      supplier: 'Fournisseur Blida',
      unitPriceDzd: 3500,
    });
    onToast(`Matériau « ${name} » ajouté à l'inventaire`);
    setName('');
  };

  return (
    <main className="flex-1 p-6 flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface">
          Inventaire des matériaux &amp; mercerie
        </h1>
        <p className="font-body text-[14px] text-light-on-surface-variant">
          Velours de soie, fil Fetla or, perles et fournitures traditionnelles.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
      >
        <label className="flex flex-col gap-1 lg:col-span-2">
          <span className="font-label text-[12px] font-medium">Désignation</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Velours de soie Grenat"
            className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-[13px]"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-[12px] font-medium">Catégorie</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as MaterialItem['category'])}
            className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-[13px]"
          >
            <option value="Tissu">Tissu</option>
            <option value="Broderie & Fil">Broderie &amp; Fil</option>
            <option value="Perlage & Finition">Perlage &amp; Finition</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-[12px] font-medium">Quantité ({unit})</span>
          <input
            type="number"
            min={0}
            value={stock}
            onChange={(e) => setStock(Number(e.target.value))}
            className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-[13px] font-mono"
          />
        </label>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-[13px] font-medium"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {materials.map((mat) => {
          const isLow = mat.stock <= mat.minThreshold;
          return (
            <article
              key={mat.id}
              className={`bg-light-surface-container-lowest border rounded-md p-4 flex flex-col gap-3 ${
                isLow ? 'border-light-error' : 'border-light-outline-variant'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-label text-[11px] font-semibold text-light-primary">
                    {mat.category}
                  </span>
                  <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                    {mat.name}
                  </h2>
                  <p className="font-body text-[12px] text-light-on-surface-variant">
                    {mat.supplier}
                  </p>
                </div>
                {isLow && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-[11px] font-semibold shrink-0">
                    <AlertTriangle className="w-3 h-3" />
                    Stock bas
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                <div>
                  <span className="font-mono text-[20px] font-semibold text-light-on-surface tabular-nums">
                    {mat.stock}
                  </span>{' '}
                  <span className="text-[12px] text-light-on-surface-variant">{mat.unit}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Retirer 1"
                    onClick={() => onAdjustStock(mat.id, -1)}
                    className="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Ajouter 1"
                    onClick={() => onAdjustStock(mat.id, 1)}
                    className="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
};

interface ReportsViewProps {
  orders: AtelierOrder[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({ orders }) => {
  const categories = ['Karakou', 'Caftan', 'Blousa', 'Robe Berbère', 'Gandoura'] as const;

  return (
    <main className="flex-1 p-6 flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface">
          Rapports mensuels &amp; Performance atelier
        </h1>
        <p className="font-body text-[14px] text-light-on-surface-variant">
          Synthèse du chiffre d&apos;affaires (1 420 000 DZD en décembre) et répartition par tenue.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4">
          <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
            Répartition par catégorie de tenue
          </h2>
          <div className="flex flex-col gap-3">
            {categories.map((cat) => {
              const catOrders = orders.filter((o) => o.cat === cat);
              const catRev = catOrders.reduce((acc, o) => acc + o.total, 0);
              const pct = Math.round((catOrders.length / Math.max(1, orders.length)) * 100);
              return (
                <div key={cat} className="flex flex-col gap-1">
                  <div className="flex justify-between text-[13px]">
                    <span className="font-medium text-light-on-surface">
                      {cat} ({catOrders.length})
                    </span>
                    <span className="font-mono text-light-primary tabular-nums">
                      {catRev.toLocaleString('fr-FR')} DZD
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                    <div
                      className="h-full bg-antique-gold rounded-full"
                      style={{ width: `${Math.max(8, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4">
          <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
            Évolution du chiffre d&apos;affaires (S2 2026)
          </h2>
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant text-[12px] text-light-on-surface-variant">
                <th className="py-2 text-start font-label font-medium">Mois</th>
                <th className="py-2 text-end font-label font-medium">Tenues livrées</th>
                <th className="py-2 text-end font-label font-medium">Chiffre d&apos;affaires</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant text-[13px]">
              {MONTHLY_STATS.map((m) => (
                <tr key={m.monthFr}>
                  <td className="py-2.5 font-medium text-light-on-surface">{m.monthFr} 2026</td>
                  <td className="py-2.5 text-end font-mono tabular-nums">{m.ordersCount}</td>
                  <td className="py-2.5 text-end font-mono text-light-primary tabular-nums font-medium">
                    {m.revenueDzd.toLocaleString('fr-FR')} DZD
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  );
};

interface SettingsViewProps {
  currentRole: UserRoleProfile;
  onSwitchRole: (id: UserRoleProfile['id']) => void;
  onOpenStageConfig: () => void;
  onResetDemo: () => void;
  onToast: (msg: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentRole,
  onSwitchRole,
  onOpenStageConfig,
  onResetDemo,
  onToast,
}) => {
  return (
    <main className="flex-1 p-6 flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface">
            Paramètres de l&apos;atelier &amp; Permissions
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Maison La Touche d&apos;Or · Blida — Configuration des rôles et du workflow.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenStageConfig}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low font-label text-[13px] font-medium"
          >
            <SlidersHorizontal className="w-4 h-4 text-light-primary" />
            <span>Étapes de production</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResetDemo();
              onToast('Données de démonstration réinitialisées');
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-error-container hover:text-light-on-error-container font-label text-[13px] font-medium transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Réinitialiser les données</span>
          </button>
        </div>
      </div>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4">
        <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
          Matrice des rôles &amp; accès équipe
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ROLES.map((role) => {
            const isActive = role.id === currentRole.id;
            return (
              <div
                key={role.id}
                className={`p-4 rounded-md border flex flex-col justify-between gap-3 ${
                  isActive
                    ? 'border-light-primary bg-light-surface-variant/40'
                    : 'border-light-outline-variant bg-light-surface-container-low'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-title text-[16px] font-semibold text-light-on-surface">
                      {role.roleFr}
                    </p>
                    <p className="font-body text-[12px] text-light-on-surface-variant">
                      {role.name} · {role.hintFr}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSwitchRole(role.id);
                      onToast(`Rôle actif : ${role.roleFr}`);
                    }}
                    className={`px-3 py-1 rounded font-label text-[12px] font-medium ${
                      isActive
                        ? 'bg-light-primary text-light-on-primary'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-variant'
                    }`}
                  >
                    {isActive ? 'Actif' : 'Activer'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] font-label text-light-on-surface-variant">
                  <span>Production : {role.permissions.production ? 'Oui' : 'Lecture'}</span>
                  <span>·</span>
                  <span>Clientes : {role.permissions.customers ? 'Oui' : 'Restreint'}</span>
                  <span>·</span>
                  <span>Finances : {role.permissions.finances ? 'Oui' : 'Masqué'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};
