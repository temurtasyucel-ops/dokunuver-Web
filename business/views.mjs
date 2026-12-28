export const logo = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\"><title>Dokunuver</title><defs><linearGradient id=\"blue\" x2=\".8\" y2=\"1\"><stop stop-color=\"#2784ff\"/><stop offset=\"1\" stop-color=\"#133ebb\"/></linearGradient></defs><path fill=\"url(#blue)\" d=\"M12 4h17c15 0 26 9 29 21H43c-3-5-8-8-15-8H18v30h10c7 0 12-3 15-8h15C55 51 44 60 29 60H12a7 7 0 0 1-7-7V11a7 7 0 0 1 7-7Z\"/><circle cx=\"32\" cy=\"32\" r=\"7\" fill=\"#09add8\"/><path d=\"M46 32h12\" stroke=\"#09add8\" stroke-width=\"7\" stroke-linecap=\"round\"/></svg>";
import { plans, forms, today } from "./model.mjs";
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const title = "İşletmeler için web sitesi, kayıt ve otomasyon";
export const page = (
  heading,
  content,
  adminKey = "",
  description = "İşletmenize özel bir web sitesi kurun. Müşteri taleplerini, randevuları ve kayıtları tek bir panelden takip edin.",
) => `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(heading)} | Dokunuver</title><meta name="description" content="${esc(description)}">
${adminKey ? `<meta name="robots" content="noindex"><meta name="public-key" content="${esc(adminKey)}">` : ""}
<link rel="icon" type="image/svg+xml" href="/dokunuver.svg"><meta name="theme-color" content="#10234a">
<link rel="stylesheet" href="/isletme.css"><script defer src="/isletme.js"></script></head>
<body><header><a class="brand" href="/"><img src="/dokunuver.svg" width="40" height="40" alt=""><span>dokunu<b>ver</b></span></a>${adminKey ? '<a href="/">Siteye dön ↗</a>' : `<nav><a href="/#cozumler">Çözümler</a><a href="/isletme/demo">Örnek profil</a><a href="/#surec">Nasıl çalışır?</a></nav><a class="btn dark" href="/#basla">Teklif al ↗</a>`}</header>
<main>${content}</main><footer><a class="brand" href="/"><img src="/dokunuver.svg" width="40" height="40" alt=""><span>dokunu<b>ver</b></span></a><a href="/#cozumler">Hizmetler</a><a href="/isletme/demo">Örnek profil</a><a href="/nfc">Hediye ve özel NFC</a><a href="/kvkk">KVKK</a><a href="/gizlilik">Gizlilik</a><a href="/yonetim">Yönetim</a></footer></body></html>`;

