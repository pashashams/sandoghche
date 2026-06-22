/**
 * Profile, bank accounts, device sessions, and support content. Mock-only;
 * sensitive values are masked (never the full card/IBAN here — docs 004 §A.6).
 */

export interface MockBankAccount {
  name: string;
  bankNameFa: string;
  ibanMasked: string;
  cardMasked: string;
  status: "VERIFIED" | "PENDING" | "REJECTED";
}

export interface MockDeviceSession {
  id: string;
  deviceFa: string;
  locationFa: string;
  lastActiveAt: string;
  current: boolean;
}

export interface MockProfile {
  fullNameFa: string;
  mobileMasked: string;
  nationalIdMasked: string;
  joinedAt: string;
  balanceHidden: boolean; // persisted to the device session, not the server
}

export const mockProfile: MockProfile = {
  fullNameFa: "سارا محمدی",
  mobileMasked: "۰۹۱۲•••۴۵۶۷",
  nationalIdMasked: "•••••۸۹۰",
  joinedAt: "2026-03-01T10:00:00+03:30",
  balanceHidden: false,
};

export const mockBankAccounts: MockBankAccount[] = [
  {
    name: "BA-0001",
    bankNameFa: "بانک ملت",
    ibanMasked: "IR•• •••• •••• •••• ۱۲۳۴",
    cardMasked: "••• ۱۲۳۴",
    status: "VERIFIED",
  },
  {
    name: "BA-0002",
    bankNameFa: "بانک سامان",
    ibanMasked: "IR•• •••• •••• •••• ۹۸۷۶",
    cardMasked: "••• ۹۸۷۶",
    status: "PENDING",
  },
];

export const mockDeviceSessions: MockDeviceSession[] = [
  {
    id: "DS-001",
    deviceFa: "آیفون — سافاری",
    locationFa: "تهران، ایران",
    lastActiveAt: "2026-06-22T14:30:00+03:30",
    current: true,
  },
  {
    id: "DS-002",
    deviceFa: "ویندوز — کروم",
    locationFa: "تهران، ایران",
    lastActiveAt: "2026-06-21T20:12:00+03:30",
    current: false,
  },
];

export interface MockFaq {
  q: string;
  a: string;
}

export const mockFaqs: MockFaq[] = [
  {
    q: "موجودی من چگونه محاسبه می‌شود؟",
    a: "همه‌ی موجودی‌ها از دفتر تراکنش (لجر) محاسبه می‌شوند؛ هیچ عدد دستی ذخیره نمی‌شود.",
  },
  {
    q: "چرا قیمت فقط چند ثانیه معتبر است؟",
    a: "قیمت طلا لحظه‌ای تغییر می‌کند. برای تسویه‌ی منصفانه، قیمت در لحظه‌ی تأیید قفل می‌شود و پس از انقضا باید دوباره استعلام بگیرید.",
  },
  {
    q: "برداشت‌ها چقدر طول می‌کشد؟",
    a: "برداشت‌ها پس از بررسی و تأیید انجام می‌شوند و ممکن است تا چند ساعت زمان ببرد.",
  },
];
