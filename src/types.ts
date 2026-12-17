export type NavSection =
  | 'dashboard'
  | 'customers'
  | 'measurements'
  | 'orders'
  | 'production'
  | 'calendar'
  | 'payments'
  | 'materials'
  | 'reports'
  | 'settings';

export type StagePhase = 'prep' | 'craft' | 'finish';

export type StageId =
  | 'nouvelle'
  | 'design'
  | 'mesures'
  | 'tissu'
  | 'coupe'
  | 'couture'
  | 'broderie'
  | 'essayage'
  | 'retouches'
  | 'finition'
  | 'pret'
  | 'livre';

export interface ProductionStage {
  id: StageId;
  label: string;
  labelAr: string;
  phase: StagePhase;
  enabled: boolean;
}

export type GarmentCategory =
  | 'Karakou'
  | 'Caftan'
  | 'Blousa'
  | 'Robe Berbère'
  | 'Gandoura';

export interface Measurements {
  chest: number;
  waist: number;
  hips: number;
  shoulders: number;
  length: number;
  sleeve?: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  city: string;
  notes: string;
  measurements: Measurements;
  lastMeasured: string;
  measuredBy: string;
}

export interface AtelierOrder {
  ref: string;
  customerId: string;
  client: string;
  phone: string;
  cat: GarmentCategory;
  title: string;
  stage: StageId;
  staff: string;
  date: string;
  delay: boolean;
  delayDays?: number;
  total: number;
  paid: number;
  craft: string;
  fittingNotes: string;
  measurements: Measurements;
  createdAt: string;
}

export interface AtelierTask {
  id: string;
  title: string;
  meta: string;
  done: boolean;
  priority?: 'normal' | 'high';
}

export interface Appointment {
  id: string;
  client: string;
  orderRef?: string;
  type: 'Essayage' | 'Prise de mesures' | 'Livraison' | 'Consultation';
  date: string;
  time: string;
  location: string;
  staff: string;
  completed: boolean;
}

export interface MaterialItem {
  id: string;
  name: string;
  category: 'Tissu' | 'Broderie & Fil' | 'Perlage & Finition';
  unit: string;
  stock: number;
  minThreshold: number;
  supplier: string;
  unitPriceDzd: number;
}

export interface UserRoleProfile {
  id: 'admin' | 'manager' | 'seamstress' | 'staff';
  roleFr: string;
  roleAr: string;
  name: string;
  initials: string;
  hintFr: string;
  hintAr: string;
  permissions: {
    finances: boolean;
    settings: boolean;
    production: boolean;
    customers: boolean;
  };
}

export interface MonthlyStat {
  monthFr: string;
  monthAr: string;
  ordersCount: number;
  revenueDzd: number;
  heightClass: string;
}
