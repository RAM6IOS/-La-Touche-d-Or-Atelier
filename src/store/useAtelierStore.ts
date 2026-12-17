import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_STAGES,
  INITIAL_APPOINTMENTS,
  INITIAL_CUSTOMERS,
  INITIAL_MATERIALS,
  INITIAL_ORDERS,
  INITIAL_TASKS,
  ROLES,
} from '../data/seedData';
import type { Lang } from '../i18n';
import type {
  Appointment,
  AtelierOrder,
  AtelierTask,
  Customer,
  GarmentCategory,
  MaterialItem,
  Measurements,
  ProductionStage,
  StageId,
  UserRoleProfile,
} from '../types';

const STORAGE_KEY = 'la_touche_dor_atelier_v2';

interface PersistedState {
  orders: AtelierOrder[];
  customers: Customer[];
  tasks: AtelierTask[];
  appointments: Appointment[];
  materials: MaterialItem[];
  stages: ProductionStage[];
  roleId: UserRoleProfile['id'];
  lang: Lang;
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        orders: parsed.orders && parsed.orders.length > 0 ? parsed.orders : INITIAL_ORDERS,
        customers: parsed.customers && parsed.customers.length > 0 ? parsed.customers : INITIAL_CUSTOMERS,
        tasks: parsed.tasks && parsed.tasks.length > 0 ? parsed.tasks : INITIAL_TASKS,
        appointments:
          parsed.appointments && parsed.appointments.length > 0
            ? parsed.appointments
            : INITIAL_APPOINTMENTS,
        materials:
          parsed.materials && parsed.materials.length > 0 ? parsed.materials : INITIAL_MATERIALS,
        stages: parsed.stages && parsed.stages.length > 0 ? parsed.stages : DEFAULT_STAGES,
        roleId: parsed.roleId ?? 'manager',
        lang: parsed.lang ?? 'ar',
      };
    }
  } catch {
    // Ignore storage read errors and fall back to initial seed
  }
  return {
    orders: INITIAL_ORDERS,
    customers: INITIAL_CUSTOMERS,
    tasks: INITIAL_TASKS,
    appointments: INITIAL_APPOINTMENTS,
    materials: INITIAL_MATERIALS,
    stages: DEFAULT_STAGES,
    roleId: 'manager',
    lang: 'ar',
  };
}

