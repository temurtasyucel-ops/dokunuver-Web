import { progress, field, legacy } from "./model.mjs";
import { cardInfo, logo } from "./views.mjs";
import { kinds, steps } from "./model.mjs";
import { live, profile, requestData, stages, today } from "./model.mjs";
import { page, home, publicProfile, admin, paths, service } from "./views.mjs";
import css from "./style.css";
import panelTheme from "./panel-theme.css";
import client from "./client.bundle";
const headers = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "content-security-policy":
    "default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; connect-src 'self' https://lyqyrmncrnlniqzdjxcx.supabase.co",
};
const json = (data, status = 200) => Response.json(data, { status, headers });
const error = (message, status = 400) => json({ error: message }, status);
const response = (s, type, status = 200) =>
  new Response(s, {
    status,
    headers: { ...headers, "content-type": type + "; charset=utf-8" },
  });
const html = (s, status) => response(s, "text/html", status);
const sb = "https://lyqyrmncrnlniqzdjxcx.supabase.co";
async function identity(req, env) {
  const token = req.headers.get("Authorization");
  if (!/^Bearer [\w.-]{20,4096}$/.test(token || "")) return false;
  const authHeaders = { authorization: token, apikey: env.PUBLIC_KEY };
  const r = await fetch(sb + "/rest/v1/rpc/dokunuver_is_manager", {
    method: "POST",
    headers: { ...authHeaders, "content-type": "application/json" },
    body: "{}",
  });
  if (!r.ok) return null;
  if ((await r.json()) === true) return { admin: true };
  const account = await fetch(sb + "/auth/v1/user", { headers: authHeaders });
  if (!account.ok) return null;
  const user = await account.json();
  if (!user.id || user.is_anonymous || !user.email_confirmed_at) return null;
  return { admin: false, id: user.id };
}
async function limit(req, db) {
  const t = Math.floor(Date.now() / 900000);
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(
      t + ":" + (req.headers.get("CF-Connecting-IP") || "local"),
    ),
  );
  const key = Array.from(new Uint8Array(hash)).join("-");
  const { amount } = await db
    .prepare(
      "INSERT INTO limits(key,amount,expires) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET amount=amount+1 RETURNING amount",
    )
    .bind(key, t + 1)
    .first();
  if (amount === 1)
    await db.prepare("DELETE FROM limits WHERE expires<=?").bind(t).run();
  return amount <= 8;
}
async function body(req) {
  if (!req.body || Number(req.headers.get("content-length")) > 4500)
    throw new RangeError();
  const bytes = new Uint8Array(4500);
  let offset = 0;
  for await (const chunk of req.body) {
    if (offset + chunk.byteLength > bytes.length) throw new RangeError();
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const data = JSON.parse(new TextDecoder().decode(bytes.subarray(0, offset)));
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new RangeError();
  return data;
}
async function handle(req, env) {
  const url = new URL(req.url),
    path = url.pathname,
    db = env.DB;
  const get = req.method === "GET" || req.method === "HEAD";
  if (get && path === "/nfc") return html(cardInfo());
  if (get && /^\/urunler(?:\/|$)/i.test(path))
    return Response.redirect(url.origin + "/nfc", 301);
  if (
    get &&
    req.headers.get("sec-fetch-dest") !== "iframe" &&
    !req.headers.has("rsc")
  ) {
    if (
      [
        "/panel",
        "/panel/",
        "/panel/login",
        "/panel/ozet",
        "/yonetim/",
      ].includes(path)
    )
      return Response.redirect(url.origin + "/yonetim", 302);
    const section = Object.keys(legacy).find((k) => legacy[k][1] === path);
    if (section)
      return Response.redirect(url.origin + "/yonetim#" + section, 302);
  }
  if (get && ["/dokunuver.svg", "/favicon.ico"].includes(path))
    return response(logo, "image/svg+xml");
  if (get && path === "/panel-brand.svg") {
    const brand = logo
      .replace(
        'viewBox="0 0 64 64" width="64" height="64"',
        'viewBox="0 0 214 44" width="214" height="44"',
      )
      .replace("</title>", '</title><g transform="scale(.6875)">')
      .replace(
        "</svg>",
        '</g><text x="50" y="32" font-family="Segoe UI,Arial,sans-serif" font-size="29" font-weight="800" letter-spacing="-1.7" fill="#10234a">dokunu<tspan fill="#1453ce">ver</tspan></text></svg>',
      );
    return response(brand, "image/svg+xml");
  }
  const key = Object.keys(paths).find((k) => paths[k] === path);
  if (get && key) return html(service(key));
  if (get && path === "/robots.txt")
    return response(
      "User-agent: *\nAllow: /\nDisallow: /panel\nDisallow: /api/\nDisallow: /yonetim\nDisallow: /i/\nDisallow: /x/\nSitemap: https://dokunuver.com.tr/sitemap.xml\n",
      "text/plain",
    );
  if (get && path === "/sitemap.xml") {
    const entries = ["/", "/nfc", "/kvkk", "/gizlilik", ...Object.values(paths)]
      .map((x) => "<url><loc>https://dokunuver.com.tr" + x + "</loc></url>")
      .join("");
    return response(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        entries +
        "</urlset>",
      "application/xml",
    );
  }
  if (
    ![
      "/",
      "/isletme.js",
      "/isletme.css",
      "/yonetim",
      "/yonetim/veri",
      "/basvuru",
    ].includes(path) &&
    !path.startsWith("/isletme/")
  ) {
    if (path === "/iletisim")
      return Response.redirect(url.origin + "/#basla", 302);
    if (path === "/nfc/") return Response.redirect(url.origin + "/nfc", 301);
    const upstream = await env.NFC.fetch(req);
    if (
      req.method !== "GET" ||
      !/^\/panel(?:\/|$)/.test(path) ||
      !upstream.headers.get("content-type")?.startsWith("text/html")
    )
      return upstream;

    // Keep Next.js markup and hydration intact. Only theme panel documents.
    return new HTMLRewriter()
      .on("head", {
        element(head) {
          head.append(
            '<link rel="icon" href="/dokunuver.svg" type="image/svg+xml"><style id="dokunuver-panel">' +
              panelTheme +
              "</style>",
            { html: true },
          );
        },
      })
      .on("body", {
        element(body) {
          if (req.headers.get("sec-fetch-dest") === "iframe")
            body.setAttribute("data-embedded-panel", "");
        },
      })
      .transform(upstream);
  }
  const find = (slug) =>
    db.prepare("SELECT * FROM profiles WHERE slug=?").bind(slug).first();

  if (
    !get &&
    (req.method !== "POST" ||
      req.headers.get("origin") !== url.origin ||
      !req.headers.get("content-type")?.startsWith("application/json"))
  )
    return error("Geçersiz istek", 403);
  if (get && path === "/") return html(home());
  if (get && path === "/isletme.css") return response(css, "text/css");
  if (get && path === "/isletme.js") return response(client, "text/javascript");
  if (get && path === "/yonetim") return html(admin(env.PUBLIC_KEY));
  if (get && path === "/isletme/demo")
    return html(
      publicProfile(
        {
          name: "Lale Atölye",
          industry: "Seramik stüdyosu",
          city: "İzmir",
          description:
            "Başlangıç seviyesinden ileri tekniklere kadar küçük gruplarla seramik çalışıyoruz. Cumartesi atölyemiz için size uygun saati seçin.",
          service: "Seramik atölyesi",
          plan: "records",
          slug: "demo",
        },
        true,
      ),
    );
  if (get && /^\/isletme\/[a-z0-9-]{3,50}$/.test(path)) {
    const p = await find(path.slice(9));
    return live(p)
      ? html(publicProfile(p))
      : html(
          page(
            "Profil bulunamadı",
            "<h1>Bu profil şu anda yayında değil.</h1>",
          ),
          404,
        );
  }
  if (!get && path === "/basvuru") {
    if (!(await limit(req, db)))
      return error("Çok sayıda istek aldık. Biraz sonra tekrar deneyin.", 429);
    const p = await body(req);
    const owner = p.profile ? await find(fieldSlug(p.profile)) : null;
    if (p.profile && (!live(owner) || owner.plan === "web"))
      return error("Başvuru alınamıyor.", 404);
    const values = requestData(p, owner),
      id = crypto.randomUUID();
    const saved = await db
      .prepare(
        "INSERT INTO requests(id,profile,business,phone,plan,note,form_type,preferred,followup) SELECT ?,?,?,?,?,?,?,?,min(datetime('now','+1 day'),coalesce(datetime(?,'-3 hours'),datetime('now','+1 day'))) WHERE NOT EXISTS (SELECT 1 FROM requests WHERE profile IS ? AND phone=? AND plan=? AND note=? AND preferred IS ? AND created>=datetime('now','-2 minutes'))",
      )
      .bind(
        id,
        ...values,
        values[5] === "appointment" ? values[6] : null,
        values[0],
        values[2],
        values[3],
        values[4],
        values[6],
      )
      .run();
    if (!saved.meta.changes)
      return error("Aynı talep kısa süre önce kaydedildi.", 409);
    return json({ id: id.slice(0, 8) }, 201);
  }
  if (path === "/yonetim/veri") {
    const who = await identity(req, env);
    if (!who) return error("Geçerli bir işletme oturumu gerekli.", 401);
    const own =
      "SELECT slug FROM profiles WHERE owner_id=? AND state IN ('active','trial') AND until_date>=?";
    const scope = [who.id, today()];
    if (
      !who.admin &&
      !(await db
        .prepare(own)
        .bind(...scope)
        .first())
    )
      return error("Bu hesaba bağlı aktif profil bulunamadı.", 403);
    if (get) {
      const rows = await db.batch(
        [
          ["profiles", "slug", "until_date"],
          ["requests", "profile", "created DESC LIMIT 500"],
          ["changes", "slug", "id DESC LIMIT 100"],
          ["card_jobs", "profile", "created DESC"],
          ...(who.admin ? [["work_items", "profile", "updated DESC"]] : []),
        ].map(([table, key, order]) => {
          const stmt = db.prepare(
            "SELECT * FROM " +
              table +
              (who.admin ? "" : " WHERE " + key + " IN (" + own + ")") +
              " ORDER BY " +
              order,
          );
          return who.admin ? stmt : stmt.bind(...scope);
        }),
      );
      return json({
        admin: who.admin,
        profiles: rows[0].results,
        requests: rows[1].results,
        changes: rows[2].results,
        cards: rows[3].results,
        work: rows[4]?.results || [],
        day: today(),
      });
    }
    const p = await body(req);
    if (p.action === "work") {
      if (!who.admin) return error("Yönetici gerekli.", 403);
      if (
        !Object.hasOwn(progress, p.kind) ||
        !Object.hasOwn(progress[p.kind], p.state)
      )
        return error("Durum geçersiz.");
      const slug = fieldSlug(p.profile);
      if (!(await find(slug))) return error("Müşteri bulunamadı.", 404);
      const due = field(p.due, 10, 0);
      if (
        due &&
        (!/^20\d\d-\d\d-\d\d$/.test(due) ||
          new Date(due).toISOString().slice(0, 10) !== due)
      )
        return error("Tarih geçersiz.");
      const values = [
        field(p.title, 100),
        p.state,
        due,
        field(p.notes, 600, 0),
      ];
      const r = p.id
        ? await db
            .prepare(
              "UPDATE work_items SET title=?,state=?,due=?,notes=?,revision=revision+1,updated=CURRENT_TIMESTAMP WHERE id=? AND profile=? AND kind=? AND revision=?",
            )
            .bind(...values, fieldSlug(p.id), slug, p.kind, p.revision)
            .run()
        : await db
            .prepare(
              "INSERT INTO work_items(title,state,due,notes,id,profile,kind) VALUES(?,?,?,?,?,?,?)",
            )
            .bind(...values, crypto.randomUUID(), slug, p.kind)
            .run();
      return r.meta.changes
        ? json({ ok: true })
        : error("Kayıt değişti. Listeyi yenileyin.", 409);
    }
    if (p.action === "card") {
      const slug = fieldSlug(p.profile);
      if (
        !Object.hasOwn(kinds, p.kind) ||
        typeof p.brief !== "string" ||
        p.brief.length > 400
      )
        return error("Talep bilgilerini kontrol edin.");
      if (
        !who.admin &&
        (p.kind === "gift" ||
          !(await db
            .prepare(own + " AND slug=?")
            .bind(...scope, slug)
            .first()))
      )
        return error("Yetkiniz yok.", 403);
      if (!(await find(slug))) return error("Profil bulunamadı.", 404);
      const saved = await db
        .prepare(
          "INSERT OR IGNORE INTO card_jobs(id,profile,kind,brief) VALUES(?,?,?,?)",
        )
        .bind(crypto.randomUUID(), slug, p.kind, p.brief.trim())
        .run();
      return saved.meta.changes
        ? json({ ok: true })
        : error("Bu işletmeye daha önce hediye kart tanımlandı.", 409);
    }
    if (p.action === "cardStatus" && Object.hasOwn(steps, p.status)) {
      if (!who.admin) return error("Yetkiniz yok.", 403);
      const r = await db
        .prepare(
          "UPDATE card_jobs SET status=?,updated=CURRENT_TIMESTAMP WHERE id=? AND status NOT IN ('delivered','cancelled')",
        )
        .bind(p.status, fieldSlug(p.id))
        .run();
      return r.meta.changes
        ? json({ ok: true })
        : error("Kayıt kapalı veya bulunamadı.", 409);
    }
    if (p.action === "stage" && Object.hasOwn(stages, p.stage)) {
      const r = await db
        .prepare(
          "UPDATE requests SET stage=?,updated=CURRENT_TIMESTAMP WHERE id=?" +
            (who.admin ? "" : " AND profile IN (" + own + ")"),
        )
        .bind(p.stage, fieldSlug(p.id), ...(who.admin ? [] : scope))
        .run();
      return r.meta.changes
        ? json({ ok: true })
        : error("Kayıt bulunamadı.", 404);
    }
    if (p.action === "profile") {
      if (!who.admin)
        return error(
          "Profil ve abonelik ayarlarını yalnızca yönetici değiştirebilir.",
          403,
        );
      if (
        p.owner_id &&
        !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(p.owner_id)
      )
        return error("Geçerli bir kullanıcı kimliği girin.");
      const record = {
          ...profile(p),
          owner_id: p.owner_id?.toLowerCase() || null,
        },
        cols = Object.keys(record);
      const sql =
        "INSERT INTO profiles(" +
        cols.join(",") +
        ") VALUES(" +
        cols.map(() => "?").join(",") +
        ") ON CONFLICT(slug) DO NOTHING";
      const r =
        p.edit === true
          ? await db
              .prepare(
                "UPDATE profiles SET " +
                  cols
                    .slice(1)
                    .map((k) => k + "=?")
                    .join(",") +
                  ",updated=CURRENT_TIMESTAMP WHERE slug=?",
              )
              .bind(...Object.values(record).slice(1), record.slug)
              .run()
          : await db
              .prepare(sql)
              .bind(...Object.values(record))
              .run();
      return r.meta.changes
        ? json({ ok: true })
        : error("Profil adresi kullanımda veya kayıt bulunamadı.", 409);
    }
    return error("İşlem bulunamadı.");
  }
  return error("Bulunamadı.", 404);
}
function fieldSlug(s) {
  if (typeof s !== "string" || !/^[-a-z0-9]{3,50}$/.test(s))
    throw new RangeError();
  return s;
}
export default {
  async fetch(req, env) {
    try {
      const url = new URL(req.url);
      if (url.hostname === "dokunuver.com.tr" && url.protocol !== "https:") {
        url.protocol = "https:";
        return Response.redirect(url.href, 308);
      }
      const result = await handle(req, env);
      if (
        url.hostname.endsWith(".workers.dev") ||
        url.pathname === "/isletme/demo"
      ) {
        const copy = new Response(result.body, result);
        copy.headers.set("X-Robots-Tag", "noindex");
        return copy;
      }
      return result;
    } catch (e) {
      return e instanceof RangeError || e instanceof SyntaxError
        ? error("Alanları ve telefon numaranızı kontrol edin.")
        : error("İşlem tamamlanamadı. Lütfen tekrar deneyin.", 503);
    }
  },
};
