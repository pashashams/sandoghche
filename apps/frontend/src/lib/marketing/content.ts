import { MARKETING_ROUTES } from "./routes";
import { MIN_ORDER_TOMAN } from "./prices";

/**
 * Shared, page-spanning content for the public marketing site. Keeping nav,
 * footer, trust copy, steps, FAQ and disclaimers in one place keeps every public
 * route consistent (and lets dedicated pages reuse the same source of truth).
 *
 * Tone rules (content safety): no guaranteed-profit or "risk-free" claims; every
 * price is illustrative; licenses are placeholders until real ones are provided.
 */

export type IconKey =
  | "shield"
  | "ledger"
  | "receipt"
  | "id"
  | "support"
  | "gold"
  | "silver"
  | "wallet"
  | "scale"
  | "lock"
  | "phone"
  | "book"
  | "chart"
  | "delivery";

export interface NavLink {
  label: string;
  href: string;
}

/** Primary header navigation (brief: خانه، چطور کار می‌کند، طلا، نقره، کارمزدها، امنیت، سوالات متداول). */
export const NAV_LINKS: NavLink[] = [
  { label: "خانه", href: MARKETING_ROUTES.home },
  { label: "چطور کار می‌کند", href: MARKETING_ROUTES.howItWorks },
  { label: "طلا", href: MARKETING_ROUTES.gold },
  { label: "نقره", href: MARKETING_ROUTES.silver },
  { label: "کارمزدها", href: MARKETING_ROUTES.fees },
  { label: "امنیت", href: MARKETING_ROUTES.security },
  { label: "سوالات متداول", href: MARKETING_ROUTES.faq },
];

export interface FooterSection {
  title: string;
  links: NavLink[];
}

export const FOOTER_SECTIONS: FooterSection[] = [
  {
    title: "محصول",
    links: [
      { label: "طلای ۱۸ عیار", href: MARKETING_ROUTES.gold },
      { label: "نقره سرمایه‌ای", href: MARKETING_ROUTES.silver },
      { label: "چطور کار می‌کند", href: MARKETING_ROUTES.howItWorks },
      { label: "کارمزدها", href: MARKETING_ROUTES.fees },
    ],
  },
  {
    title: "شرکت",
    links: [
      { label: "آموزش", href: MARKETING_ROUTES.learn },
      { label: "امنیت و نگهداری", href: MARKETING_ROUTES.security },
      { label: "سوالات متداول", href: MARKETING_ROUTES.faq },
    ],
  },
  {
    title: "قوانین و اعتماد",
    links: [
      { label: "مجوزها و نمادها", href: MARKETING_ROUTES.licenses },
      { label: "افشای ریسک", href: MARKETING_ROUTES.risks },
      { label: "حریم خصوصی", href: MARKETING_ROUTES.security },
    ],
  },
  {
    title: "پشتیبانی",
    links: [
      { label: "تماس با ما", href: MARKETING_ROUTES.contact },
      { label: "مرکز یادگیری", href: MARKETING_ROUTES.learn },
    ],
  },
];

export interface TrustItem {
  icon: IconKey;
  title: string;
  sub: string;
}

/** Trust strip (brief §2). */
export const TRUST_ITEMS: TrustItem[] = [
  { icon: "shield", title: "مالکیت شفاف", sub: "دارایی شما به‌صورت وزنی و مشخص ثبت می‌شود." },
  { icon: "ledger", title: "دفترکل قابل پیگیری", sub: "هر تراکنش در دفتری تغییرناپذیر ثبت می‌شود." },
  { icon: "receipt", title: "کارمزد روشن", sub: "کارمزدها پیش از تأیید سفارش نمایش داده می‌شوند." },
  { icon: "id", title: "احراز هویت امن", sub: "ورود با کد یک‌بارمصرف و احراز هویت." },
  { icon: "support", title: "پشتیبانی", sub: "همراه شما برای پرسش‌ها و راهنمایی." },
];

export interface Step {
  title: string;
  desc: string;
  icon: IconKey;
}

/** How it works (brief §4) — a true 5-step sequence. */
export const HOW_STEPS: Step[] = [
  {
    title: "ثبت‌نام و احراز هویت",
    desc: "با شماره موبایل و کد یک‌بارمصرف وارد شوید و احراز هویت را تکمیل کنید.",
    icon: "id",
  },
  {
    title: "شارژ کیف پول",
    desc: "کیف پول ریالی خود را برای خرید آماده کنید.",
    icon: "wallet",
  },
  {
    title: "خرید طلا یا نقره",
    desc: "مبلغ یا وزن دلخواه را انتخاب و سفارش را با قیمت لحظهٔ ثبت نهایی کنید.",
    icon: "gold",
  },
  {
    title: "مشاهده دارایی در صندوقچه",
    desc: "موجودی وزنی، ارزش تقریبی و تاریخچهٔ تراکنش‌ها را پیگیری کنید.",
    icon: "ledger",
  },
  {
    title: "فروش یا درخواست تحویل فیزیکی",
    desc: "هر زمان بخواهید بفروشید؛ تحویل فیزیکی در صورت فعال‌بودن قابل درخواست است.",
    icon: "delivery",
  },
];

