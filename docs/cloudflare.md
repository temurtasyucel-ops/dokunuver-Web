# Dokunuver işletme platformu

## Yayın yapısı

- Ana siteyi dokunuver-web Worker sunar. Kaynak kod business/ dizinindedir. Web sitesi, kayıt sistemi ve otomasyon başvuruları /basvuru adresinden alınır.
- D1 veritabanı dokunuver-isletme, DB bağlaması üzerinden kullanılır. İlk kurulum şeması business/schema.sql dosyasındadır. Profil, abonelik değişiklikleri, talepler ve kısa süreli hız sınırı kayıtları ayrı tablolarda tutulur.
- /yonetim için Supabase Auth kullanılır. supabase/dokunuver-manager.sql yalnızca oturum sahibinin site_admins kaydını sınar. PUBLIC_KEY herkese açık Dokunuver anahtarıdır.
- NFC bağlaması dokunuver-nfc Worker’ına gider. Bu Worker, Next.js uygulamasını ve statik dosyaları sunar. /x, /i, /panel ve /api yolları korunur. NFC Worker’ının bağımsız workers.dev adresi kapalı tutulur.
- Alan adının bütün yolları dokunuver-web’e gider. Yeni Worker içinde Vercel’e geri dönüş yoktur. METUnic kaynak ad sunucuları ns1.metunic.com.tr ve ns2.metunic.com.tr idi. Cloudflare hedefleri bailey.ns.cloudflare.com ve ignat.ns.cloudflare.com. Eski A kaydı 216.198.79.1 idi. Geri dönüş gerekirse önce mevcut Vercel yayınını kontrol edin.

## Yönetim

1. /yonetim üzerinden Dokunuver yönetici hesabıyla giriş yapın. /panel eski NFC operasyonlarına ayrılmıştır.
2. Gelen başvurudan profil taslağı oluşturun veya yeni profil açın. Profil adresi kayıt sonrasında değişmez.
3. Bir işletmeye başvuru erişimi vermek için o işletmeye ait doğrulanmış Supabase Auth hesabının kullanıcı kimliğini girin. Otomatik hesap açılmaz ve davet gönderilmez. Alanı boş bırakmak yalnızca yöneticilere erişim verir.
4. Deneme veya aktif durumunu seçip son geçerlilik gününü kaydedin. Profil o gün Türkiye saatiyle gün sonuna kadar yayında kalır. Duraklatma ve iptal yayını kapatır. Bir ay veya on iki ay uzatma manuel yapılır. Kredi kartı veya otomatik ödeme yoktur.
5. Web sitesi planında iletişim profili sunulur. Kayıt ve otomasyon planlarında başvuru formu da bulunur. Talep kesinleşmiş randevu sayılmaz. Sistem takip zamanını 24 saat sonrasına ayarlar. Randevu daha erkense takip zamanı o saate çekilir. Randevu, kurs ön kaydı ve teklif talebi formlarından biri seçilebilir. Yönetim ekranında son 500 başvuru ve son 100 abonelik değişikliği gösterilir. Otomatik e-posta ya da WhatsApp gönderilmez.

## Derleme

Node 24 kullanın. npm ci sonrasında npm run build:business ön uç Worker'ını .preview/business.mjs olarak hazırlar. node --test tests/*.test.mjs ile yerel sınamaları çalıştırın. Yönetim senaryoları yalıtılmış SQLite ve taklit kimlik sağlayıcısı kullanır.

İki Worker aynı anda yerel olarak sınanabilir. NFC derlemesinin ve check:cloudflare adımının ardından npm run preview:platform -- --check komutu boş bir D1 deneme veritabanı ile sayfaları ve başvuruyu sınar. npm run preview:platform adresi 127.0.0.1:8787 üzerinde açar. Bu veriler kalıcı değildir.

NFC derlemesinden önce NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY değerlerini Dokunuver projesine göre ayarlayın. npm run build:cloudflare ve npm run check:cloudflare ile .preview/production.mjs modülünü üretin. Yerel Workers sınamasında sunucu anahtarı gerekmez. cf build bu OpenNext projesini desteklemediğinden OpenNext ve esbuild kullanılır.

Workers API ile dokunuver-nfc yayını için .open-next/assets dosyalarını ASSETS bağlamasıyla yükleyin. scripts/asset-manifest.mjs manifest üretir. scripts/upload-bucket.mjs yalnızca Cloudflare’ın geçici yükleme oturumu için yardımcıdır. Uyumluluk tarihi 2026-08-06, bayraklar nodejs_compat ve global_fetch_strictly_public. Sunucu anahtarı SUPABASE_SECRET_KEY sadece NFC Worker içinde şifreli olarak saklanır. Güncellemede secret_text bağlamalarını koruyun. Ana site uyumluluk tarihi 2026-09-01. Derleme yayımlama yapmaz.

Eski mağaza önizlemesi ve /urunler yolları /nfc bilgilendirme sayfasına yönlenir. /yonetim altında işletmeyi açıp NFC kartları bölümünden hediye, ek kart ve tasarım işlerini yönetin. Yalnızca yönetici hediye tanımlar ve durum değiştirir. İptal edilen hediye yeniden tanımlanabilir. Bu akış ücret tahsil etmez.