export function useAtelierStore() {
  const [state, setState] = useState<PersistedState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');
    html.setAttribute('lang', state.lang);
    document.title =
      state.lang === 'ar'
        ? 'اللمسة الذهبية — ورشة البليدة'
        : "La Touche d'Or — Atelier Blida";
  }, [state.lang]);

  const currentRole = ROLES.find((r) => r.id === state.roleId) ?? ROLES[1];

  const toggleLang = useCallback(() => {
    setState((prev) => ({ ...prev, lang: prev.lang === 'fr' ? 'ar' : 'fr' }));
  }, []);

  const setRole = useCallback((roleId: UserRoleProfile['id']) => {
    setState((prev) => ({ ...prev, roleId }));
  }, []);

  const createOrder = useCallback(
    (payload: {
      client: string;
      phone?: string;
      cat: GarmentCategory;
      title?: string;
      date: string;
      total: number;
      deposit: number;
      craft?: string;
      staff?: string;
    }) => {
      let newRef = 'LTO-2026-0422';
      setState((prev) => {
        const nums = prev.orders
          .map((o) => Number(o.ref.split('-').pop() || '420'))
          .filter((n) => !Number.isNaN(n));
        const nextNum = Math.max(421, ...nums) + 1;
        newRef = `LTO-2026-${String(nextNum).padStart(4, '0')}`;

        const existingCust = prev.customers.find(
          (c) => c.name.toLowerCase() === payload.client.trim().toLowerCase()
        );
        const customerId = existingCust ? existingCust.id : `cust-${Date.now()}`;
        const measurements: Measurements = existingCust
          ? existingCust.measurements
          : { chest: 92, waist: 72, hips: 98, shoulders: 39, length: 142, sleeve: 58 };

        const newOrder: AtelierOrder = {
          ref: newRef,
          customerId,
          client: payload.client.trim(),
          phone: payload.phone?.trim() || existingCust?.phone || '0550 00 00 00',
          cat: payload.cat,
          title: payload.title?.trim() || `${payload.cat} Sur Mesure`,
          stage: 'nouvelle',
          staff: payload.staff || 'Samira Boudiaf',
          date: payload.date,
          delay: false,
          total: Math.max(0, payload.total),
          paid: Math.min(Math.max(0, payload.total), Math.max(0, payload.deposit)),
          craft: payload.craft?.trim() || `${payload.cat} · Confection sur mesure Blida.`,
          fittingNotes: 'Nouvelle commande créée depuis le tableau de bord.',
          measurements,
          createdAt: '16/12/2026',
        };

        const nextCustomers = existingCust
          ? prev.customers
          : [
              {
                id: customerId,
                name: payload.client.trim(),
                phone: payload.phone?.trim() || '0550 00 00 00',
                city: 'Blida',
                notes: 'Nouvelle fiche cliente créée avec commande.',
                measurements,
                lastMeasured: '16/12/2026',
                measuredBy: 'Samira Boudiaf',
              },
              ...prev.customers,
            ];

        return {
          ...prev,
          orders: [newOrder, ...prev.orders],
          customers: nextCustomers,
        };
      });
      return newRef;
    },
    []
  );

  const moveOrderStage = useCallback((ref: string, nextStage: StageId) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.ref === ref
          ? {
              ...o,
              stage: nextStage,
              delay: nextStage === 'livre' || nextStage === 'pret' ? false : o.delay,
            }
          : o
      ),
    }));
  }, []);

  const advanceOrderStage = useCallback((ref: string): ProductionStage | null => {
    let advancedTo: ProductionStage | null = null;
    setState((prev) => {
      const enabledStages = prev.stages.filter((s) => s.enabled);
      const order = prev.orders.find((o) => o.ref === ref);
      if (!order) return prev;
      const idx = enabledStages.findIndex((s) => s.id === order.stage);
      if (idx === -1 || idx >= enabledStages.length - 1) return prev;
      const nextStage = enabledStages[idx + 1];
      advancedTo = nextStage;
      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.ref === ref ? { ...o, stage: nextStage.id, delay: false } : o
        ),
      };
    });
    return advancedTo;
  }, []);

  const updateOrderDetails = useCallback(
    (
      ref: string,
      patch: Partial<Pick<AtelierOrder, 'fittingNotes' | 'staff' | 'delay' | 'craft' | 'date'>>
    ) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.ref === ref ? { ...o, ...patch } : o)),
      }));
    },
    []
  );

  const recordOrderPayment = useCallback((ref: string, amountDzd: number) => {
    if (amountDzd <= 0) return;
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.ref === ref ? { ...o, paid: Math.min(o.total, o.paid + amountDzd) } : o
      ),
    }));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  }, []);

  const addTask = useCallback((title: string, meta: string) => {
    if (!title.trim()) return;
    setState((prev) => ({
      ...prev,
      tasks: [
        ...prev.tasks,
        {
          id: `task-${Date.now()}`,
          title: title.trim(),
          meta: meta.trim() || 'Atelier Blida · Aujourd’hui',
          done: false,
          priority: 'normal',
        },
      ],
    }));
  }, []);

  const addCustomer = useCallback(
    (payload: { name: string; phone: string; city: string; notes: string; measurements: Measurements }) => {
      setState((prev) => ({
        ...prev,
        customers: [
          {
            id: `cust-${Date.now()}`,
            name: payload.name.trim(),
            phone: payload.phone.trim(),
            city: payload.city.trim() || 'Blida',
            notes: payload.notes.trim(),
            measurements: payload.measurements,
            lastMeasured: '16/12/2026',
            measuredBy: 'Samira Boudiaf',
          },
          ...prev.customers,
        ],
      }));
    },
    []
  );

  const updateCustomerMeasurements = useCallback(
    (customerId: string, measurements: Measurements, measuredBy: string) => {
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === customerId
            ? { ...c, measurements, lastMeasured: '16/12/2026', measuredBy }
            : c
        ),
        orders: prev.orders.map((o) =>
          o.customerId === customerId ? { ...o, measurements } : o
        ),
      }));
    },
    []
  );

  const toggleAppointmentCompleted = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === id ? { ...a, completed: !a.completed } : a
      ),
    }));
  }, []);

  const addAppointment = useCallback(
    (payload: Omit<Appointment, 'id' | 'completed'>) => {
      setState((prev) => ({
        ...prev,
        appointments: [
          ...prev.appointments,
          { ...payload, id: `apt-${Date.now()}`, completed: false },
        ],
      }));
    },
    []
  );

  const adjustMaterialStock = useCallback((id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      materials: prev.materials.map((m) =>
        m.id === id ? { ...m, stock: Math.max(0, m.stock + delta) } : m
      ),
    }));
  }, []);

  const addMaterial = useCallback((payload: Omit<MaterialItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      materials: [...prev.materials, { ...payload, id: `mat-${Date.now()}` }],
    }));
  }, []);

  const updateStageLabel = useCallback((stageId: StageId, label: string, enabled: boolean) => {
    setState((prev) => ({
      ...prev,
      stages: prev.stages.map((s) => (s.id === stageId ? { ...s, label, enabled } : s)),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      orders: INITIAL_ORDERS,
      customers: INITIAL_CUSTOMERS,
      tasks: INITIAL_TASKS,
      appointments: INITIAL_APPOINTMENTS,
      materials: INITIAL_MATERIALS,
      stages: DEFAULT_STAGES,
      roleId: 'manager',
      lang: 'ar',
    });
  }, []);

  return {
    ...state,
    currentRole,
    toggleLang,
    setRole,
    createOrder,
    moveOrderStage,
    advanceOrderStage,
    updateOrderDetails,
    recordOrderPayment,
    toggleTask,
    addTask,
    addCustomer,
    updateCustomerMeasurements,
    toggleAppointmentCompleted,
    addAppointment,
    adjustMaterialStock,
    addMaterial,
    updateStageLabel,
    resetDemoData,
  };
}