function form(owner = "", demo = false, kind = "inquiry", chosen = "web") {
  return `<form id="lead" data-profile="${esc(owner)}">
 <label>${owner ? "Adınız" : "İşletmenizin adı"}<input name="business" minlength="2" maxlength="80" required autocomplete="${owner ? "name" : "organization"}" placeholder="${owner ? "Adınız" : "Örn. Lale Atölye"}"></label>
 <label>Telefon<input type="tel" name="phone" maxlength="22" autocomplete="tel" placeholder="05xx xxx xx xx" required></label>
 ${
   owner
     ? '<input type="hidden" name="plan" value="records">'
     : `<label>Önceliğiniz<select name="plan">${Object.entries(plans)
         .map(
           ([k, n]) =>
             `<option value="${k}" ${chosen === k ? "selected" : ""}>${n}</option>`,
         )
         .join("")}</select></label>`
 }

 ${kind === "appointment" ? `<label>Tercih ettiğiniz tarih ve saat<input type="datetime-local" name="preferred" min="${today()}T00:00" max="${today(Date.now() + 365 * 86400000)}T23:59" required></label><small>Türkiye saatiyle gelecekte bir saat seçin.</small>` : ""}
 ${kind === "course" ? '<label>Katılmak istediğiniz grup<select name="preferred" required><option value="">Grup seçin</option><option>Hafta içi gündüz</option><option>Hafta içi akşam</option><option>Hafta sonu</option><option>Fark etmez</option></select></label>' : ""}
 <label>${owner && kind !== "inquiry" ? "Eklemek istediğiniz not (isteğe bağlı)" : "Nasıl yardımcı olalım?"}<textarea name="note" rows="3" maxlength="400" placeholder="${owner ? "Kısaca belirtin" : "Örn. Kurs kayıtlarını internetten almak istiyoruz."}" ${owner && kind === "inquiry" ? 'minlength="2" required' : ""}></textarea></label>
 <input name="url" hidden tabindex="-1" autocomplete="off">
 ${demo ? "<small>Örnek form. Gerçek bilgi girmeyin. Veriler kaydedilmez.</small>" : `<label class="check"><input type="checkbox" required name="ack"><span><a href="/kvkk" target="_blank" rel="noopener">Aydınlatma metnini</a> okudum. ${owner ? "Talebimin bu işletmeye iletilmesini istiyorum." : "Projem hakkında iletişime geçilmesini istiyorum."}</span></label>`}
 <button class="btn" type="submit">${demo ? "Akışı dene" : owner ? "Talep bırak" : "Teklif iste"} ↗</button><div role="status"></div></form>`;
}
const cards = [
  [
    "web",
    "İşletmenize özel bir adres",
    "Hizmetlerinizi, çalışma saatlerinizi ve iletişim bilgilerinizi mobil uyumlu bir sayfada sunun.",
    "Kuaför, kafe ve yerel işletmeler",
  ],
  [
    "records",
    "Tüm kayıtlar tek yerde",
    "Kurs başvurularını, randevu taleplerini veya etkinlik kayıtlarını bir formdan toplayın. Gelen talepleri durumlarına göre ayırın.",
    "Atölye, kurs ve stüdyolar",
  ],
  [
    "auto",
    "Takip işlerini otomatikleştirin",
    "Yeni bir talep geldiğinde takip tarihi oluşsun. Bekleyen görüşmeleri ve yaklaşan abonelik bitişlerini panelde görün.",
    "Satış ve hizmet ekipleri",
  ],
];
export function home() {
  return page(
    title,
    `<section class="hero">
 <div><span class="tag">WEB TASARIMI & OTOMASYON</span>
 <h1>Web siteniz<br><em>iş de yapsın.</em></h1>
 <p>Müşterileriniz sizi bulsun, randevu istesin veya kayıt bıraksın. Siz de her talebi tek bir ekrandan takip edin.</p>
 <div class="actions"><a class="btn" href="#basla">Projemi anlatayım ↗</a><a class="under" href="/isletme/demo">Örnek siteyi aç →</a></div></div>
 <div class="preview"><div class="petal"></div>
 <div class="window"><div class="bar"><b>● ● ●</b><span>Örnek işletme profili</span></div>
 <div class="paper"><div class="mark">Lale <i>✳</i></div><span>SERAMİK ATÖLYESİ · İZMİR</span><h3>Biraz çamur,<br>biraz hayal.</h3><p>Cumartesi grubu için saat seçin.</p>
 <div id="times"><button aria-pressed="true">10.00</button><button aria-pressed="false">14.00</button><button aria-pressed="false">16.30</button></div></div></div>
 <div class="toast"><b>✓</b><div><strong>Örnek kayıt</strong><small id="slot" aria-live="polite">Cumartesi · 10.00 · Takip listesinde</small></div></div>
 </div></section>
 <section id="cozumler"><span class="tag">ÇÖZÜMLER</span><h2>Nereden <em>başlayalım?</em></h2><div class="tiles">
 ${cards.map(([k, h, p, a], i) => `<article><span>0${i + 1} / ${plans[k]}</span><h3>${h}</h3><p>${p}</p><small>${a}</small><div class="actions"><a class="under" href="${paths[k]}">İncele →</a><a class="under" href="#basla" data-plan="${k}">Teklif iste ↗</a></div></article>`).join("")}</div></section>
 <section id="surec" class="split"><div><span class="tag">NASIL ÇALIŞIR?</span><h2>İlk ziyaretten<br><em>ilk kayda.</em></h2><a class="under" href="/isletme/demo">Kayıt formunu deneyin →</a></div>
 <div class="steps"><h3>01 &nbsp; Profilinizi hazırlıyoruz.</h3><p>İşletmenizi ve hizmetlerinizi anlatan bir sayfa kuruyoruz.</p><h3>02 &nbsp; Müşteriniz talep bırakıyor.</h3><p>İletişim bilgileri ve tercih ettiği saat panelinize düşüyor.</p><h3>03 &nbsp; Görüşmeyi takip ediyorsunuz.</h3><p>Yeni taleplere bir gün sonrası için takip tarihi ekleniyor. Randevuyu müşterinizle siz kesinleştiriyorsunuz.</p></div></section>
 <aside class="gift"><strong>Web sitenizle birlikte ilk NFC kartınız hediye.</strong> <a class="under" href="/nfc">Kartınızı keşfedin →</a></aside>
 <section class="split contact" id="basla"><div><span class="tag">PROJE BAŞVURUSU</span><h2>İşinizi biraz<br><em>anlatır mısınız?</em></h2><p>Size uygun siteyi ve kayıt akışını birlikte planlayalım. Kurulum ve abonelik teklifini ihtiyaçlarınıza göre hazırlayalım.</p><p>Başvuru ücretsizdir. Ödeme alınmaz.</p><a class="under" href="https://wa.me/905075738349?text=Merhaba%2C%20web%20sitesi%20ve%20otomasyon%20hakkında%20bilgi%20almak%20istiyorum.">WhatsApp’tan yazın ↗</a></div>${form()}</section>`,
  );
}
export function publicProfile(p, demo = false) {
  const kind = p.form_type || "appointment";
  return page(
    p.name,
    `<section class="split contact"><div><span class="tag">${demo ? "ÖRNEK PROFİL · " : ""}${esc(p.city)} / ${esc(p.industry)}</span><h1 class="business-name">${esc(p.name)}</h1><p>${esc(p.description)}</p><h3>${esc(p.service)}</h3>${demo ? '<a class="under" href="/#basla">Böyle bir site istiyorum →</a>' : `<a class="btn" href="tel:+${esc(p.phone)}">İşletmeyi ara ↗</a>`}</div>${p.plan === "web" ? "" : `<div><h3>${forms[kind]}</h3><p>${kind === "appointment" ? "İşletme saati teyit ettiğinde randevunuz kesinleşir." : kind === "course" ? "Ön kayıt sonrasında kontenjan ve ders saati için aranırsınız." : "İşletme size ulaşarak teklifinizi hazırlar."}</p>${form(p.slug, demo, kind)}</div>`}</section>`,
    "",
    p.description,
  );
}
export function admin(key) {
  return page(
    "İşletme yönetimi",
    '<section id="admin"><h2>Yönetim paneli</h2><div id="desk"></div></section>',
    key,
  );
}

