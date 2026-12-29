// Copyright (C) 2026 Claudio Bizzarri
// SPDX-License-Identifier: GPL-3.0-or-later
/**
 * Contatore delle visite, solo sulle pagine pubbliche: chi usa web.py non contatta nessuno.
 * Percorso e titolo sono fissi: il titolo vero puo' contenere il nome della canzone e non deve uscire dal computer.
 */
export function conta(path, title) {
  let da = document.referrer.startsWith(location.origin) ? "" : document.referrer;
  try { da = decodeURIComponent(location.hash.match(/^#da=(https?%3A.*)/)?.[1] ?? "") || da; } catch { /* link rovinato: la provenienza non conta */ }
  if (location.hash.startsWith("#da=")) history.replaceState(null, "", location.pathname + location.search);
  if (location.hostname !== "redfox7691.github.io") return;
  window.goatcounter = { path, title, referrer: da };
  const s = document.createElement("script");
  s.src = "https://gc.zgo.at/count.v5.js"; s.crossOrigin = "anonymous"; s.dataset.goatcounter = "https://redfox7691.goatcounter.com/count";
  s.integrity = "sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ";
  document.head.append(s);
  document.querySelector("#visite").hidden = false;
}
