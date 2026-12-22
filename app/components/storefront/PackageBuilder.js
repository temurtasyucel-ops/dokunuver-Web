"use client";
import { useState } from "react";
import { presets, quote } from "../../../lib/packages.mjs";
import { money, availableStands } from "../../../lib/site-content.mjs";
import { orderLink } from "./catalog";

export default function PackageBuilder({ products, settings }) {
  const options = presets.filter(p => p.slice(2).every(id => products.some(x => x.id === id)));
  const initial = options[0]?.slice(2) || [products[0]?.id];
  const [counts, setCounts] = useState(() => Object.fromEntries(initial.map(id => [id, 1])));
  const [stand, setStand] = useState("");
  if (!products.length) return null;
  const { lines, total, message } = quote(products, settings, counts, stand);
  const url = new URL(orderLink());
  url.searchParams.set("text", message);
  const stands = settings.stands.filter(s => s.enabled && products.some(p => p.stand_ids.includes(s.id)));
  return <section className="bundle" id="paketler" aria-labelledby="package-title">
    <div>
      <span className="kicker">İŞLETME PAKETLERİ</span>
      <h2 id="package-title">Kartlarınızı<br/><em>birlikte seçin.</em></h2>
      <p>İşletmenize uygun bir öneriyle başlayın. Kartları ve adetleri dilediğiniz gibi değiştirin.</p>
      {options.map(([name, detail, ...ids]) => {
        const selected = lines.length === ids.length && ids.every(id => counts[id] === 1);
        return <button type="button" key={name} className="preset" aria-pressed={selected}
          onClick={() => setCounts(Object.fromEntries(ids.map(id => [id, 1])))}>
          <strong>{name}</strong><span>{detail}</span>
        </button>;
      })}
    </div>
    <div className="basket">
      <h3>Paketiniz</h3>
      {products.map(p => {
        const n = counts[p.id] || 0;
        const change = delta => setCounts(prev => ({...prev, [p.id]: n + delta}));
        const supports = availableStands(p, settings).some(s => s.id === stand);
        return <div className="line" key={p.id}>
          <img src={p.image} loading="lazy" width="54" height="54" alt=""/>
          <div>{p.title}<small>{money(p.price)} / adet{stand && !supports && " · Standsız"}</small></div>
          <div className="stepper">
            <button type="button" aria-label={p.title + " azalt"} disabled={!n} onClick={() => change(-1)}>−</button>
            <span>{n}</span>
            <button type="button" aria-label={p.title + " artır"} disabled={n >= 99} onClick={() => change(1)}>+</button>
          </div>
        </div>;
      })}
      {!!stands.length && <label>Stand tercihi
        <select value={stand} onChange={e => setStand(e.target.value)}>
          <option value="">Standsız</option>
          {stands.map(s => <option key={s.id} value={s.id}>{s.title} (+{money(s.price)} / uyumlu kart)</option>)}
        </select>
      </label>}
      <div className="sum" aria-live="polite"><span>{lines.reduce((n,l) => n+l.count,0)} kart · Kargo hariç</span><strong>{money(total)}</strong></div>
      {lines.length ? <a className="offer" href={url.href} target="_blank" rel="noreferrer">WhatsApp’tan teklif iste ↗</a> : <p>Teklif için en az bir kart seçin.</p>}
      <small>{settings.shipping_text} Mesajı göndermeden önce düzenleyebilirsiniz.</small>
    </div>
  </section>;
}