export const paths = {
  web: "/web-sitesi",
  records: "/kayit-sistemi",
  auto: "/otomasyon",
};
const useCases = {
  web: {
    title: "Sizi arayanlar <em>sizi bulsun.</em>",
    intro:
      "Bir ziyaretçi işletmenizin adını duyduğunda hangi hizmeti verdiğinizi, nerede olduğunuzu ve size nasıl ulaşacağını tek sayfada görsün.",
    steps: [
      [
        "Sizi tanıtalım",
        "İşletme adı, sektör, şehir, tanıtım metni ve öne çıkarmak istediğiniz hizmetle başlayalım.",
      ],
      [
        "İletişimi kolaylaştıralım",
        "Ziyaretçi telefonundan tek dokunuşla sizi arayabilsin. Sosyal medya hesaplarınızda paylaşabileceğiniz sabit bir adresiniz olsun.",
      ],
      [
        "İhtiyaca göre genişletelim",
        "İsterseniz aynı profil adresini koruyarak randevu talebi veya ön kayıt formu ekleyelim.",
      ],
    ],
  },
  records: {
    title: "Kayıtlarınız <em>dağılmasın.</em>",
    intro:
      "Gelen başvuruların hangi müşteriye ve hangi hizmete ait olduğunu tek ekranda görün. Formu işletmenizin çalışma şekline göre seçelim.",
    steps: [
      [
        "Randevu talebi",
        "Müşteri ileri bir tarih ve saat seçer. Talep panelinize gelir, müsaitliği kontrol edip randevuyu siz onaylarsınız.",
      ],
      [
        "Kurs ön kaydı",
        "Katılımcılar hafta içi gündüz, akşam veya hafta sonu gruplarından birini seçer. Siz de başvurular arasında grup adına göre arama yaparsınız.",
      ],
      [
        "Teklif talebi",
        "Müşteriniz ihtiyacını anlatır ve telefonunu bırakır. Teklif için geri döndüğünüzde kaydı görüşülüyor olarak işaretlersiniz.",
      ],
    ],
  },
  auto: {
    title: "Sıradaki işi <em>takip edin.</em>",
    intro:
      "Başvuru geldiğinde yeni kayıt açılır, takip zamanı hesaplanır. Ekibiniz yeni ve görüşülen talepleri ayrı ayrı görebilir.",
    steps: [
      [
        "Yeni kayıt",
        "Aynı kişinin aynı talebi iki dakika içinde yeniden göndermesi ikinci bir kayıt oluşturmaz.",
      ],
      [
        "Takip zamanı",
        "Standart başvuruya 24 saat sonrası atanır. Randevu tercihi daha erkense takip saati öne çekilir.",
      ],
      [
        "Geri dönüş",
        "Geciken yeni talepler panelde işaretlenir. Ekibiniz kayıt durumunu günceller. Müşteriye otomatik mesaj gönderilmez.",
      ],
    ],
  },
};
export function service(key) {
  const item = useCases[key];
  return page(
    plans[key],
    `<section class="split service"><div><a class="tag" href="/#cozumler">← ÇÖZÜMLER / ${plans[key]}</a><h1>${item.title}</h1><p>${item.intro}</p>
 <div class="actions"><a class="btn" href="#basla">Teklif iste ↗</a><a class="under" href="/isletme/demo">Örneği incele →</a></div></div>
 <div class="steps">${item.steps.map(([h, p], i) => `<h3>0${i + 1} &nbsp; ${h}</h3><p>${p}</p>`).join("")}</div></section>
 <section class="split contact" id="basla"><div><span class="tag">${plans[key]}</span><h2>Projenizi <em>konuşalım.</em></h2><p>Başvuru ücretsizdir. Kurulum ve abonelik teklifini ihtiyacınıza göre hazırlayalım.</p></div>${form("", false, "inquiry", key)}</section>`,
    "",
    item.intro,
  );
}

