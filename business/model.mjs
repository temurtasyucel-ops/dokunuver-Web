export const plans = {
  web: "Web sitesi",
  records: "Kayıt sistemi",
  auto: "Otomasyon",
};
export const forms = {
  appointment: "Randevu talebi",
  course: "Kurs ön kaydı",
  inquiry: "Teklif talebi",
};
export const states = {
  draft: "Taslak",
  trial: "Deneme",
  active: "Aktif",
  paused: "Durduruldu",
  cancelled: "İptal",
};
export const stages = {
  new: "Yeni",
  contact: "Görüşülüyor",
  won: "Tamamlandı",
  closed: "Kapandı",
};
export const today = (now = Date.now()) =>
  new Date(now + 10800000).toISOString().slice(0, 10);
export const live = (p, day = today()) =>
  !!p && ["active", "trial"].includes(p.state) && p.until_date >= day;
export function phone(value) {
  const digits = String(value || "")
    .replace(/[\s()+-]/g, "")
    .replace(/^(?:90|0)(?=\d{10}$)/, "");
  return /^[2345]\d{9}$/.test(digits) ? "90" + digits : "";
}
export function field(value, max, min = 1) {
  const v = typeof value === "string" ? value.trim() : "";
  if (v.length < min || v.length > max || /[\0-\x08]/.test(v))
    throw new RangeError();
  return v;
}
export function profile(p) {
  const slug = field(p.slug, 50, 3);
  if (
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ||
    slug === "demo" ||
    !Object.hasOwn(plans, p.plan) ||
    !Object.hasOwn(states, p.state) ||
    !phone(p.phone)
  )
    throw new RangeError();
  const d = field(p.until_date, 10, 10);
  if (
    !/^20\d\d-\d\d-\d\d$/.test(d) ||
    new Date(d).toISOString().slice(0, 10) !== d
  )
    throw new RangeError();
  const form_type = p.form_type ?? "appointment";
  if (!Object.hasOwn(forms, form_type)) throw new RangeError();
  return {
    slug,
    name: field(p.name, 80, 2),
    industry: field(p.industry, 60),
    city: field(p.city, 60),
    description: field(p.description, 400),
    phone: phone(p.phone),
    service: field(p.service, 90),
    plan: p.plan,
    state: p.state,
    until_date: d,
    form_type,
  };
}
export function requestData(p, owner) {
  if (
    !phone(p.phone) ||
    !Object.hasOwn(plans, p.plan) ||
    p.url ||
    p.ack !== "on"
  )
    throw new RangeError();
  const form = owner?.form_type || "inquiry";
  let preferred = null;
  if (form === "appointment") {
    preferred = field(p.preferred, 16, 16);
    const t = Date.parse(preferred + "+03:00");
    if (
      !/^20\d\d-\d\d-\d\dT\d\d:\d\d$/.test(preferred) ||
      !Number.isFinite(t) ||
      today(t) !== preferred.slice(0, 10) ||
      t <= Date.now() ||
      t > Date.now() + 366 * 86400000
    )
      throw new RangeError();
  }
  if (form === "course") preferred = field(p.preferred, 80);
  return [
    owner?.slug ?? null,
    field(p.business, 80, 2),
    phone(p.phone),
    owner?.plan ?? p.plan,
    field(p.note, 400, owner && form === "inquiry" ? 2 : 0),
    form,
    preferred,
  ];
}
export function renew(date, months) {
  const d = new Date(date + "T00:00:00Z"),
    day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const last = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
  ).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d.toISOString().slice(0, 10);
}

export const kinds = {
  gift: "Hediye kart",
  extra: "Ek kart",
  custom: "Özel tasarım",
};
export const steps = {
  requested: "Talep alındı",
  design: "Tasarımda",
  ready: "Hazır",
  delivered: "Teslim edildi",
  cancelled: "İptal",
};

export const progress = {
  web: {
    planned: "Planlandı",
    design: "Tasarım",
    build: "Geliştirme",
    review: "Müşteri onayı",
    live: "Yayında",
    paused: "Beklemede",
    closed: "Arşiv",
  },
  auto: {
    planned: "Planlandı",
    build: "Kurulum",
    test: "Test",
    live: "Aktif",
    paused: "Durduruldu",
    closed: "Arşiv",
  },
};
export const legacy = {
  codes: ["Kart kodları", "/panel"],
  links: ["Akıllı bağlantılar", "/panel/smart-links"],
  stock: ["Stok", "/panel/stok"],
  orders: ["Geçmiş siparişler", "/panel/siparisler"],
  history: ["İşlem geçmişi", "/panel/islem-gecmisi"],
  password: ["Şifre", "/panel/sifre"],
};