export interface WhyItem {
  icon: IconKey;
  title: string;
  desc: string;
}

/** Why Sandoghche (brief §6). */
export const WHY_ITEMS: WhyItem[] = [
  {
    icon: "receipt",
    title: "کارمزد شفاف",
    desc: "پیش از تأیید هر سفارش، کارمزد و مبلغ نهایی را می‌بینید؛ هیچ هزینهٔ پنهانی نیست.",
  },
  {
    icon: "ledger",
    title: "دفترکل مالکیت روشن",
    desc: "موجودی شما از روی دفتر تراکنش‌های تغییرناپذیر محاسبه می‌شود و قابل پیگیری است.",
  },
  {
    icon: "id",
    title: "تجربهٔ فارسی و راست‌چین",
    desc: "رابط کاربری کاملاً فارسی، با اعداد و تاریخ شمسی و خوانایی بالا.",
  },
  {
    icon: "wallet",
    title: "موبایل‌محور",
    desc: "وب‌اپ سبک و سریع که روی موبایل برای استفادهٔ روزمره طراحی شده است.",
  },
  {
    icon: "shield",
    title: "امنیت و نگهداری",
    desc: "ورود امن با کد یک‌بارمصرف و کنترل دسترسی برای محافظت از حساب شما.",
  },
  {
    icon: "support",
    title: "پشتیبانی و آموزش",
    desc: "مرکز یادگیری و تیم پشتیبانی برای پاسخ به پرسش‌های شما.",
  },
];

export interface ProductInfo {
  metal: "gold" | "silver";
  name: string;
  tagline: string;
  benefits: string[];
  risk: string;
  href: string;
}

export const PRODUCTS: Record<"gold" | "silver", ProductInfo> = {
  gold: {
    metal: "gold",
    name: "طلای ۱۸ عیار",
    tagline: "پس‌انداز در طلای آب‌شدهٔ ۱۸ عیار، به‌صورت وزنی و دقیق تا میلی‌گرم.",
    benefits: [
      "نقدشوندگی بالا و امکان فروش در هر زمان",
      "ثبت دقیق دارایی به‌صورت وزنی (گرم/میلی‌گرم)",
      "شروع از مبالغ کوچک، بدون نیاز به خرید سکه یا شمش کامل",
    ],
    risk: "قیمت طلا با بازار نوسان دارد؛ ارزش دارایی شما می‌تواند کم یا زیاد شود.",
    href: MARKETING_ROUTES.gold,
  },
  silver: {
    metal: "silver",
    name: "نقره سرمایه‌ای",
    tagline: "ورود ارزان‌تر به فلزات گران‌بها برای متنوع‌کردن پس‌انداز.",
    benefits: [
      "نقطهٔ ورود ارزان‌تر نسبت به طلا",
      "ابزاری برای تنوع‌بخشی به سبد دارایی",
      "ثبت وزنی و شفاف، مانند طلا",
    ],
    risk: "نقره معمولاً نوسان و فاصلهٔ خرید/فروش (اسپرد) بیشتری از طلا دارد.",
    href: MARKETING_ROUTES.silver,
  },
};

export interface FaqItem {
  q: string;
  a: string;
}

