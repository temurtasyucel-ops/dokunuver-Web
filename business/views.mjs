import {plans} from "./model.mjs";
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const title="İşletmeler için web sitesi, kayıt ve otomasyon";
export const page=(heading,content,adminKey="")=>`<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(heading)} | Dokunuver</title><meta name="description" content="İşletmenize özel bir web sitesi kurun. Müşteri taleplerini, randevuları ve kayıtları tek bir panelden takip edin.">
${adminKey?`<meta name="robots" content="noindex"><meta name="public-key" content="${esc(adminKey)}">`:""}
<link rel="stylesheet" href="/isletme.css"><script defer src="/isletme.js"></script></head>
<body><header><a class="brand" href="/"><i>✳</i>dokunuver</a><nav><a href="/#cozumler">Çözümler</a><a href="/isletme/demo">Örnek profil</a><a href="/#surec">Nasıl çalışır?</a></nav><a class="btn dark" href="/#basla">Teklif al ↗</a></header>
<main>${content}</main><footer><a class="brand" href="/"><i>✳</i>dokunuver</a><a href="/#cozumler">Hizmetler</a><a href="/isletme/demo">Örnek profil</a><a href="/nfc">NFC kartlar</a><a href="/kvkk">KVKK</a><a href="/gizlilik">Gizlilik</a><a href="/yonetim">Yönetim</a></footer></body></html>`;

function form(owner="",demo=false) {
 return `<form id="lead" data-profile="${esc(owner)}">
 <label>${owner?"Adınız":"İşletmenizin adı"}<input name="business" minlength="2" maxlength="80" required autocomplete="${owner?"name":"organization"}" placeholder="${owner?"Adınız":"Örn. Lale Atölye"}"></label>
 <label>Telefon<input type="tel" name="phone" maxlength="22" autocomplete="tel" placeholder="05xx xxx xx xx" required></label>
 ${owner?'<input type="hidden" name="plan" value="records">':`<label>Önceliğiniz<select name="plan">${Object.entries(plans).map(([k,n])=>`<option value="${k}">${n}</option>`).join("")}</select></label>`}
 <label>${owner?"Talep ettiğiniz gün ve saat":"Nasıl yardımcı olalım?"}<textarea name="note" rows="3" maxlength="400" placeholder="${owner?"Örn. Cumartesi saat 14.00":"Örn. Kurs kayıtlarını internetten almak istiyoruz."}" ${owner?"required":""}></textarea></label>
 <input name="url" hidden tabindex="-1" autocomplete="off">
 ${demo?"<small>Örnek form. Gerçek bilgi girmeyin. Veriler kaydedilmez.</small>":`<label class="check"><input type="checkbox" required name="ack"><span><a href="/kvkk" target="_blank" rel="noopener">Aydınlatma metnini</a> okudum. ${owner?"Talebimin bu işletmeye iletilmesini istiyorum.":"Projem hakkında iletişime geçilmesini istiyorum."}</span></label>`}
 <button class="btn" type="submit">${demo?"Akışı dene":owner?"Talep bırak":"Teklif iste"} ↗</button><div role="status"></div></form>`;
}
const cards=[
 ["web","İşletmenize özel bir adres","Hizmetlerinizi, çalışma saatlerinizi ve iletişim bilgilerinizi mobil uyumlu bir sayfada sunun.","Kuaför, kafe ve yerel işletmeler"],
 ["records","Tüm kayıtlar tek yerde","Kurs başvurularını, randevu taleplerini veya etkinlik kayıtlarını bir formdan toplayın. Gelen talepleri durumlarına göre ayırın.","Atölye, kurs ve stüdyolar"],
 ["auto","Takip işlerini otomatikleştirin","Yeni bir talep geldiğinde takip tarihi oluşsun. Bekleyen görüşmeleri ve yaklaşan abonelik bitişlerini panelde görün.","Satış ve hizmet ekipleri"]
];
export function home(){
 return page(title,`<section class="hero">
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
 ${cards.map(([k,h,p,a],i)=>`<article><span>0${i+1} / ${plans[k]}</span><h3>${h}</h3><p>${p}</p><small>${a}</small><a class="under" href="#basla" data-plan="${k}">Teklif iste ↗</a></article>`).join("")}</div></section>
 <section id="surec" class="split"><div><span class="tag">NASIL ÇALIŞIR?</span><h2>İlk ziyaretten<br><em>ilk kayda.</em></h2><a class="under" href="/isletme/demo">Kayıt formunu deneyin →</a></div>
 <div class="steps"><h3>01 &nbsp; Profilinizi hazırlıyoruz.</h3><p>İşletmenizi ve hizmetlerinizi anlatan bir sayfa kuruyoruz.</p><h3>02 &nbsp; Müşteriniz talep bırakıyor.</h3><p>İletişim bilgileri ve tercih ettiği saat panelinize düşüyor.</p><h3>03 &nbsp; Görüşmeyi takip ediyorsunuz.</h3><p>Yeni taleplere bir gün sonrası için takip tarihi ekleniyor. Randevuyu müşterinizle siz kesinleştiriyorsunuz.</p></div></section>
 <section class="split contact" id="basla"><div><span class="tag">PROJE BAŞVURUSU</span><h2>İşinizi biraz<br><em>anlatır mısınız?</em></h2><p>Size uygun siteyi ve kayıt akışını birlikte planlayalım. Kurulum ve abonelik teklifini ihtiyaçlarınıza göre hazırlayalım.</p><p>Başvuru ücretsizdir. Ödeme alınmaz.</p><a class="under" href="https://wa.me/905075738349?text=Merhaba%2C%20web%20sitesi%20ve%20otomasyon%20hakkında%20bilgi%20almak%20istiyorum.">WhatsApp’tan yazın ↗</a></div>${form()}</section>`);
}
export function publicProfile(p,demo=false){
 return page(p.name,`<section class="split contact"><div><span class="tag">${demo?"ÖRNEK PROFİL · ":""}${esc(p.city)} / ${esc(p.industry)}</span><h2>${esc(p.name)}</h2><p>${esc(p.description)}</p><h3>${esc(p.service)}</h3>${demo?'<a class="under" href="/#basla">Böyle bir site istiyorum →</a>':`<a class="btn" href="tel:+${esc(p.phone)}">İşletmeyi ara ↗</a>`}</div>${p.plan==="web"?"":`<div><h3>Talep oluştur</h3><p>Başvurunuz randevu onayı anlamına gelmez.</p>${form(p.slug,demo)}</div>`}</section>`);
}
export function admin(key){
 return page("İşletme yönetimi",'<section id="admin"><h2>İşletme yönetimi</h2><div id="desk"></div></section>',key);
}
