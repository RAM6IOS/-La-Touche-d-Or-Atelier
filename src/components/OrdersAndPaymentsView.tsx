import React, { useState } from 'react';
import { Lock, Plus } from 'lucide-react';
import type { AtelierOrder, ProductionStage, UserRoleProfile } from '../types';

interface OrdersViewProps {
  orders: AtelierOrder[];
  stages: ProductionStage[];
  searchQuery: string;
  onSelectOrder: (ref: string) => void;
  onOpenNewOrder: () => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  stages,
  searchQuery,
  onSelectOrder,
  onOpenNewOrder,
}) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'delay' | 'ready' | 'delivered'>('all');

  const q = searchQuery.trim().toLowerCase();
  const filtered = orders.filter((o) => {
    const matchesSearch =
      !q ||
      o.ref.toLowerCase().includes(q) ||
      o.client.toLowerCase().includes(q) ||
      o.title.toLowerCase().includes(q) ||
      o.cat.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (filter === 'active') return o.stage !== 'livre';
    if (filter === 'delay') return o.delay;
    if (filter === 'ready') return o.stage === 'pret';
    if (filter === 'delivered') return o.stage === 'livre';
    return true;
  });

  const getStageLabel = (id: string) => stages.find((s) => s.id === id)?.label ?? id;

  return (
    <main className="flex-1 p-6 flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface">
            Registre des commandes
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Suivi complet des créations sur mesure et état d&apos;avancement en atelier.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewOrder}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-[14px] font-medium"
        >
          <Plus className="w-4 h-4" />
          <span>Nouvelle commande</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: `Toutes (${orders.length})` },
            { id: 'active', label: 'En cours' },
            { id: 'delay', label: 'En retard' },
            { id: 'ready', label: 'Prêtes à livrer' },
            { id: 'delivered', label: 'Livrées' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3 py-1.5 rounded-full font-label text-[12px] font-medium transition-colors ${
              filter === tab.id
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-variant'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-x-auto">
        <table className="w-full text-start border-collapse">
          <thead>
            <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
              <th className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                Référence
              </th>
              <th className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                Cliente
              </th>
              <th className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                Catégorie &amp; Modèle
              </th>
              <th className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                Couturière
              </th>
              <th className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                Étape
              </th>
              <th className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                Livraison
              </th>
              <th className="px-4 py-3 text-end font-label text-[12px] font-medium text-light-on-surface-variant">
                Solde
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {filtered.map((o) => {
              const bal = Math.max(0, o.total - o.paid);
              return (
                <tr
                  key={o.ref}
                  onClick={() => onSelectOrder(o.ref)}
                  className="hover:bg-light-surface-container-low cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-[13px] text-light-primary tabular-nums whitespace-nowrap">
                    {o.ref}
                  </td>
                  <td className="px-4 py-3 font-body text-[14px] text-light-on-surface whitespace-nowrap">
                    {o.client}
                  </td>
                  <td className="px-4 py-3 font-body text-[14px] text-light-on-surface-variant">
                    {o.title}
                  </td>
                  <td className="px-4 py-3 font-body text-[13px] text-light-on-surface-variant whitespace-nowrap">
                    {o.staff}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold whitespace-nowrap ${
                        o.delay
                          ? 'bg-light-error-container text-light-on-error-container'
                          : o.stage === 'pret' || o.stage === 'livre'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-light-surface-variant text-light-on-surface-variant'
                      }`}
                    >
                      {o.delay ? 'Retard · ' : ''}
                      {getStageLabel(o.stage)}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                    {o.date}
                  </td>
                  <td className="px-4 py-3 text-end font-mono text-[13px] tabular-nums whitespace-nowrap">
                    <span className={bal === 0 ? 'text-success font-medium' : 'text-light-on-surface'}>
                      {bal.toLocaleString('fr-FR')} DZD
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </main>
  );
};

interface PaymentsViewProps {
  orders: AtelierOrder[];
  currentRole: UserRoleProfile;
  onRecordPayment: (ref: string, amount: number) => void;
  onSelectOrder: (ref: string) => void;
  onToast: (msg: string) => void;
}

export const PaymentsView: React.FC<PaymentsViewProps> = ({
  orders,
  currentRole,
  onRecordPayment,
  onSelectOrder,
  onToast,
}) => {
  const [payInputs, setPayInputs] = useState<Record<string, string>>({});

  if (!currentRole.permissions.finances) {
    return (
      <main className="flex-1 p-6 flex items-center justify-center">
        <div className="max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center flex flex-col items-center gap-3">
          <Lock className="w-8 h-8 text-light-primary" />
          <h1 className="font-headline text-[22px] font-semibold text-light-on-surface">
            Accès restreint aux finances
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Le rôle actif ({currentRole.roleFr}) est limité aux fiches techniques et mesures.
            Basculez vers Responsable atelier ou Administrateur pour gérer les encaissements.
          </p>
        </div>
      </main>
    );
  }

  const totalTurnover = orders.reduce((acc, o) => acc + o.total, 0);
  const totalCollected = orders.reduce((acc, o) => acc + o.paid, 0);
  const totalBalance = Math.max(0, totalTurnover - totalCollected);

  return (
    <main className="flex-1 p-6 flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface">
          Suivi des paiements &amp; Soldes
        </h1>
        <p className="font-body text-[14px] text-light-on-surface-variant">
          Acomptes versés, encaissements rapides et soldes restants en Dinar Algérien (DZD).
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-[12px] font-medium text-light-on-surface-variant">
            Total des commandes
          </span>
          <p className="font-headline text-[26px] font-semibold text-light-on-surface tabular-nums mt-1">
            {totalTurnover.toLocaleString('fr-FR')} DZD
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-[12px] font-medium text-light-on-surface-variant">
            Total encaissé
          </span>
          <p className="font-headline text-[26px] font-semibold text-success tabular-nums mt-1">
            {totalCollected.toLocaleString('fr-FR')} DZD
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-[12px] font-medium text-light-on-surface-variant">
            Soldes en attente
          </span>
          <p className="font-headline text-[26px] font-semibold text-warning tabular-nums mt-1">
            {totalBalance.toLocaleString('fr-FR')} DZD
          </p>
        </div>
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-x-auto">
        <table className="w-full text-start border-collapse">
          <thead>
            <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
              <th className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                Commande
              </th>
              <th className="px-4 py-3 text-start font-label text-[12px] font-medium text-light-on-surface-variant">
                Cliente
              </th>
              <th className="px-4 py-3 text-end font-label text-[12px] font-medium text-light-on-surface-variant">
                Total
              </th>
              <th className="px-4 py-3 text-end font-label text-[12px] font-medium text-light-on-surface-variant">
                Versé
              </th>
              <th className="px-4 py-3 text-end font-label text-[12px] font-medium text-light-on-surface-variant">
                Solde
              </th>
              <th className="px-4 py-3 text-end font-label text-[12px] font-medium text-light-on-surface-variant">
                Encaissement rapide
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {orders.map((o) => {
              const bal = Math.max(0, o.total - o.paid);
              return (
                <tr key={o.ref} className="hover:bg-light-surface-container-low">
                  <td
                    onClick={() => onSelectOrder(o.ref)}
                    className="px-4 py-3 font-mono text-[13px] text-light-primary tabular-nums cursor-pointer hover:underline"
                  >
                    {o.ref}
                  </td>
                  <td className="px-4 py-3 font-body text-[14px] text-light-on-surface">
                    {o.client}
                  </td>
                  <td className="px-4 py-3 text-end font-mono text-[13px] tabular-nums">
                    {o.total.toLocaleString('fr-FR')} DZD
                  </td>
                  <td className="px-4 py-3 text-end font-mono text-[13px] text-success tabular-nums">
                    {o.paid.toLocaleString('fr-FR')} DZD
                  </td>
                  <td className="px-4 py-3 text-end font-mono text-[13px] font-semibold tabular-nums">
                    {bal === 0 ? (
                      <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px]">
                        Soldé
                      </span>
                    ) : (
                      <span className="text-light-primary">
                        {bal.toLocaleString('fr-FR')} DZD
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-end">
                    {bal > 0 ? (
                      <div className="inline-flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={bal}
                          placeholder={String(bal)}
                          value={payInputs[o.ref] ?? ''}
                          onChange={(e) =>
                            setPayInputs((prev) => ({ ...prev, [o.ref]: e.target.value }))
                          }
                          className="w-28 rounded border border-light-outline-variant px-2 py-1 text-[12px] font-mono bg-light-surface-container-lowest"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const amt = Number(payInputs[o.ref]) || bal;
                            onRecordPayment(o.ref, amt);
                            setPayInputs((prev) => ({ ...prev, [o.ref]: '' }));
                            onToast(`Paiement de ${amt.toLocaleString('fr-FR')} DZD encaissé`);
                          }}
                          className="px-3 py-1 rounded bg-light-surface-variant text-light-on-surface font-label text-[12px] font-medium hover:bg-antique-gold hover:text-deep-charcoal transition-colors"
                        >
                          Encaisser
                        </button>
                      </div>
                    ) : (
                      <span className="text-[12px] text-light-outline">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </main>
  );
};