/** FAQ (brief §9 requires ≥6). Home shows the first 6; /faq shows all. */
export const FAQ_ITEMS: FaqItem[] = [
  {
    q: "صندوقچه چیست؟",
    a: "صندوقچه یک پلتفرم پس‌انداز و سرمایه‌گذاری در طلا و نقره است. شما می‌توانید به‌صورت دیجیتال و وزنی طلا یا نقره بخرید، دارایی خود را پیگیری کنید و هر زمان بخواهید بفروشید. خرید و مدیریت دارایی در وب‌اپ انجام می‌شود و این وب‌سایت برای آشنایی و اعتمادسازی است.",
  },
  {
    q: "آیا طلای من واقعی است؟",
    a: "دارایی شما به‌صورت وزنی (گرم/میلی‌گرم) و پشتوانهٔ فلز گران‌بها ثبت می‌شود و موجودی‌تان از روی دفتر تراکنش‌های تغییرناپذیر محاسبه می‌شود. جزئیات کامل نگهداری و سپرده‌گذاری در صفحهٔ امنیت توضیح داده شده است.",
  },
  {
    q: "خرید از چه مبلغی ممکن است؟",
    a: "خرید از مبالغ کوچک امکان‌پذیر است تا پس‌انداز برای همه در دسترس باشد؛ مبلغ دقیق حداقل سفارش در وب‌اپ و هنگام ثبت سفارش نمایش داده می‌شود.",
  },
  {
    q: "کارمزدها چگونه محاسبه می‌شود؟",
    a: "کارمزد هر سفارش پیش از تأیید نهایی، به‌همراه مبلغ کل، به‌صورت شفاف نمایش داده می‌شود؛ بنابراین پیش از پرداخت دقیقاً می‌دانید چه مبلغی می‌پردازید. جزئیات در صفحهٔ کارمزدها آمده است.",
  },
  {
    q: "چطور وارد وب‌اپ شوم؟",
    a: "از دکمهٔ «شروع سرمایه‌گذاری» یا «ورود به صندوقچه» در همین صفحه استفاده کنید. ورود با شمارهٔ موبایل و کد یک‌بارمصرف انجام می‌شود و پس از احراز هویت می‌توانید خرید کنید.",
  },
  {
    q: "آیا امکان دریافت فیزیکی وجود دارد؟",
    a: "درخواست تحویل فیزیکی در صورت فعال‌بودن این قابلیت امکان‌پذیر است. شرایط، حداقل وزن و هزینه‌های احتمالی در زمان ارائهٔ این سرویس در وب‌اپ اعلام می‌شود.",
  },
  {
    q: "تفاوت طلا و نقره در صندوقچه چیست؟",
    a: "طلا معمولاً نقدشوندگی بالاتر و نوسان کمتری دارد، در حالی‌که نقره نقطهٔ ورود ارزان‌تری دارد اما نوسان و اسپرد بیشتری دارد. هر دو به‌صورت وزنی و شفاف ثبت می‌شوند.",
  },
  {
    q: "آیا قیمت‌ها لحظه‌ای است؟",
    a: "قیمت‌های نمایش‌داده‌شده روی این وب‌سایت جنبهٔ نمونه و آشنایی دارند. قیمت نهایی هر سفارش در لحظهٔ ثبت در وب‌اپ تعیین و قفل می‌شود.",
  },
  {
    q: "چطور دارایی‌ام را می‌فروشم؟",
    a: "هر زمان بخواهید می‌توانید از داخل وب‌اپ بخشی یا همهٔ دارایی خود را بفروشید؛ مبلغ حاصل به کیف پول ریالی شما اضافه می‌شود و قابل برداشت است.",
  },
  {
    q: "اطلاعات و دارایی من چطور محافظت می‌شود؟",
    a: "ورود تنها با کد یک‌بارمصرف انجام می‌شود، دسترسی‌ها کنترل‌شده است و دفترکل دارایی تغییرناپذیر نگهداری می‌شود. توضیحات بیشتر در صفحهٔ امنیت آمده است.",
  },
];

export interface SecurityPoint {
  icon: IconKey;
  title: string;
  desc: string;
}

export const SECURITY_POINTS: SecurityPoint[] = [
  {
    icon: "ledger",
    title: "دفترکل تغییرناپذیر",
    desc: "هر تراکنش یک‌بار و برای همیشه ثبت می‌شود؛ موجودی شما از همین دفتر محاسبه می‌شود.",
  },
  {
    icon: "lock",
    title: "ورود امن",
    desc: "ورود تنها با کد یک‌بارمصرف؛ بدون رمز ثابتی که قابل لو رفتن باشد.",
  },
  {
    icon: "shield",
    title: "کنترل دسترسی",
    desc: "تفکیک نقش‌ها و دسترسی‌های کنترل‌شده برای محافظت از حساب و دارایی شما.",
  },
  {
    icon: "id",
    title: "حریم خصوصی داده",
    desc: "داده‌های شخصی شما تنها برای ارائهٔ سرویس و احراز هویت استفاده می‌شود.",
  },
];

/** Reusable disclaimers (content safety). */
export const DISCLAIMERS = {
  price:
    "قیمت‌های نمایش‌داده‌شده نمونه و تقریبی هستند. قیمت نهایی در زمان ثبت سفارش در وب‌اپ تعیین می‌شود.",
  calculator:
    "این محاسبه تقریبی است و قیمت نهایی در زمان ثبت سفارش در وب‌اپ مشخص می‌شود.",
  risk: "سرمایه‌گذاری در طلا و نقره با نوسان قیمت همراه است و هیچ بازدهی تضمین‌شده‌ای ندارد. پیش از تصمیم‌گیری، صفحهٔ افشای ریسک را بخوانید.",
  licenses:
    "این بخش جایگاه نمایش مجوزها و نمادهای اعتماد است. مجوزهای واقعی پس از دریافت در همین‌جا نمایش داده می‌شوند و متن حقوقی نهایی پیش از انتشار باید بازبینی شود.",
} as const;

export const MIN_ORDER_LABEL_TOMAN = MIN_ORDER_TOMAN;
