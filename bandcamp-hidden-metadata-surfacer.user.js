// ==UserScript==
// @name         Bandcamp hidden metadata surfacer
// @namespace    https://bandcamp.com/
// @author       Ian Macdonald <ian@caliban.org>
// @version      1.1
// @license      MIT
// @homepageURL  https://github.com/ianmacd/bandcamp-hidden-metadata-surfacer
// @downloadURL  https://raw.githubusercontent.com/ianmacd/bandcamp-hidden-metadata-surfacer/main/bandcamp-hidden-metadata-surfacer.user.js
// @updateURL    https://raw.githubusercontent.com/ianmacd/bandcamp-hidden-metadata-surfacer/main/bandcamp-hidden-metadata-surfacer.user.js
// @description  Show UPC, real dates, stock, play caps and exact durations on Bandcamp release pages
// @match        https://*.bandcamp.com/album/*
// @match        https://*.bandcamp.com/track/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';
  const el = document.querySelector('[data-tralbum]');
  if (!el) return;
  const t = JSON.parse(el.dataset.tralbum);
  const c = t.current || {};

  // Currency comes from the JSON-LD offer (the tralbum data has no currency for digital items)
  let currency = null;
  try {
    const ld = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
    currency = ld.albumRelease?.[0]?.offers?.priceCurrency || ld.offers?.priceCurrency || null;
  } catch (e) { /* no JSON-LD; prices fall back to plain numbers */ }

  // undefined = use the browser's configured locale
  const L = undefined;
  const dateFmt  = new Intl.DateTimeFormat(L, { dateStyle: 'long', timeStyle: 'short' });
  const numFmt   = new Intl.NumberFormat(L);
  const moneyFmt = currency ? new Intl.NumberFormat(L, { style: 'currency', currency }) : numFmt;
  const secFmt   = new Intl.NumberFormat(L, { minimumIntegerDigits: 2, minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const two      = new Intl.NumberFormat(L, { minimumIntegerDigits: 2 });

  const fmt  = s => s ? dateFmt.format(new Date(s)) : '—';
  // Release dates are stored as midnight GMT, so format them as a date only, in UTC,
  // to stop them shifting a day in time zones west of Greenwich
  const fmtDay = s => s ? new Intl.DateTimeFormat(L, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(s)) : '—';
  const n    = v => v == null ? null : numFmt.format(v);
  const dur  = s => {
    const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    return (h ? numFmt.format(h) + ':' + two.format(m) : numFmt.format(m)) + ':' + secFmt.format(sec);
  };

  const tracks = t.trackinfo || [];
  const total = tracks.reduce((a, tr) => a + (tr.duration || 0), 0);
  const cap = t.play_cap_data || {};
  const artUrl = t.art_id ? `https://f4.bcbits.com/img/a${t.art_id}_0.jpg` : null;

  const rows = [
    ['UPC', c.upc],
    ['Released', fmtDay(c.release_date || t.album_release_date)],
    ['Published', fmt(c.publish_date)],
    ['Created', fmt(c.new_date)],
    ['Last modified', fmt(c.mod_date)],
    ['Minimum price', c.minimum_price != null ? moneyFmt.format(c.minimum_price) : null],
    ['Seller has discount codes', t.has_discounts ? 'yes' : 'no'],
    ['Streaming cap', cap.streaming_limits_enabled ? `${n(cap.streaming_limit)} plays` : 'none'],
    ['Total running time', total ? dur(total) : '—'],
    ['Item / band ID', `${t.id} / ${c.band_id}`],
  ];

  (t.packages || []).forEach(p => {
    const pm = p.currency ? new Intl.NumberFormat(L, { style: 'currency', currency: p.currency }) : moneyFmt;
    const bits = [
      p.price != null && pm.format(p.price),
      p.sku && `SKU ${p.sku}`,
      p.upc && `UPC ${p.upc}`,
      p.quantity_available != null && `${n(p.quantity_available)} in stock`,
      p.edition_size && `edition of ${n(p.edition_size)}`,
      p.quantity_limits && `max ${n(p.quantity_limits)}/order`,
      p.fulfillment_days && `ships in ~${n(p.fulfillment_days)} d`,
    ].filter(Boolean).join(' · ');
    rows.push([p.title, bits]);
  });

  const box = document.createElement('div');
  box.style.cssText = 'margin:1em 0;padding:.75em;border:1px solid #ccc;font:12px/1.5 monospace;background:rgba(0,0,0,.03)';
  box.innerHTML = '<strong>Hidden metadata</strong><table style="margin-top:.4em">' +
    rows.filter(r => r[1] != null && r[1] !== '').map(([k, v]) =>
      `<tr><td style="padding-right:1em;vertical-align:top;opacity:.7">${k}</td><td>${v}</td></tr>`).join('') +
    '</table>' +
    (artUrl ? `<div style="margin-top:.4em"><a href="${artUrl}" target="_blank">Full-resolution artwork</a></div>` : '');

  const anchor = document.querySelector('.tralbumData.tralbum-credits') || document.querySelector('#trackInfo');
  anchor?.parentNode.insertBefore(box, anchor.nextSibling);

  document.querySelectorAll('#track_table .track_row_view').forEach((row, i) => {
    const tr = tracks[i];
    if (!tr) return;
    const time = row.querySelector('.time');
    if (time && tr.duration) time.title = dur(tr.duration);
    const flags = [
      tr.unreleased_track && 'unreleased',
      tr.is_downloadable === false && 'not downloadable',
      tr.has_free_download && 'free download',
      tr.artist && `artist: ${tr.artist}`,
    ].filter(Boolean);
    if (flags.length) {
      const s = document.createElement('span');
      s.style.cssText = 'margin-left:.5em;font-size:11px;opacity:.6';
      s.textContent = `[${flags.join(', ')}]`;
      row.querySelector('.title')?.appendChild(s);
    }
  });
})();
