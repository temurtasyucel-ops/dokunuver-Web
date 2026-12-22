import { availableStands, money } from "./site-content.mjs";

export const presets = [
  ["Kafe & restoran", "Kasada yorum alın, paket siparişler için WhatsApp’a yönlendirin.", "google-yorum", "whatsapp"],
  ["Salon & stüdyo", "Portföyünüzü gösterin, randevu taleplerini WhatsApp’ta toplayın.", "instagram", "whatsapp"],
  ["Emlak ofisi", "İlanı yerinde gösterin, görüşme taleplerini doğrudan alın.", "ilan", "whatsapp"],
  ["Mağaza", "Satış sonrasında müşterilerinizle iletişimde kalın.", "instagram", "google-yorum"],
];

export function quote(products, settings, counts, standId) {
  const lines = products.filter(p => p.enabled !== false && Number.isInteger(counts[p.id]) &&
    counts[p.id] > 0 && counts[p.id] <= 99).map(p => {
    const stand = availableStands(p, settings).find(s => s.id === standId);
    const cents = (Math.round(p.price * 100) + Math.round((stand?.price || 0) * 100)) * counts[p.id];
    return { title: p.title, count: counts[p.id], stand: stand?.title, cents };
  });
  const total = lines.reduce((sum, item) => sum + item.cents, 0) / 100;
  const message = ["Merhaba, Dokunuver işletme paketim için teklif almak istiyorum.",
    ...lines.map(l => l.count + " × " + l.title + (l.stand ? " + " + l.stand : " (standsız)")),
    "Kargo hariç ürün toplamı: " + money(total), "Fiyatı ve teslim süresini teyit edebilir misiniz?"].join("\n");
  return { lines, total, message };
}
