import React from 'react';
import {
  BarChart3,
  Calendar,
  CreditCard,
  Kanban,
  LayoutDashboard,
  Package,
  ReceiptText,
  Ruler,
  Settings,
  Users,
} from 'lucide-react';
import { TRANSLATIONS, type Lang } from '../i18n';
import type { NavSection, UserRoleProfile } from '../types';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  lang: Lang;
  currentRole: UserRoleProfile;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  lang,
  currentRole,
}) => {
  const t = TRANSLATIONS[lang];

  const navItems: { id: NavSection; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: t.navDashboard, icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'customers', label: t.navCustomers, icon: <Users className="w-5 h-5" /> },
    { id: 'measurements', label: t.navMeasurements, icon: <Ruler className="w-5 h-5" /> },
    { id: 'orders', label: t.navOrders, icon: <ReceiptText className="w-5 h-5" /> },
    { id: 'production', label: t.navProduction, icon: <Kanban className="w-5 h-5" /> },
    { id: 'calendar', label: t.navCalendar, icon: <Calendar className="w-5 h-5" /> },
    { id: 'payments', label: t.navPayments, icon: <CreditCard className="w-5 h-5" /> },
    { id: 'materials', label: t.navMaterials, icon: <Package className="w-5 h-5" /> },
    { id: 'reports', label: t.navReports, icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'settings', label: t.navSettings, icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <aside className="hidden md:flex w-64 shrink-0 min-h-screen bg-deep-charcoal text-light-inverse-on-surface flex-col border-e border-dark-outline-variant">
      <div className="px-6 py-5 border-b border-dark-outline-variant flex items-center gap-3">
        <div className="w-9 h-9 rounded bg-antique-gold text-deep-charcoal flex items-center justify-center font-headline font-bold text-[16px] shrink-0">
          TO
        </div>
        <div className="min-w-0">
          <p className="font-headline text-[16px] leading-[22px] font-semibold text-light-inverse-on-surface tracking-tight truncate">
            {t.brandName}
          </p>
          <p className="font-body text-[12px] leading-[16px] text-dark-on-surface-variant truncate">
            {t.brandLoc}
          </p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 flex flex-col gap-1" aria-label="Navigation principale">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-start transition-colors duration-150 whitespace-nowrap ${
                isActive
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-dark-on-surface-variant hover:bg-dark-surface-container-high hover:text-light-inverse-on-surface'
              }`}
            >
              <span className="shrink-0">{item.icon}</span>
              <span className="font-label text-[14px] leading-[20px] font-medium truncate">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-dark-outline-variant">
        <div className="rounded bg-dark-surface-container-high p-3 flex flex-col gap-1">
          <span className="font-label text-[11px] leading-[14px] font-semibold tracking-wide text-antique-gold">
            {activeSection === 'production' ? t.workflow12Steps : t.secureInternalAccess}
          </span>
          <span className="font-body text-[12px] leading-[16px] text-dark-on-surface-variant">
            {activeSection === 'production'
              ? t.workflowHint
              : lang === 'fr'
                ? currentRole.hintFr
                : currentRole.hintAr}
          </span>
        </div>
      </div>
    </aside>
  );
};
