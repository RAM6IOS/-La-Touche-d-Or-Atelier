import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  CustomersView,
  MeasurementsView,
} from './components/CustomersAndMeasurementsView';
import { DashboardView } from './components/DashboardView';
import { KanbanView } from './components/KanbanView';
import { MobileAtelierView } from './components/MobileAtelierView';
import { NewOrderModal } from './components/NewOrderModal';
import {
  CalendarView,
  MaterialsView,
  ReportsView,
  SettingsView,
} from './components/OperationsAndSettingsView';
import { OrderDrawer } from './components/OrderDrawer';
import { OrdersView, PaymentsView } from './components/OrdersAndPaymentsView';
import { Sidebar } from './components/Sidebar';
import { StageConfigModal } from './components/StageConfigModal';
import { TopBar } from './components/TopBar';
import { useAtelierStore } from './store/useAtelierStore';
import type { NavSection, UserRoleProfile } from './types';

export default function App() {
  const store = useAtelierStore();
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrderRef, setSelectedOrderRef] = useState<string | null>(null);
  const [newOrderOpen, setNewOrderOpen] = useState(false);
  const [stageConfigOpen, setStageConfigOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const selectedOrder =
    store.orders.find((o) => o.ref === selectedOrderRef) ?? null;

  const handleToggleLang = () => {
    const nextIsRtl = store.lang === 'fr';
    store.toggleLang();
    showToast(
      nextIsRtl
        ? 'Interface basculée en Arabe (RTL)'
        : 'Interface basculée en Français (LTR)'
    );
  };

  const handleSwitchRole = (roleId: UserRoleProfile['id']) => {
    store.setRole(roleId);
    const label =
      store.lang === 'ar'
        ? roleId === 'admin'
          ? 'المديرة العامة'
          : roleId === 'manager'
            ? 'مسؤولة الورشة'
            : roleId === 'seamstress'
              ? 'خياطة وحرفية'
              : 'موظف استقبال وإدارة'
        : roleId === 'admin'
          ? 'Administrateur'
          : roleId === 'manager'
            ? 'Responsable atelier'
            : roleId === 'seamstress'
              ? 'Couturière'
              : 'Personnel administratif';
    showToast(store.lang === 'ar' ? `الدور النشط: ${label}` : `Rôle actif : ${label}`);
  };

  const handleAdvanceOrder = (ref: string) => {
    const next = store.advanceOrderStage(ref);
    if (next) {
      showToast(
        store.lang === 'ar'
          ? `تم نقل ${ref} إلى ${next.labelAr}`
          : `${ref} avancée vers ${next.label}`
      );
    }
  };

  return (
    <>
      {/* Desktop Workspace (md and up) */}
      <div className="hidden md:flex min-h-screen bg-light-surface">
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          lang={store.lang}
          currentRole={store.currentRole}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <TopBar
            activeSection={activeSection}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            lang={store.lang}
            onToggleLang={handleToggleLang}
            currentRole={store.currentRole}
            onSwitchRole={handleSwitchRole}
            onOpenNewOrder={() => setNewOrderOpen(true)}
            onOpenStageConfig={() => setStageConfigOpen(true)}
            orders={store.orders}
            materials={store.materials}
            appointments={store.appointments}
            onSelectOrder={(ref) => setSelectedOrderRef(ref)}
            onNavigate={setActiveSection}
          />

          {activeSection === 'dashboard' && (
            <DashboardView
              orders={store.orders}
              tasks={store.tasks}
              appointments={store.appointments}
              customers={store.customers}
              stages={store.stages}
              searchQuery={searchQuery}
              lang={store.lang}
              onNavigate={setActiveSection}
              onSelectOrder={(ref) => setSelectedOrderRef(ref)}
              onToggleTask={store.toggleTask}
              onAddTask={store.addTask}
            />
          )}

          {activeSection === 'production' && (
            <KanbanView
              orders={store.orders}
              stages={store.stages}
              searchQuery={searchQuery}
              lang={store.lang}
              onMoveOrder={store.moveOrderStage}
              onSelectOrder={(ref) => setSelectedOrderRef(ref)}
              onToast={showToast}
            />
          )}

          {activeSection === 'customers' && (
            <CustomersView
              customers={store.customers}
              orders={store.orders}
              searchQuery={searchQuery}
              onAddCustomer={store.addCustomer}
              onSelectOrder={(ref) => setSelectedOrderRef(ref)}
              onToast={showToast}
            />
          )}

          {activeSection === 'measurements' && (
            <MeasurementsView
              customers={store.customers}
              currentUserName={store.currentRole.name}
              onUpdateMeasurements={store.updateCustomerMeasurements}
              onToast={showToast}
            />
          )}

          {activeSection === 'orders' && (
            <OrdersView
              orders={store.orders}
              stages={store.stages}
              searchQuery={searchQuery}
              onSelectOrder={(ref) => setSelectedOrderRef(ref)}
              onOpenNewOrder={() => setNewOrderOpen(true)}
            />
          )}

          {activeSection === 'calendar' && (
            <CalendarView
              appointments={store.appointments}
              onToggleCompleted={store.toggleAppointmentCompleted}
              onAddAppointment={store.addAppointment}
              onToast={showToast}
            />
          )}

          {activeSection === 'payments' && (
            <PaymentsView
              orders={store.orders}
              currentRole={store.currentRole}
              onRecordPayment={store.recordOrderPayment}
              onSelectOrder={(ref) => setSelectedOrderRef(ref)}
              onToast={showToast}
            />
          )}

          {activeSection === 'materials' && (
            <MaterialsView
              materials={store.materials}
              onAdjustStock={store.adjustMaterialStock}
              onAddMaterial={store.addMaterial}
              onToast={showToast}
            />
          )}

          {activeSection === 'reports' && <ReportsView orders={store.orders} />}

          {activeSection === 'settings' && (
            <SettingsView
              currentRole={store.currentRole}
              onSwitchRole={handleSwitchRole}
              onOpenStageConfig={() => setStageConfigOpen(true)}
              onResetDemo={store.resetDemoData}
              onToast={showToast}
            />
          )}
        </div>
      </div>

      {/* Mobile Atelier View (< md) */}
      <MobileAtelierView
        orders={store.orders}
        tasks={store.tasks}
        customers={store.customers}
        stages={store.stages}
        lang={store.lang}
        currentRole={store.currentRole}
        onToggleLang={handleToggleLang}
        onAdvanceOrder={handleAdvanceOrder}
        onToggleTask={store.toggleTask}
        onSelectOrder={(ref) => setSelectedOrderRef(ref)}
        onOpenNewOrder={() => setNewOrderOpen(true)}
      />

      {/* Interactive Order Detail Drawer */}
      <OrderDrawer
        order={selectedOrder}
        stages={store.stages}
        lang={store.lang}
        onClose={() => setSelectedOrderRef(null)}
        onAdvanceStage={handleAdvanceOrder}
        onMoveStage={store.moveOrderStage}
        onUpdateDetails={store.updateOrderDetails}
        onRecordPayment={store.recordOrderPayment}
        onToast={showToast}
      />

      {/* New Order Modal */}
      <NewOrderModal
        open={newOrderOpen}
        lang={store.lang}
        onClose={() => setNewOrderOpen(false)}
        onCreate={(payload) => {
          const ref = store.createOrder(payload);
          showToast(
            store.lang === 'ar'
              ? `تم إنشاء الطلب ${ref} للزبونة ${payload.client}`
              : `Commande ${ref} créée pour ${payload.client}`
          );
        }}
      />

      {/* Stage Config Modal */}
      <StageConfigModal
        open={stageConfigOpen}
        stages={store.stages}
        onClose={() => setStageConfigOpen(false)}
        onUpdateStage={store.updateStageLabel}
      />

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-5 end-5 z-50 bg-deep-charcoal text-light-inverse-on-surface px-4 py-3 rounded-md shadow-lg flex items-center gap-2.5 text-[12px]"
        >
          <CheckCircle2 className="w-[18px] h-[18px] text-antique-gold shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  );
}
