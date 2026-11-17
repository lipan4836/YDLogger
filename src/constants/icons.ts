export const ICONS = {
  // === Метрики ===
  earnings: 'wallet-outline',
  orders: 'cube-outline',
  hours: 'timer-outline',
  mileage: 'car-sport-outline',

  // === Навигация и действия ===
  arrowUp: 'arrow-up',
  arrowDown: 'arrow-down',
  arrowForward: 'arrow-forward',
  edit: 'create-outline',
  delete: 'trash-outline',

  // === Секции (заголовки блоков) ===
  trophy: 'trophy-outline',
  chart: 'stats-chart-outline',
  calendar: 'calendar-outline',
  backup: 'cloud-upload-outline',
  settings: 'settings-outline',
  profile: 'person-outline',

  // === О приложении ===
  info: 'information-circle-outline',
  star: 'star-outline',
  share: 'share-social-outline',
  heart: 'heart-outline',
  mail: 'mail-outline',
} as const;

export type IconName = (typeof ICONS)[keyof typeof ICONS];
