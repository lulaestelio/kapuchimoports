export type CameraLayout =
  | 'single-xr'
  | 'single-modern'
  | 'single-plateau'
  | 'dual-vertical-pill'
  | 'dual-square'
  | 'dual-diagonal'
  | 'triple-square'
  | 'triple-bar';

export type ConditionType = 'Novo' | 'Seminovo Certificado';

export type LineTier = 'Pro' | 'Padrão' | 'Essencial' | 'Compacto';

export type GenerationKey = '16' | '15' | '14' | '13' | '12' | '11' | 'XR';

export interface IphoneColor {
  name: string;
  hex: string;
  frameHex: string;
  bumpHex: string;
  lightBack?: boolean;
}

export interface StorageVariant {
  size: string;
  pricePix: number;
  priceFull: number;
}

export interface IphoneModel {
  id: string;
  name: string;
  generation: GenerationKey;
  year: number;
  tier: LineTier;
  condition: ConditionType;
  kicker?: string;
  shortTagline: string;
  description: string;
  screenSize: string;
  displayType: string;
  refreshRate: string;
  chip: string;
  cameraTitle: string;
  cameraDetails: string;
  cameraLayout: CameraLayout;
  batteryHours: string;
  connector: 'USB-C' | 'Lightning';
  material: string;
  appleIntelligence: boolean;
  dynamicIsland: boolean;
  fiveG: boolean;
  colors: IphoneColor[];
  storageOptions: StorageVariant[];
  tradeInMax: number;
  inStock: boolean;
  featuredOrder?: number;
}

export interface CartItem {
  key: string;
  modelId: string;
  modelName: string;
  color: IphoneColor;
  storage: StorageVariant;
  cameraLayout: CameraLayout;
  condition: ConditionType;
  quantity: number;
  warranty: boolean;
}

export type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'name';
