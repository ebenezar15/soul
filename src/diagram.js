/* Shared visual engine: used by the app (src/app.js) and the print workbooks (print/). */
window.GSHViz = (function () {
  "use strict";
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* ================= DIAGRAM ENGINE ================= */
  // Renders a {type,title,nodes,edges,note} spec into an interactive SVG + legend.
  function wrapText(label, max) {
    const words = String(label).split(/\s+/); const lines = []; let cur = "";
    for (const w of words) {
      if ((cur + " " + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim();
    }
    if (cur) lines.push(cur);
    return lines.slice(0, 4);
  }
  function textBlock(x, y, label, max, size, extra) {
    const lines = wrapText(label, max); const lh = size * 1.22; const y0 = y - ((lines.length - 1) * lh) / 2;
    return `<text x="${x}" y="${y0}" text-anchor="middle" dominant-baseline="central" font-size="${size}" ${extra || ""}>${lines.map((l, i) => `<tspan x="${x}" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join("")}</text>`;
  }
  function clipToBox(cx, cy, tx, ty, hw, hh) {
    const dx = tx - cx, dy = ty - cy; if (!dx && !dy) return [cx, cy];
    const t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
    return [cx + dx * t, cy + dy * t];
  }
  let uid = 0;
  function renderDiagram(d, narrow) {
    if (!d || !d.nodes || !d.nodes.length) return "";
    const id = "dg" + (++uid);
    const nodes = d.nodes.map((n, i) => Object.assign({ i }, n));
    const idx = new Map(nodes.map((n) => [n.id, n]));
    let edges = (d.edges || []).filter((e) => idx.has(e.from) && idx.has(e.to));
    let type = ["flow", "cycle", "contrast", "hierarchy", "layers"].includes(d.type) ? d.type : "flow";
    if (type === "cycle" && narrow && nodes.length > 5) {
      // A large ring can't fit a phone screen; unroll it into a flow that loops back.
      type = "flow";
      if (!edges.length) { edges = nodes.slice(1).map((n, i) => ({ from: nodes[i].id, to: n.id })); edges.push({ from: nodes[nodes.length - 1].id, to: nodes[0].id, label: "again" }); }
    }
    if (!edges.length && (type === "flow" || type === "cycle")) {
      edges = nodes.slice(1).map((n, i) => ({ from: nodes[i].id, to: n.id }));
      if (type === "cycle") edges.push({ from: nodes[nodes.length - 1].id, to: nodes[0].id });
    }
    const W = narrow ? 360 : 780; const fs = narrow ? 12.5 : 14;
    let H = 0; let body = ""; let edgeSvg = "";
    const kind = (n, i) => "k" + ((n.side === "right" ? 2 : n.side === "left" ? 1 : (i % 3) + 1));
    const arrow = `url(#${id}-arr)`;
    const label = (x, y, t) => {
      if (!t) return ""; const w = Math.min(t.length * 6.4 + 12, 150);
      return `<rect class="d-edge-label-bg" x="${x - w / 2}" y="${y - 9}" width="${w}" height="18" rx="9"/><text class="d-edge-label" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central">${esc(t.length > 24 ? t.slice(0, 23) + "…" : t)}</text>`;
    };
    const box = (n, x, y, w, h, numbered) => {
      n.x = x; n.y = y; n.w = w; n.h = h;
      const chars = Math.max(8, Math.floor((w - 16) / (fs * 0.55)));
      return `<g class="d-node ${kind(n, n.i)}" data-i="${n.i}" tabindex="0" role="button" aria-label="${esc(n.label)}">
        <rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="12"/>
        ${numbered ? `<text class="num" x="${x - w / 2 + 14}" y="${y - h / 2 + 14}" font-size="11" text-anchor="middle" dominant-baseline="central">${n.i + 1}</text>` : ""}
        ${textBlock(x, y, n.label, chars, fs)}</g>`;
    };
    const straight = (a, b, lab, bend) => {
      const [x1, y1] = clipToBox(a.x, a.y, b.x, b.y, a.w / 2 + 2, a.h / 2 + 2);
      const [x2, y2] = clipToBox(b.x, b.y, a.x, a.y, b.w / 2 + 6, b.h / 2 + 6);
      if (bend) {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; const dx = x2 - x1, dy = y2 - y1; const L = Math.hypot(dx, dy) || 1;
        const cx = mx - (dy / L) * bend, cy = my + (dx / L) * bend;
        return `<path class="d-edge" d="M${x1},${y1} Q${cx},${cy} ${x2},${y2}" marker-end="${arrow}"/>` + label((x1 + 2 * cx + x2) / 4, (y1 + 2 * cy + y2) / 4, lab);
      }
      return `<path class="d-edge" d="M${x1},${y1} L${x2},${y2}" marker-end="${arrow}"/>` + label((x1 + x2) / 2, (y1 + y2) / 2, lab);
    };

    if (type === "flow") {
      const n = nodes.length; const cols = narrow ? (n > 4 ? 2 : 1) : n <= 3 ? n : n === 4 ? 2 : 3;
      const gapX = narrow ? 40 : 70, gapY = narrow ? 46 : 58, pad = 14;
      const bw = (W - pad * 2 - gapX * (cols - 1)) / cols; const bh = narrow ? 64 : 70;
      nodes.forEach((nd, i) => {
        const r = Math.floor(i / cols); let c = i % cols; if (r % 2 === 1) c = cols - 1 - c;
        body += box(nd, pad + bw / 2 + c * (bw + gapX), 30 + bh / 2 + r * (bh + gapY), bw, bh, true);
      });
      H = 30 + Math.ceil(n / cols) * (bh + gapY) - gapY + 30;
      edges.forEach((e) => {
        const a = idx.get(e.from), b = idx.get(e.to);
        const adjacent = Math.abs(a.i - b.i) === 1 && (Math.abs(a.x - b.x) < 1 || Math.abs(a.y - b.y) < 1);
        edgeSvg += straight(a, b, e.label, adjacent ? 0 : (b.i > a.i ? 40 : -40));
      });
    } else if (type === "cycle") {
      const n = nodes.length; const R = narrow ? 118 : n >= 7 ? 205 : 178; const bw = narrow ? 112 : 160, bh = narrow ? 56 : 62;
      const cx = W / 2, cy = R + bh / 2 + 24;
      nodes.forEach((nd, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; body += box(nd, cx + R * Math.cos(a) * (narrow ? 0.98 : 1.25), cy + R * Math.sin(a), bw, bh, true); });
      H = cy + R + bh / 2 + 24;
      const center = `<circle class="d-center" cx="${cx}" cy="${cy}" r="${narrow ? 48 : 64}"/>` + textBlock(cx, cy, d.centre || d.title || "", narrow ? 11 : 14, narrow ? 10 : 11.5, 'class="d-center-text"');
      edges.forEach((e) => {
        const a = idx.get(e.from), b = idx.get(e.to);
        const nextInRing = (b.i - a.i + n) % n === 1;
        edgeSvg += straight(a, b, e.label, nextInRing ? -(narrow ? 16 : 26) : 0);
      });
      edgeSvg = center + edgeSvg;
    } else if (type === "contrast") {
      const left = nodes.filter((x) => x.side !== "right"); const right = nodes.filter((x) => x.side === "right");
      const pad = 14, gap = narrow ? 24 : 90; const bw = (W - pad * 2 - gap) / 2; const bh = narrow ? 60 : 62; const gy = 16;
      const top = d.leftTitle || d.rightTitle ? 44 : 20;
      left.forEach((nd, i) => { body += box(nd, pad + bw / 2, top + bh / 2 + i * (bh + gy), bw, bh); });
      right.forEach((nd, i) => { body += box(nd, W - pad - bw / 2, top + bh / 2 + i * (bh + gy), bw, bh); });
      H = top + Math.max(left.length, right.length) * (bh + gy) + 10;
      edgeSvg += `<line class="d-divider" x1="${W / 2}" y1="8" x2="${W / 2}" y2="${H - 8}"/>`;
      if (d.leftTitle) edgeSvg += `<text class="d-col-title" x="${pad + bw / 2}" y="20" text-anchor="middle">${esc(d.leftTitle)}</text>`;
      if (d.rightTitle) edgeSvg += `<text class="d-col-title" x="${W - pad - bw / 2}" y="20" text-anchor="middle">${esc(d.rightTitle)}</text>`;
      edges.forEach((e) => { const a = idx.get(e.from), b = idx.get(e.to); if (a.side !== b.side) edgeSvg += straight(a, b, narrow ? "" : e.label, 0); else edgeSvg += straight(a, b, "", 0); });
    } else if (type === "hierarchy") {
      const incoming = new Map(nodes.map((x) => [x.id, 0])); edges.forEach((e) => incoming.set(e.to, incoming.get(e.to) + 1));
      const depth = new Map(); const roots = nodes.filter((x) => !incoming.get(x.id)); (roots.length ? roots : [nodes[0]]).forEach((r) => depth.set(r.id, 0));
      for (let k = 0; k < nodes.length; k++) edges.forEach((e) => { if (depth.has(e.from) && (!depth.has(e.to) || depth.get(e.to) < depth.get(e.from) + 1) && depth.get(e.from) < nodes.length) depth.set(e.to, depth.get(e.from) + 1); });
      nodes.forEach((x, i) => { if (!depth.has(x.id)) depth.set(x.id, i ? 1 : 0); });
      const levels = []; nodes.forEach((x) => { const dd = depth.get(x.id); (levels[dd] = levels[dd] || []).push(x); });
      const maxCols = narrow ? 2 : 4; const bh = narrow ? 58 : 60; const gy = narrow ? 40 : 50; let y = 20 + bh / 2; const pad = 14;
      levels.filter(Boolean).forEach((lvl) => {
        for (let s = 0; s < lvl.length; s += maxCols) {
          const row = lvl.slice(s, s + maxCols); const gx = 20; const bw = Math.min(narrow ? 160 : 200, (W - pad * 2 - gx * (row.length - 1)) / row.length);
          const total = row.length * bw + (row.length - 1) * gx; let x = (W - total) / 2 + bw / 2;
          row.forEach((nd) => { body += box(nd, x, y, bw, bh); x += bw + gx; });
          y += bh + gy;
        }
      });
      H = y - gy - bh / 2 + 20;
      edges.forEach((e) => {
        const a = idx.get(e.from), b = idx.get(e.to);
        if (b.y > a.y) { const y1 = a.y + a.h / 2, y2 = b.y - b.h / 2 - 5, my = (y1 + y2) / 2; edgeSvg += `<path class="d-edge" d="M${a.x},${y1} C${a.x},${my} ${b.x},${my} ${b.x},${y2}" marker-end="${arrow}"/>` + (narrow ? "" : label((a.x + b.x) / 2, my, e.label)); }
        else edgeSvg += straight(a, b, e.label, 30);
      });
    } else if (type === "layers") {
      const n = nodes.length; const bh = narrow ? 54 : 58; const gy = 8; const pad = 10; const step = narrow ? 10 : 26;
      nodes.forEach((nd, i) => {
        const w = W - pad * 2 - (n - 1 - i) * step * 2; const y = 14 + bh / 2 + i * (bh + gy);
        nd.x = W / 2; nd.y = y; nd.w = w; nd.h = bh;
        body += `<g class="d-node k${(i % 3) + 1}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(nd.label)}"><rect x="${W / 2 - w / 2}" y="${y - bh / 2}" width="${w}" height="${bh}" rx="10"/>${textBlock(W / 2, y, nd.label, Math.floor(w / (fs * 0.55)), fs)}</g>`;
      });
      H = 14 + n * (bh + gy) + 8;
    }

    const svg = `<svg viewBox="0 0 ${W} ${Math.ceil(H)}" role="img" aria-label="${esc(d.title || "Diagram")}">
      <defs><marker id="${id}-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="d-arrow" d="M0,0 L10,5 L0,10 z"/></marker></defs>
      <g>${edgeSvg}</g><g>${body}</g></svg>`;
    const legend = `<ul class="d-legend">${nodes.map((n) => `<li data-i="${n.i}"><span class="n">${type === "flow" || type === "cycle" ? n.i + 1 : "•"}</span><span><b>${esc(n.label)}</b>${esc(n.detail || "")}</span></li>`).join("")}</ul>`;
    return `<div class="diagram" data-dg="${id}">
      <div class="diagram-svg">${svg}</div>${d.note ? `<p class="d-note">${esc(d.note)}</p>` : ""}${legend}</div>`;
  }

  /* ---- custom study visuals ---- */
  const fo = (x, y, w, h, html, cls) => `<foreignObject x="${x}" y="${y}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" class="fo ${cls || ""}">${html}</div></foreignObject>`;

  function venn(V, narrow) {
     const list = (a) => `<ul>${a.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
    if (narrow) {
      return `<svg viewBox="0 0 380 600" role="img" aria-label="Venn diagram: renew the mind, process the past, unveiling">
        <circle class="venn-a" cx="190" cy="190" r="170"/><circle class="venn-b" cx="190" cy="410" r="170"/>
        ${fo(85, 70, 210, 160, `<b>${esc(V.left.title)}</b><span>${esc(V.left.sub)}</span>${list(V.left.items.slice(0, 3))}`, "center")}
        ${fo(85, 372, 210, 160, `<b>${esc(V.right.title)}</b><span>${esc(V.right.sub)}</span>${list(V.right.items.slice(0, 3))}`, "center")}
        ${fo(95, 250, 190, 100, `<b class="vc">${esc(V.centre.title)}</b><span>${esc(V.centre.sub)}</span>`, "center")}</svg>`;
    }
    return `<svg viewBox="0 0 860 440" role="img" aria-label="Venn diagram: renew the mind, process the past, unveiling">
      <circle class="venn-a" cx="310" cy="220" r="205"/><circle class="venn-b" cx="550" cy="220" r="205"/>
      ${fo(140, 100, 190, 240, `<b>${esc(V.left.title)}</b><span>${esc(V.left.sub)}</span>${list(V.left.items)}`)}
      ${fo(530, 100, 190, 240, `<b>${esc(V.right.title)}</b><span>${esc(V.right.sub)}</span>${list(V.right.items)}`)}
      ${fo(352, 112, 156, 230, `<b class="vc">${esc(V.centre.title)}</b><span>${esc(V.centre.sub)}</span>${list(V.centre.items)}`, "center")}</svg>`;
  }

  function timeline(T) {
    const W = 960; const x = (i) => 70 + i * 117; const ax = 178;
    const rx = x(4), endX = x(7);
    const ev = T.events.map((e) => `
      <g class="tl-ev ${e.key ? "key" : ""} ${e.now ? "now" : ""}"><circle cx="${x(e.x)}" cy="${ax}" r="${e.key || e.now ? 9 : 6}"/>
      ${fo(x(e.x) - 56, ax + 16, 112, 92, `<b>${esc(e.label)}</b><span>${esc(e.ref)}</span>`, "center tl-lab")}</g>`).join("");
    return `<svg viewBox="0 0 ${W} 300" class="wide-svg" role="img" aria-label="Timeline of the two ages">
      <rect class="tl-overlap" x="${rx}" y="36" width="${endX - rx}" height="${ax - 46}" rx="10"/>
      <text class="tl-ol-text" x="${(rx + endX) / 2}" y="52" text-anchor="middle">${esc(T.overlap)}</text>
      <rect class="tl-old" x="${x(1)}" y="66" width="${endX - x(1)}" height="28" rx="14"/>
      <text class="tl-band-text" x="${x(1) + 14}" y="84">${esc(T.oldAge)}</text>
      <rect class="tl-new" x="${rx}" y="104" width="${W - rx - 10}" height="28" rx="14"/>
      <text class="tl-band-text new" x="${rx + 14}" y="122">${esc(T.newAge)} →</text>
      <line class="tl-axis" x1="40" y1="${ax}" x2="${W - 20}" y2="${ax}"/>${ev}</svg>`;
  }

  function mindTree(M, narrow) {
    const kinds = ["k1", "k2", "k3"];
    if (narrow) {
      return `<div class="mt-outline"><div class="mt-root">${esc(M.label)}</div>${M.children.map((b, i) => `
        <div class="mt-branch ${kinds[i % 3]}"><b>${esc(b.label)}</b><ul>${b.children.map((c) => `<li>${esc(c.label)}</li>`).join("")}</ul></div>`).join("")}</div>`;
    }
    const W = 1120, H = 940, cx = W / 2, cy = H / 2, rx = 405, ry = 345, cw = 236;
    const n = M.children.length; let links = "", cards = "";
    M.children.forEach((b, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; const x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      const h = 44 + b.children.length * 38;
      const mx = cx + rx * 0.45 * Math.cos(a), my = cy + ry * 0.45 * Math.sin(a);
      links += `<path class="mt-link ${kinds[i % 3]}" d="M${cx},${cy} Q${mx + 30 * Math.sin(a)},${my - 30 * Math.cos(a)} ${x},${y}"/>`;
      cards += fo(x - cw / 2, y - h / 2, cw, h, `<b>${esc(b.label)}</b><ul>${b.children.map((c) => `<li>${esc(c.label)}</li>`).join("")}</ul>`, "mt-card " + kinds[i % 3]);
    });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mind map of new creation">${links}
      <circle class="mt-hub" cx="${cx}" cy="${cy}" r="92"/>${fo(cx - 80, cy - 40, 160, 80, `<b>${esc(M.label)}</b>`, "center mt-hub-text")}${cards}</svg>`;
  }


  return { esc, wrapText, textBlock, renderDiagram, venn, timeline, mindTree };
})();
