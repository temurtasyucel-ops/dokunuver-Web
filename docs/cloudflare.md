# Dokunuver yayını

## Üretim uygulaması

Node 24 ile npm ci, npm run build:cloudflare ve npm run check:cloudflare çalıştırılır. OpenNext derlemesi ve yerel Workers testi ayrı adımlardır. cf build bu OpenNext projesini desteklemiyor. Kontrol betiği .preview/production.mjs modülünü oluşturur ve Miniflare ile doğrular. Yerel test Supabase'e bağlanmaz.

Workers dağıtımında .preview/production.mjs ES modülü, .open-next/assets dizini ASSETS bağlaması, nodejs_compat ve global_fetch_strictly_public bayrakları, 2026-08-06 uyumluluk tarihi ve aynı Worker'a WORKER_SELF_REFERENCE servis bağlaması kullanılır. Bu adımlar otomatik yayımlama yapmaz.

- NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY değerleri derleme ve çalışma ortamında Dokunuver projesinden alınır.
- SUPABASE_SECRET_KEY yalnızca Worker secret olarak tanımlanır. Kaynak koduna veya istemciye eklenmez.
- VERCEL_ENV değeri önizlemede preview olmalı. Bazı panel işlemleri bu değere bağlıdır. Önizleme için üretim yazma anahtarı kullanılmamalı.
- Katalog fiyatı, oturum, yetkisiz istekler, mevcut /x/ ve /i/ bağlantıları, PDF üretimi ve medya erişimi doğrulanmadan trafiği değiştirmeyin. DNS kayıtlarını kayıt kuruluşundaki listeyle karşılaştırın. Eski yayını geri dönüş için saklayın.

## Bağımsız mağaza önizlemesi

.preview/catalog.json içine yalnızca yayımlanabilir katalog verisini (catalog_version, settings, banner, products) koyup node scripts/store-preview.mjs çalıştırın. Üretilen .preview/worker.mjs ayrı bir Worker modülüdür. Fiyatlar anlık kopyadır. Değiştiğinde yeniden üretin. Görseller depodaki sabit sürümden gelir. Panel ve gerçek kart çözümleme rotaları bu önizlemeye dahil değildir. Alan adını bu önizlemeye bağlamayın.
