import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  ChevronDown,
  Clock,
  Languages,
  Package,
  Plus,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { ROLES } from '../data/seedData';
import { TRANSLATIONS, type Lang } from '../i18n';
import type {
  Appointment,
  AtelierOrder,
  MaterialItem,
  NavSection,
  UserRoleProfile,
} from '../types';

interface TopBarProps {
  activeSection: NavSection;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  lang: Lang;
  onToggleLang: () => void;
  currentRole: UserRoleProfile;
  onSwitchRole: (roleId: UserRoleProfile['id']) => void;
  onOpenNewOrder: () => void;
  onOpenStageConfig: () => void;
  orders: AtelierOrder[];
  materials: MaterialItem[];
  appointments: Appointment[];
  onSelectOrder: (ref: string) => void;
  onNavigate: (section: NavSection) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  searchQuery,
  onSearchChange,
  lang,
  onToggleLang,
  currentRole,
  onSwitchRole,
  onOpenNewOrder,
  onOpenStageConfig,
  orders,
  materials,
  appointments,
  onSelectOrder,
  onNavigate,
}) => {
  const t = TRANSLATIONS[lang];
  const [notifOpen, setNotifOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setRoleOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const delayedOrders = orders.filter((o) => o.delay);
  const lowStockMaterials = materials.filter((m) => m.stock <= m.minThreshold);
  const todayAppointments = appointments.filter((a) => !a.completed && a.date === '16/12/2026');
  const alertCount = delayedOrders.length + lowStockMaterials.length + todayAppointments.length;

  return (
    <header
      ref={dropdownRef}
      className="min-h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-6 py-2 hidden md:flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20"
    >
      {/* Global Search */}
      <div className="flex-1 min-w-48 max-w-md">
        <label className="relative flex items-center">
          <Search
            className="w-[18px] h-[18px] text-light-on-surface-variant absolute start-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              activeSection === 'production' ? t.kanbanSearchPlaceholder : t.searchPlaceholder
            }
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-low ps-9 pe-3.5 py-1.5 text-[14px] leading-[20px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
          />
        </label>
      </div>

      {/* Top Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onToggleLang}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-variant transition-colors duration-150 whitespace-nowrap shrink-0"
          title="Basculer Français / Arabe (RTL)"
        >
          <Languages className="w-[18px] h-[18px] text-light-primary" />
          <span className="font-label text-[12px] leading-[16px] font-medium">FR / عربي</span>
        </button>

        {activeSection === 'production' ? (
          <button
            type="button"
            onClick={onOpenStageConfig}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-[18px] h-[18px] text-light-primary" />
            <span className="font-label text-[14px] leading-[20px] font-medium">
              {t.customizeStages}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenNewOrder}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span className="font-label text-[14px] leading-[20px] font-medium">
              {t.quickOrder}
            </span>
          </button>
        )}

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setRoleOpen(false);
            }}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-150"
          >
            <Bell className="w-5 h-5" />
            {alertCount > 0 && (
              <span className="absolute -top-1.5 -end-1.5 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-light-error text-light-on-error font-label text-[11px] font-semibold tabular-nums">
                {alertCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute end-0 mt-2 w-80 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg p-3 z-30">
              <p className="font-label text-[12px] font-medium text-light-on-surface pb-2 border-b border-light-outline-variant">
                {t.alertsTitle}
              </p>
              <ul className="divide-y divide-light-outline-variant text-[12px] leading-[16px]">
                {delayedOrders.slice(0, 2).map((o) => (
                  <li key={o.ref}>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onSelectOrder(o.ref);
                      }}
                      className="w-full text-start py-2.5 flex items-start gap-2 hover:bg-light-surface-container-low px-1 rounded"
                    >
                      <Clock className="w-[18px] h-[18px] text-light-error shrink-0 mt-0.5" />
                      <div>
                        <p className="text-light-on-surface font-medium">
                          Retard — {o.ref}
                        </p>
                        <p className="text-light-on-surface-variant">
                          {o.title} · {o.client}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
                {todayAppointments.slice(0, 2).map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onNavigate('calendar');
                      }}
                      className="w-full text-start py-2.5 flex items-start gap-2 hover:bg-light-surface-container-low px-1 rounded"
                    >
                      <Calendar className="w-[18px] h-[18px] text-light-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="text-light-on-surface font-medium">
                          {a.type} aujourd&apos;hui à {a.time}
                        </p>
                        <p className="text-light-on-surface-variant">
                          {a.client} · {a.location}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
                {lowStockMaterials.slice(0, 2).map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onNavigate('materials');
                      }}
                      className="w-full text-start py-2.5 flex items-start gap-2 hover:bg-light-surface-container-low px-1 rounded"
                    >
                      <Package className="w-[18px] h-[18px] text-warning shrink-0 mt-0.5" />
                      <div>
                        <p className="text-light-on-surface font-medium">Stock bas : {m.name}</p>
                        <p className="text-light-on-surface-variant">
                          {m.stock} {m.unit} restantes (seuil min. {m.minThreshold})
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* User Profile & Role Switcher */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setRoleOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 ps-2 pe-3 py-1 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-variant transition-colors duration-150"
          >
            <div className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-[11px] font-semibold">
              {currentRole.initials}
            </div>
            <div className="text-start">
              <p className="font-label text-[12px] font-medium text-light-on-surface leading-tight whitespace-nowrap">
                {currentRole.name}
              </p>
              <p className="font-body text-[12px] text-light-on-surface-variant leading-tight whitespace-nowrap">
                {lang === 'fr' ? currentRole.roleFr : currentRole.roleAr}
              </p>
            </div>
            <ChevronDown className="w-4 h-4 text-light-on-surface-variant" />
          </button>

          {roleOpen && (
            <div className="absolute end-0 mt-2 w-64 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg p-2 z-30">
              <p className="font-label text-[11px] font-semibold text-light-on-surface-variant px-2 py-1.5">
                {t.switchRoleLabel}
              </p>
              {ROLES.map((role) => {
                const isSelected = role.id === currentRole.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => {
                      onSwitchRole(role.id);
                      setRoleOpen(false);
                    }}
                    className="w-full text-start px-2.5 py-2 rounded hover:bg-light-surface-container-low text-[12px] text-light-on-surface flex items-center justify-between"
                  >
                    <span>{lang === 'fr' ? role.roleFr : role.roleAr}</span>
                    <span className={isSelected ? 'text-light-primary font-semibold' : 'text-light-on-surface-variant'}>
                      {isSelected ? t.activeBadge : role.name.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
