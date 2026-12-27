import { kinds, steps } from "./model.mjs";
import { render } from "preact";
import { useState, useEffect } from "preact/hooks";
import { plans, forms, states, stages, live, renew, today } from "./model.mjs";
const $ = (s) => document.querySelector(s);
const data = (f) => Object.fromEntries(new FormData(f));
async function send(url, p, token) {
  const r = await fetch(url, {
    method: p ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: p ? JSON.stringify(p) : undefined,
  });
  const json = await r.json();
  if (!r.ok) throw new Error(json.error || "İşlem tamamlanamadı.");
  return json;
}
document.querySelectorAll("[data-plan]").forEach(
  (a) =>
    (a.onclick = () => {
      $("#lead select").value = a.dataset.plan;
    }),
);
document.querySelectorAll("#times button").forEach(
  (b) =>
    (b.onclick = () => {
      document
        .querySelectorAll("#times button")
        .forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      $("#slot").textContent =
        "Cumartesi · " + b.textContent + " · Takip listesinde";
    }),
);
const lead = $("#lead");
if (lead)
  lead.onsubmit = async (e) => {
    e.preventDefault();
    const btn = lead.querySelector("button"),
      info = lead.querySelector("[role=status]");
    if (btn.disabled) return;
    btn.disabled = true;
    try {
      const profile = lead.dataset.profile;
      const preferred = lead.querySelector('[type="datetime-local"]');
      if (preferred && Date.parse(preferred.value + "+03:00") <= Date.now()) {
        info.textContent = "Gelecekte bir tarih ve saat seçin.";
        return;
      }
      if (profile === "demo") {
        info.textContent =
          "Örnek talebiniz takip listesine düştü. Bu denemede hiçbir bilgi kaydedilmedi.";
        return;
      }
      const result = await send("/basvuru", { ...data(lead), profile });
      lead.reset();
      info.textContent = "Talebiniz alındı. Takip kodunuz " + result.id + ".";
    } catch (err) {
      info.textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  };
function Options({ list }) {
  return Object.entries(list).map(([k, v]) => (
    <option value={k} key={k}>
      {v}
    </option>
  ));
}
const date = (d) => d?.slice(0, 10).split("-").reverse().join(".");
const empty = () => ({
  state: "draft",
  plan: "web",
  until_date: renew(today(), 1),
});
function Cards({ p, db, busy, save }) {
  const cards = db.cards.filter((c) => c.profile === p.slug);
  const gift = cards.some((c) => c.kind === "gift" && c.status !== "cancelled");
  return (
    <details>
      <summary>NFC kartları · {cards.length}</summary>
      {cards.map((c) => (
        <div class="job" key={c.id}>
          <strong>
            {kinds[c.kind]} · {date(c.created)}
          </strong>
          <p>{c.brief}</p>
          {db.admin && !["delivered", "cancelled"].includes(c.status) ? (
            <select
              aria-label={kinds[c.kind] + " durumu"}
              disabled={busy}
              value={c.status}
              onChange={(e) =>
                save({ action: "cardStatus", id: c.id, status: e.target.value })
              }
            >
              <Options list={steps} />
            </select>
          ) : (
            <span>{steps[c.status]}</span>
          )}
        </div>
      ))}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          if (await save({ ...data(f), action: "card", profile: p.slug }))
            f.reset();
        }}
      >
        <label>
          Kart talebi
          <select name="kind" required>
            <option value="">Seçin</option>
            {db.admin && !gift && (
              <option value="gift">Hediye kart tanımla</option>
            )}
            <option value="extra">Ek kart</option>
            <option value="custom">Özel tasarım</option>
          </select>
        </label>
        <label>
          Tasarım, adet ve hedef sayfa
          <textarea
            name="brief"
            maxLength="400"
            placeholder="Örn. İkinci kasa için logolu kart, randevu sayfasını açsın."
          />
        </label>
        <small>Talep oluşturmak ödeme veya üretim onayı vermez.</small>
        <button disabled={busy} class="btn">
          Talep oluştur
        </button>
      </form>
    </details>
  );
}
function Desk() {
  const [token, setToken] = useState(sessionStorage.getItem("dv_mgr") || "");
  const [db, setDb] = useState(null),
    [msg, setMsg] = useState(""),
    [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("");
  const [draft, setDraft] = useState(empty),
    [editing, setEditing] = useState(false),
    [q, setQ] = useState("");
  const update = (p) => setDraft((v) => ({ ...v, ...p }));
  function logout() {
    sessionStorage.removeItem("dv_mgr");
    setToken("");
    setDb(null);
    setDraft(empty());
    setEditing(false);
    setMsg("");
  }
  async function refresh(t) {
    try {
      const d = await send("/yonetim/veri", null, t);
      setDb(d);
    } catch (err) {
      logout();
      setMsg(err.message);
    }
  }
  useEffect(() => {
    if (token) refresh(token);
  }, [token]);
  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch(
        "https://lyqyrmncrnlniqzdjxcx.supabase.co/auth/v1/token?grant_type=password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: $('meta[name="public-key"]').content,
          },
          body: JSON.stringify(data(e.currentTarget)),
        },
      );
      if (!r.ok)
        throw new Error("Giriş yapılamadı. E-posta ve şifrenizi kontrol edin.");
      const j = await r.json();
      sessionStorage.setItem("dv_mgr", j.access_token);
      setToken(j.access_token);
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }
  async function save(payload) {
    setBusy(true);
    setMsg("");
    try {
      await send("/yonetim/veri", payload, token);
      if (payload.action === "profile") {
        setDraft(empty());
        setEditing(false);
      }
      setMsg("Kaydedildi.");
      await refresh(token);
      return true;
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }
  if (!token)
    return (
      <form onSubmit={login}>
        <p>Dokunuver işletme veya yönetici hesabınızla giriş yapın.</p>
        <label>
          E-posta
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <label>
          Şifre
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        <button class="btn" disabled={busy}>
          Giriş yap
        </button>
        <p role="alert">{msg}</p>
      </form>
    );
  if (!db) return <p>Yetki kontrol ediliyor…</p>;
  function select(p, edit) {
    setDraft(p);
    setEditing(edit);
    setMsg("");
    document.getElementById("editor").scrollIntoView();
  }
  const filtered = db.requests.filter(
    (x) =>
      (!filter || x.stage === filter) &&
      [x.business, x.phone, x.profile, x.id, x.note, x.preferred]
        .join(" ")
        .toLocaleLowerCase("tr")
        .includes(q.toLocaleLowerCase("tr")),
  );
  const inputs = [
    ["slug", "Profil adresi", 50],
    ["name", "İşletme adı", 80],
    ["industry", "Sektör", 60],
    ["city", "Şehir", 60],
    ["phone", "Yayınlanacak telefon", 22],
    ["service", "Hizmet", 90],
    ["description", "Tanıtım", 400],
  ];
  return (
    <div>
      <div class="actions">
        <button class="btn" onClick={() => refresh(token)}>
          Listeyi yenile
        </button>
        <button onClick={logout}>Oturumu kapat</button>
      </div>
      <p>
        {db.requests.filter((x) => x.stage === "new").length} yeni talep ·{" "}
        {db.profiles.filter((p) => live(p, db.day)).length} yayında ·{" "}
        {
          db.profiles.filter(
            (p) =>
              live(p, db.day) &&
              p.until_date <= today(Date.now() + 7 * 86400000),
          ).length
        }{" "}
        abonelik bir hafta içinde sona eriyor
      </p>
      <div class="actions">
        <a href="#profiles">
          İşletmeler ve kartlar ·{" "}
          {
            db.cards.filter(
              (c) => !["delivered", "cancelled"].includes(c.status),
            ).length
          }{" "}
          açık kart talebi
        </a>
        {db.admin && <a href="/panel">Kart kodları ve stok ↗</a>}
      </div>
      <h3>Başvurular</h3>
      <small>Son 500 talep içinde {filtered.length} sonuç</small>
      <select
        value={filter}
        aria-label="Durum filtresi"
        onChange={(e) => setFilter(e.target.value)}
      >
        <option value="">Tüm durumlar</option>
        <Options list={stages} />
      </select>{" "}
      <input
        placeholder="İsim, telefon veya profil ara"
        aria-label="Talepleri ara"
        value={q}
        onInput={(e) => setQ(e.target.value)}
      />
      {db.requests.length === 0 && <p>Henüz talep yok.</p>}
      {filtered.map((x) => (
        <article key={x.id}>
          <strong>
            {x.business} · {x.profile || plans[x.plan]}
          </strong>
          <small>
            {forms[x.form_type]}{" "}
            {x.preferred &&
              (x.form_type === "appointment"
                ? date(x.preferred) + " · " + x.preferred.slice(11, 16)
                : x.preferred)}
          </small>
          <p>{x.note}</p>
          <a href={"tel:+" + x.phone}>+{x.phone}</a>
          <small>
            {x.id.slice(0, 8)} · {date(x.created)} · Takip{" "}
            {new Date(x.followup.replace(" ", "T") + "Z").toLocaleString(
              "tr-TR",
              {
                timeZone: "Europe/Istanbul",
                dateStyle: "short",
                timeStyle: "short",
              },
            )}{" "}
            {x.stage === "new" &&
            Date.parse(x.followup.replace(" ", "T") + "Z") < Date.now()
              ? " · Gecikti"
              : ""}
          </small>
          <select
            aria-label="Talep durumu"
            disabled={busy}
            value={x.stage}
            onChange={(e) =>
              save({ action: "stage", stage: e.target.value, id: x.id })
            }
          >
            <Options list={stages} />
          </select>
          {db.admin && !x.profile && (
            <button
              onClick={() =>
                select(
                  {
                    ...empty(),
                    name: x.business,
                    phone: x.phone,
                    plan: x.plan,
                  },
                  false,
                )
              }
            >
              Profil taslağı oluştur
            </button>
          )}
        </article>
      ))}
      <h3 id="profiles">İşletmeler ve abonelikler</h3>
      {db.profiles.length === 0 && <p>Henüz kayıtlı işletme yok.</p>}
      {db.profiles.map((p) => (
        <article key={p.slug}>
          <strong>
            {p.name} · {plans[p.plan]}
          </strong>
          <p>
            {states[p.state]} · {date(p.until_date)} ·{" "}
            {live(p, db.day) ? (
              <a href={"/isletme/" + p.slug}>Profili aç ↗</a>
            ) : (
              "Yayında değil"
            )}
          </p>
          <Cards p={p} db={db} save={save} busy={busy} />
          {db.admin && (
            <button onClick={() => select(p, true)}>Düzenle / yenile</button>
          )}
        </article>
      ))}
      {db.admin && (
        <form
          id="editor"
          onSubmit={(e) => {
            e.preventDefault();
            save({ ...draft, action: "profile", edit: editing });
          }}
        >
          <h3>{editing ? "Aboneliği düzenle" : "Yeni profil"}</h3>
          {inputs.map(([key, label, max]) => (
            <label key={key}>
              {label}
              <input
                required
                maxLength={max}
                readOnly={editing && key === "slug"}
                pattern={key === "slug" ? "[a-z0-9]+(-[a-z0-9]+)*" : undefined}
                minLength={key === "slug" ? 3 : 1}
                value={draft[key] || ""}
                onInput={(e) => update({ [key]: e.target.value })}
              />
            </label>
          ))}
          <small>
            /isletme/{draft.slug || "isletme-adi"} · Küçük Latin harfleri, rakam
            ve tire kullanın.
          </small>
          <label>
            İşletme yetkilisinin Supabase kullanıcı kimliği (isteğe bağlı)
            <input
              maxLength={36}
              value={draft.owner_id || ""}
              onInput={(e) => update({ owner_id: e.target.value.trim() })}
            />
          </label>
          <small>
            Yalnızca doğruladığınız hesap kimliğini girin. Bu kullanıcı aktif
            profilin başvurularını görebilir ve durumlarını güncelleyebilir. Boş
            bırakırsanız erişim yöneticide kalır.
          </small>
          <label>
            Plan
            <select
              value={draft.plan}
              onChange={(e) => update({ plan: e.target.value })}
            >
              <Options list={plans} />
            </select>
          </label>
          {draft.plan !== "web" && (
            <label>
              Kayıt formu
              <select
                value={draft.form_type || "appointment"}
                onChange={(e) => update({ form_type: e.target.value })}
              >
                <Options list={forms} />
              </select>
            </label>
          )}
          <label>
            Durum
            <select
              value={draft.state}
              onChange={(e) => update({ state: e.target.value })}
            >
              <Options list={states} />
            </select>
          </label>
          <label>
            Son geçerlilik günü
            <input
              type="date"
              required
              value={draft.until_date}
              onInput={(e) => update({ until_date: e.target.value })}
            />
          </label>
          <div class="actions">
            {[1, 12].map((n) => (
              <button
                type="button"
                onClick={() =>
                  update({
                    until_date: renew(
                      draft.until_date > db.day ? draft.until_date : db.day,
                      n,
                    ),
                  })
                }
              >
                +{n} ay
              </button>
            ))}
          </div>
          <small>
            Deneme ve aktif profiller bitiş gününün sonuna kadar herkese
            açıktır. Yenileme ücret çekmez.
          </small>
          <button class="btn" disabled={busy}>
            Kaydet
          </button>
          <button type="button" onClick={() => select(empty(), false)}>
            Formu temizle
          </button>
        </form>
      )}
      <div role="status" class="notice">
        {msg}
      </div>
      <details>
        <summary>Son 100 abonelik değişikliği</summary>
        {db.changes.map((x) => (
          <p key={x.id}>
            {date(x.changed)} · {x.slug} · {plans[x.plan]} · {states[x.state]} ·{" "}
            {date(x.until_date)}
          </p>
        ))}
      </details>
    </div>
  );
}
if ($("#desk")) render(<Desk />, $("#desk"));
