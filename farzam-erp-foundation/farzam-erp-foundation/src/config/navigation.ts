import type { IconName } from '@/components/Icon';
import type { RouteId, UserRole } from '@/types/erp';

export interface NavItemConfig {
  id: RouteId;
  labelFa: string;
  labelEn: string;
  descriptionFa: string;
  icon: IconName;
  roles: UserRole[];
  badge?: string;
}

export interface NavSectionConfig {
  id: string;
  titleFa: string;
  titleEn: string;
  items: NavItemConfig[];
}

const ALL_ROLES: UserRole[] = ['CFO', 'ACCOUNTANT', 'SALES', 'TREASURY', 'AI_AGENT'];

export const NAV_SECTIONS: NavSectionConfig[] = [
  {
    id: 'general',
    titleFa: 'مدیریت و عمومی',
    titleEn: 'Executive & General',
    items: [
      {
        id: 'dashboard',
        labelFa: 'نمای کلی',
        labelEn: 'Overview',
        descriptionFa: 'شاخص‌های کلان نقدینگی، تعهدات، روند ماهانه و دفتر ممیزی',
        icon: 'grid',
        roles: ALL_ROLES,
      },
      {
        id: 'ai-agent',
        labelFa: 'مرکز عامل هوشمند (AI Agent)',
        labelEn: 'AI Agent Hub',
        descriptionFa: 'صف پیش‌نویس اسناد پیشنهادی عامل هوشمند و قواعد تأیید انسانی',
        icon: 'sparkles',
        roles: ['CFO', 'ACCOUNTANT', 'AI_AGENT'],
        badge: 'MCP',
      },
    ],
  },
  {
    id: 'commercial',
    titleFa: 'مالی و بازرگانی',
    titleEn: 'Finance & Commercial',
    items: [
      {
        id: 'invoices',
        labelFa: 'فروش و فاکتورها',
        labelEn: 'Sales & Invoices',
        descriptionFa: 'مدیریت فاکتورهای فروش و خرید، وضعیت سامانه مودیان و تسویه',
        icon: 'receipt',
        roles: ['CFO', 'ACCOUNTANT', 'SALES'],
      },
      {
        id: 'purchasing',
        labelFa: 'خرید و تأمین‌کنندگان',
        labelEn: 'Purchasing & Vendors',
        descriptionFa: 'سفارش‌های خرید، ارزیابی تأمین‌کنندگان و رسید کالا',
        icon: 'cart',
        roles: ['CFO', 'ACCOUNTANT', 'TREASURY'],
      },
      {
        id: 'customers',
        labelFa: 'مشتریان و طرف‌حساب‌ها',
        labelEn: 'Customers & Parties',
        descriptionFa: 'پروفایل اشخاص حقیقی و حقوقی، اعتبار سنجی و مانده تفصیل',
        icon: 'users',
        roles: ['CFO', 'ACCOUNTANT', 'SALES'],
      },
      {
        id: 'inventory',
        labelFa: 'انبار و کالاها',
        labelEn: 'Inventory & SKUs',
        descriptionFa: 'موجودی انبارها، حواله ورود و خروج و بهای تمام‌شده',
        icon: 'box',
        roles: ['CFO', 'ACCOUNTANT', 'SALES'],
      },
      {
        id: 'contracts',
        labelFa: 'قراردادها و پیمان‌ها',
        labelEn: 'Contracts',
        descriptionFa: 'پیمان‌های بازرگانی، تضامین و جدول زمان‌بندی صورت‌وضعیت',
        icon: 'handshake',
        roles: ['CFO', 'SALES'],
      },
    ],
  },
  {
    id: 'treasury',
    titleFa: 'خزانه‌داری و حسابداری',
    titleEn: 'Treasury & Accounting',
    items: [
      {
        id: 'treasury',
        labelFa: 'خزانه‌داری و نقدینگی',
        labelEn: 'Treasury & Cash',
        descriptionFa: 'حساب‌های بانکی، چک‌های صیادی، مغایرت بانکی و پیش‌بینی نقدینگی',
        icon: 'wallet',
        roles: ['CFO', 'TREASURY', 'ACCOUNTANT'],
      },
      {
        id: 'expenses',
        labelFa: 'هزینه‌ها و تنخواه‌گردان',
        labelEn: 'Expenses & Petty Cash',
        descriptionFa: 'کنترل سقف تنخواه شعب، اسناد هزینه و شارژ دوره‌ای',
        icon: 'coins',
        roles: ['CFO', 'TREASURY', 'ACCOUNTANT'],
      },
      {
        id: 'accounting',
        labelFa: 'حسابداری و دفتر کل',
        labelEn: 'General Ledger',
        descriptionFa: 'اسناد حسابداری دوبل، کدینگ معین/تفصیل و تراز آزمایشی',
        icon: 'book',
        roles: ['CFO', 'ACCOUNTANT', 'AI_AGENT'],
      },
      {
        id: 'tax',
        labelFa: 'مالیات و ارزش افزوده',
        labelEn: 'Tax & VAT',
        descriptionFa: 'کارپوشه سامانه مودیان، اظهارنامه فصلی و گزارش خرید و فروش',
        icon: 'percent',
        roles: ['CFO', 'ACCOUNTANT'],
      },
    ],
  },
  {
    id: 'system',
    titleFa: 'گزارش‌ها و زیرساخت',
    titleEn: 'Reports & System',
    items: [
      {
        id: 'reports',
        labelFa: 'گزارش‌های مدیریتی',
        labelEn: 'Executive Reports',
        descriptionFa: 'سود و زیان تجمیعی، جریان وجوه نقد و تحلیل شاخص‌ها',
        icon: 'chart',
        roles: ['CFO', 'ACCOUNTANT', 'TREASURY'],
      },
      {
        id: 'settings',
        labelFa: 'تنظیمات سیستم',
        labelEn: 'System Settings',
        descriptionFa: 'مدیریت سال مالی، دسترسی نقش‌ها و اتصال وب‌سرویس‌ها',
        icon: 'settings',
        roles: ['CFO'],
      },
      {
        id: 'style-guide',
        labelFa: 'کتابخانه کامپوننت‌ها',
        labelEn: 'Component Library',
        descriptionFa: 'مستندات زنده توکن‌های طراحی، کامپوننت‌ها و وضعیت‌های رابط کاربری',
        icon: 'layers',
        roles: ALL_ROLES,
        badge: 'UI',
      },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItemConfig[] = NAV_SECTIONS.flatMap((s) => s.items);

export function getNavItem(id: RouteId): NavItemConfig {
  return ALL_NAV_ITEMS.find((i) => i.id === id) ?? ALL_NAV_ITEMS[0];
}

export const ROLE_LABELS: Record<UserRole, { fa: string; en: string; person: string }> = {
  CFO: { fa: 'مدیر ارشد مالی / مدیرعامل', en: 'CFO / Managing Director', person: 'دکتر فرزام' },
  ACCOUNTANT: { fa: 'حسابدار ارشد', en: 'Senior Accountant', person: 'م. کمالی' },
  SALES: { fa: 'مدیر فروش و بازرگانی', en: 'Sales Director', person: 'ف. بهرامی' },
  TREASURY: { fa: 'مسئول خزانه‌داری', en: 'Treasury Lead', person: 'ح. رضایی' },
  AI_AGENT: { fa: 'عامل هوشمند (فقط پیش‌نویس)', en: 'AI Agent (Draft Only)', person: 'Farzam AI' },
};