export function cardInfo() {
  return page(
    "Web sitenize özel NFC kart",
    `<section class="split service"><div><span class="tag">WEB SİTESİ MÜŞTERİLERİNE ÖZEL</span><h1>İlk kartınız <em>hediye.</em></h1><p>Web sitenizi Dokunuver’e yaptırdığınızda ilk NFC kartınızı hediye ediyoruz. Müşterileriniz telefonlarını yaklaştırarak sitenizi veya kayıt formunuzu açabilir.</p><div class="actions"><a class="btn" href="/web-sitesi">Web sitesi yaptırmak istiyorum ↗</a><a class="under" href="/yonetim">İşletme paneline gir →</a></div></div><div class="steps"><h3>Hediye kart</h3><p>Siteniz hazır olduğunda kartın hangi sayfayı açacağını birlikte belirleyelim.</p><h3>Ek kart</h3><p>İkinci bir kasa, masa veya ekip üyesi için işletme panelinden ek kart talebi bırakabilirsiniz.</p><h3>Kişiye veya dükkâna özel tasarım</h3><p>İsminizi, logonuzu ve renk tercihlerinizi paylaşın. Tasarımı ve varsa maliyeti üretimden önce sizinle netleştirelim.</p><a class="under" href="https://wa.me/905075738349?text=Merhaba%2C%20%C3%B6zel%20NFC%20tasar%C4%B1m%C4%B1%20hakk%C4%B1nda%20g%C3%B6r%C3%BC%C5%9Fmek%20istiyorum.">Tasarımı konuşalım ↗</a></div></section>`,
  );
}
