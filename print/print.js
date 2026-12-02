/* Builds a printable edition into document.body.
   Inputs (set by tools/build_pdfs.js): window.SOUL (app data), window.GUIDE {sessions, helper, workbook}, window.QR, window.EDITION. */
(function () {
  "use strict";
  const V = window.GSHViz, esc = V.esc;
  const D = window.SOUL, G = window.GUIDE, W = G.workbook, QR = window.QR, ED = window.EDITION;
  const S = D.sessions, byN = new Map(S.map((s) => [s.n, s]));
  const gd = (n) => G.sessions[n] || {};
  const ED_INFO = W.editions[ED];
  const volOf = (id) => D.volumes.find((v) => v.id === id);
  const two = (n) => String(n).padStart(2, "0");
  const ABCD = "ABCD";

  const ICON = {
    watch: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    see: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><circle cx="4" cy="5" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="12" cy="21" r="2"/><path d="M6 6.5 9.6 10M18 6.5 14.4 10M12 15v4"/></svg>',
    fill: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 18h16M4 12h6M14 12h6M4 6h16"/></svg>',
    reflect: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    practise: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 4 13c0-6 7-10 16-10 0 9-4 16-10 16"/><path d="M4 21c4-4 7-7 11-10"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    talk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    care: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    board: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20l4-4 4 4"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
  };
  const secTitle = (icon, text, tag = "h3") => `<div class="sec-title"><span class="ic">${ICON[icon]}</span><${tag}>${esc(text)}</${tag}></div>`;
  const diag = (spec, cls = "") => spec && spec.nodes ? `<div class="pdiag ${cls}">${V.renderDiagram(spec, false)}</div>` : "";
  const lines = (n) => `<div class="lines">${"<i></i>".repeat(n)}</div>`;
  const circles = (n, labels) => `<span class="circles">${Array.from({ length: n }, (_, i) => `<span>${labels ? labels[i] : i + 1}</span>`).join("")}</span>`;
  const chips = (arr) => `<div class="chips">${arr.map((x) => `<span class="chip">${esc(x)}</span>`).join("")}</div>`;
  const qr = (key, caption) => QR[key] ? `<div class="s-qr">${QR[key]}${esc(caption)}</div>` : "";

  /* ---------------- covers & shared front matter ---------------- */
  function coverArt() {
    // Three interlocking circles (perichoresis), echoed by fine concentric rings.
    const c = [[118, 120, "var(--accent)"], [152, 120, "var(--warm)"], [135, 150, "var(--third)"]];
    let rings = "";
    c.forEach(([x, y, col]) => { for (let r = 30; r <= 130; r += 9) rings += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="0.25" opacity="${0.55 - r / 320}"/>`; });
    const main = c.map(([x, y, col]) => `<circle cx="${x}" cy="${y}" r="38" fill="none" stroke="${col}" stroke-width="2.4"/>`).join("");
    const glow = c.map(([x, y, col]) => `<circle cx="${x}" cy="${y}" r="38" fill="${col}" opacity="0.09"/>`).join("");
    return `<svg viewBox="0 0 210 297" preserveAspectRatio="xMidYMid slice">${rings}${glow}${main}</svg>`;
  }
  function cover() {
    const t = ED_INFO.title.split(" ");
    return `<section class="cover"><div class="art">${coverArt()}</div>
      <div class="top"><span>Gospel &amp; Soul Health</span><span>59 sessions · Dr Bruce Wauchope</span></div>
      <div class="content"><span class="edition">${esc(ED_INFO.title)}</span>
        <h1>The Gospel and <em>Soul Health</em><br><span style="font-size:24pt;font-weight:700;color:var(--muted)">${esc(t.join(" "))}</span></h1>
        <p class="tagline">${esc(ED_INFO.tagline)}</p>
        <div class="meta"><p><b>${esc(ED_INFO.audience)}</b><br>A study companion to the series by Dr Bruce Wauchope<br>(Perichoresis Australia · Trinityinyou YouTube channel)</p>
          <div class="qr">${QR.playlist}Full playlist</div></div></div></section>`;
  }
  function about() {
    return `<section class="stack-lg">
      <div class="stack"><span class="eyebrow">About this ${esc(ED_INFO.title.toLowerCase())}</span><h2>${esc(ED_INFO.tagline)}</h2>
        <p style="max-width:150mm">${esc(D.extras.thesis)}</p>
        <p class="bigidea" style="font-weight:500;font-style:italic">“${esc(D.extras.verse.text)}” <b>${esc(D.extras.verse.ref)}</b></p></div>
      <div class="stack"><h3>The course at a glance</h3>
        <div class="cols-3">${D.volumes.map((v) => `<div class="box keep"><span class="eyebrow">${esc(v.short)}</span><h4 style="margin:1mm 0">${esc(v.name)}</h4>
          <p class="small muted">${esc(v.desc)}</p><ul class="list small" style="margin-top:2mm">${v.chapters.map((c) => `<li>${esc(c.name)} <span class="muted">(${c.sessions[0]}${c.sessions.length > 1 ? "–" + c.sessions[c.sessions.length - 1] : ""})</span></li>`).join("")}</ul></div>`).join("")}</div></div>
      <p class="small muted">${esc(D.extras.careNote)} Summaries are drawn from auto-generated transcripts and lightly cleaned. Case studies are composites.</p>
    </section>`;
  }
  function bigPicture() {
    return `<section class="pb stack-lg">
      <div class="stack"><span class="eyebrow">The big picture</span><h2>${esc(D.extras.framework.title)}: the whole series in seven movements</h2>${diag(D.extras.framework, "tall")}</div>
      <div class="stack keep"><h3>${esc(D.extras.pathway.title)}</h3>${diag(D.extras.pathway)}</div></section>`;
  }
  function courseMap() {
    // Static version of the app's radial course map.
    const Wd = 1500, C = Wd / 2, r1 = 150, r2 = 330, r3 = 470; const col = { v1: "var(--accent)", v2: "var(--warm)", v3: "var(--third)" };
    const leaves = []; D.volumes.forEach((v) => v.chapters.forEach((c) => c.sessions.forEach((n) => leaves.push({ n, v }))));
    const total = leaves.length + D.volumes.length * 1.5; let pos = 0.75; const ang = new Map();
    D.volumes.forEach((v) => { v.chapters.forEach((c) => c.sessions.forEach((n) => { ang.set(n, (pos / total) * Math.PI * 2 - Math.PI / 2); pos += 1; })); pos += 1.5; });
    const P = (r, a) => [C + r * Math.cos(a), C + r * Math.sin(a)];
    const curve = (ra, a0, rb, a1) => { const [x0, y0] = P(ra, a0), [x1, y1] = P(rb, a1), rm = (ra + rb) / 2, [c0x, c0y] = P(rm, a0), [c1x, c1y] = P(rm, a1); return `M${x0},${y0} C${c0x},${c0y} ${c1x},${c1y} ${x1},${y1}`; };
    let links = "", nodes = "";
    D.volumes.forEach((v) => {
      const va_ = v.chapters.flatMap((c) => c.sessions.map((n) => ang.get(n))); const va = (Math.min(...va_) + Math.max(...va_)) / 2;
      links += `<path d="${curve(62, va, r1, va)}" stroke="${col[v.id]}" fill="none" stroke-width="2" opacity=".5"/>`;
      v.chapters.forEach((c) => {
        const ca_ = c.sessions.map((n) => ang.get(n)); const ca = (Math.min(...ca_) + Math.max(...ca_)) / 2;
        links += `<path d="${curve(r1, va, r2, ca)}" stroke="${col[v.id]}" fill="none" stroke-width="1.6" opacity=".5"/>`;
        c.sessions.forEach((n) => { links += `<path d="${curve(r2, ca, r3, ang.get(n))}" stroke="${col[v.id]}" fill="none" stroke-width="1.2" opacity=".45"/>`; });
        const [cx, cy] = P(r2, ca), deg = (ca * 180) / Math.PI, flip = deg > 90 && deg < 270;
        nodes += `<circle cx="${cx}" cy="${cy}" r="9" fill="${col[v.id]}"/><text transform="translate(${cx},${cy}) rotate(${flip ? deg - 180 : deg})" x="${flip ? -14 : 14}" text-anchor="${flip ? "end" : "start"}" dominant-baseline="central" font-size="15" font-weight="800" fill="var(--fg)">${esc(c.short)}</text>`;
      });
      const [vx, vy] = P(r1, va);
      nodes += `<circle cx="${vx}" cy="${vy}" r="32" fill="${col[v.id]}"/>${V.textBlock(vx, vy + 50, v.short, 14, 17, 'font-weight="800" fill="var(--fg)"')}`;
    });
    leaves.forEach(({ n, v }) => {
      const s = byN.get(n), a = ang.get(n), [x, y] = P(r3, a), deg = (a * 180) / Math.PI, flip = deg > 90 && deg < 270;
      const t = `${n} · ${s.topic}`, lab = t.length > 46 ? t.slice(0, 45) + "…" : t;
      nodes += `<circle cx="${x}" cy="${y}" r="7" fill="${col[v.id]}"/><text transform="translate(${x},${y}) rotate(${flip ? deg - 180 : deg})" x="${flip ? -13 : 13}" text-anchor="${flip ? "end" : "start"}" dominant-baseline="central" font-size="13.5" fill="var(--fg)">${esc(lab)}</text>`;
    });
    return `<section class="pb stack"><span class="eyebrow">Course map</span><h2>Every session at a glance</h2>
      <div class="mapfig"><svg viewBox="0 0 ${Wd} ${Wd}">${links}<circle cx="${C}" cy="${C}" r="64" fill="var(--ed)"/>${V.textBlock(C, C, "Gospel & Soul Health", 10, 17, 'font-weight="800" fill="#fff"')}${nodes}</svg></div>
      <p class="small muted">Volumes sit at the centre, chapters in the middle ring and sessions on the outside.</p></section>`;
  }
  function volumeDivider(v, kicker) {
    const n = D.volumes.indexOf(v) + 1;
    return `<section class="divider"><span class="eyebrow">${esc(kicker || ED_INFO.title)}</span><div class="big">${n}</div>
      <h2>${esc(v.name)}</h2><p class="lead">${esc(v.desc)}</p>
      <div class="chap">${v.chapters.map((c) => `<span>${esc(c.name)}</span><span>Sessions ${c.sessions[0]}${c.sessions.length > 1 ? "–" + c.sessions[c.sessions.length - 1] : ""}</span>`).join("")}</div></section>`;
  }
  function sessionHead(s, extra) {
    const v = volOf(s.vol);
    return `<div class="s-head keep"><div class="s-num">${two(s.n)}</div>
      <div><span class="eyebrow">${esc(v.short)} · ${esc(s.chapterName)}</span><h2>${esc(s.topic)}</h2>
        <div class="s-meta"><span>Session ${s.n} of ${S.length}</span><span>${s.minutes} min video</span>${extra || ""}</div></div>
      ${qr("s" + s.n, "Watch")}</div>`;
  }
  const quizBlock = (qs, start = 1) => qs.map((q, i) => `<div class="q"><div class="q-title">${start + i}. ${esc(q.q)}</div>
    <div class="q-opts">${q.options.map((o, j) => `<div><span class="o">${ABCD[j]}</span><span>${esc(o)}</span></div>`).join("")}</div></div>`).join("");
  const fillText = (t) => esc(t).replace(/_{2,}/g, '<span class="blank"></span>');
  const glossary = () => {
    const map = new Map(); S.forEach((s) => s.keyTerms.forEach((t) => { const k = t.term.trim().toLowerCase(); if (!map.has(k)) map.set(k, { term: t.term.trim(), def: t.definition, ns: [s.n] }); else map.get(k).ns.push(s.n); }));
    D.study.glossary.forEach((t) => { const k = t.term.toLowerCase(); if (!map.has(k)) map.set(k, { term: t.term, def: t.definition, ns: [] }); });
    const items = [...map.values()].sort((a, b) => a.term.replace(/^[^a-z0-9]+/i, "").localeCompare(b.term.replace(/^[^a-z0-9]+/i, ""), undefined, { sensitivity: "base" }));
    let last = "", out = "";
    items.forEach((it) => { const L = (it.term.replace(/^[^a-z0-9]+/i, "")[0] || "#").toUpperCase(); if (L !== last) { out += `<div class="L">${L}</div>`; last = L; } out += `<div><b>${esc(it.term)}</b>${esc(it.def)} ${it.ns.length ? `<span class="muted">(S${it.ns.slice(0, 4).join(", S")})</span>` : ""}</div>`; });
    return `<section class="pb stack"><span class="eyebrow">Reference</span><h2>Glossary</h2><div class="gloss">${out}</div></section>`;
  };

  /* ================= LEARNER WORKBOOK ================= */
  function learnerSession(s) {
    const g = gd(s.n);
    const bank = (g.fillBlanks || []).map((f) => f.answer).sort((a, b) => a.localeCompare(b));
    return `<section class="pb sess">
      ${sessionHead(s)}
      ${g.bigIdea ? `<p class="bigidea">${esc(g.bigIdea)}</p>` : ""}
      <p>${esc(s.summary)}</p>
      <div class="stack keep">${secTitle("see", s.diagram.title || "Visual map")}${diag(s.diagram)}</div>
      <div class="stack keep">${secTitle("fill", "Key concepts")}<div class="terms">${s.keyTerms.map((t) => `<div><b>${esc(t.term)}</b>${esc(t.definition)}</div>`).join("")}</div>
        ${s.scriptures.length ? `<div><span class="eyebrow">Scriptures to look up</span>${chips(s.scriptures)}</div>` : ""}</div>
      ${s.quotes[0] ? `<p class="quote keep">“${esc(s.quotes[0])}”</p>` : ""}
      ${g.fillBlanks ? `<div class="stack keep">${secTitle("fill", "Fill in the missing words")}<ol class="list fill">${g.fillBlanks.map((f) => `<li>${fillText(f.text)}</li>`).join("")}</ol>
        <div class="wordbank"><span class="eyebrow" style="border:0;padding:0">Word bank</span>${bank.map((b) => `<span>${esc(b)}</span>`).join("")}</div></div>` : ""}
      <div class="stack">${secTitle("reflect", "Reflect")}${s.reflection.map((r) => `<div class="keep"><p style="font-weight:600;font-size:9.4pt">${esc(r)}</p>${lines(2)}</div>`).join("")}</div>
      <div class="stack keep">${secTitle("practise", "Practise this week")}
        <table class="track"><thead><tr><th>Practice: tick the one you choose</th>${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => `<th>${d}</th>`).join("")}</tr></thead>
        <tbody>${s.practices.map((p) => `<tr><td><b>☐ ${esc(p.name)}</b><br><span class="muted">${esc(p.how)}</span></td>${'<td class="box-cell"></td>'.repeat(7)}</tr>`).join("")}</tbody></table></div>
      <div class="stack keep">${secTitle("check", "Check your understanding")}${quizBlock(s.quiz)}</div>
      ${g.selfCheck ? `<div class="keep"><table class="rate"><thead><tr><th>Rate yourself</th><th style="text-align:right">1 = not yet · 4 = confidently</th></tr></thead><tbody>${g.selfCheck.map((c) => `<tr><td>${esc(c)}</td><td class="c">${circles(4)}</td></tr>`).join("")}
        <tr><td colspan="2" style="background:var(--ed-soft);padding:2mm 2.5mm"><b>My one takeaway:</b><div class="lines"><i></i></div></td></tr></tbody></table></div>` : ""}
    </section>`;
  }
  function progressTracker() {
    return `<section class="pb stack"><span class="eyebrow">Track your journey</span><h2>Progress tracker</h2>
      <p class="muted small">Tick each session when you have watched it and completed its pages. Write the date beside it.</p>
      <div class="progress-grid">${S.map((s) => `<div><b>${s.n}</b><span>${esc(s.topic)}</span><i></i></div>`).join("")}</div></section>`;
  }
  function howTo() {
    return `<section class="stack keep"><h3>How to use each session</h3>
      <div class="iconrow">${W.icons.map((i) => `<div><span class="ic">${ICON[i.key]}</span><span><b>${esc(i.label)}</b>${esc(i.text)}</span></div>`).join("")}</div></section>`;
  }
  function studySection(forPresenter) {
    const N = D.study;
    return `<section class="divider"><span class="eyebrow">In-depth study</span><div class="big">+</div><h2>${esc(N.title)}</h2><p class="lead">${esc(N.question)}</p></section>
      <section class="stack-lg">
        <div class="stack"><span class="eyebrow">The short answer</span><p class="bigidea">${esc(N.shortAnswer)}</p>
          <div class="cols-3">${N.pillars.map((p) => `<div class="box tint keep"><span class="eyebrow">${esc({ done: "Finished", ongoing: "Ongoing", both: "Finished + ongoing" }[p.tense])}</span><h3>${esc(p.word)}</h3><p class="small">${esc(p.text)}</p></div>`).join("")}</div></div>
        <div class="stack keep"><h3>Two answers, one gospel</h3><div class="mapfig" style="max-width:150mm;margin:0 auto">${V.venn(N.venn, false)}</div><p class="small muted">${esc(N.venn.note)}</p></div>
        <div class="stack"><h3>What does ‘new creation’ mean?</h3><div class="cols-2">${N.lenses.map((l, i) => `<div class="box keep"><span class="eyebrow">${i + 1} · ${esc(l.tag)}</span><h4>${esc(l.title)}</h4><p class="small">${esc(l.text)}</p><p class="small muted" style="margin-top:1mm">${esc(l.scriptures.join(" · "))}</p></div>`).join("")}</div></div>
        <div class="stack keep"><h3>Living between the ages</h3><div class="mapfig">${V.timeline(N.timeline)}</div><p class="small muted">${esc(N.timeline.note)}</p></div>
        <div class="stack"><h3>What the Greek says</h3><table class="tbl"><thead><tr><th>Word</th><th>Reference</th><th>Tense</th><th>Why it matters</th></tr></thead><tbody>
          ${N.words.map((w) => `<tr><td><b>${esc(w.greek)}</b><br><i>${esc(w.translit)}</i>: ${esc(w.gloss)}</td><td>${esc(w.ref)}</td><td>${esc({ done: "Finished", ongoing: "Ongoing", both: "Both" }[w.tense])}</td><td>${esc(w.meaning)}</td></tr>`).join("")}</tbody></table></div>
        <div class="stack keep"><h3>${esc(N.indicative.title)}</h3>${diag(N.indicative)}</div>
        <div class="stack keep"><h3>${esc(N.memory.title)}</h3>${diag(N.memory, "tall")}<p class="small muted">${esc(N.memory.note)}</p></div>
        <div class="stack"><h3>Scripture processes the past</h3><div class="cols-2">${N.gallery.map((g) => `<div class="box keep"><h4>${esc(g.name)} <span class="muted small">${esc(g.refs.join("; "))}</span></h4><p class="small"><b>Wound:</b> ${esc(g.wound)}</p><p class="small"><b>Encounter:</b> ${esc(g.encounter)}</p><p class="small"><b>After:</b> ${esc(g.after)}</p><p class="small ed-text" style="font-weight:700;margin-top:1mm">${esc(g.lesson)}</p></div>`).join("")}</div></div>
        <div class="stack"><h3>Answering the critics</h3><table class="tbl"><thead><tr><th>#</th><th>Objection</th><th>Short answer</th><th>What the critic gets right</th></tr></thead><tbody>
          ${N.objections.map((o, i) => `<tr><td class="n">${i + 1}</td><td><b>${esc(o.claim)}</b></td><td>${esc(o.short)}</td><td class="muted">${esc(o.grant)}</td></tr>`).join("")}</tbody></table></div>
        <div class="stack keep"><h3>The whole picture</h3><div class="mapfig">${V.mindTree(N.mindmap, false)}</div></div>
        <div class="stack keep"><h3>${esc(N.practice.title)}</h3>${diag(N.practice)}<div class="box warn"><h4>Guardrails</h4><ul class="list small">${N.guardrails.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div>
        ${forPresenter ? presenterStudyPlan() : `<div class="stack">${secTitle("reflect", "Reflect")}${N.reflection.map((r) => `<div class="keep"><p style="font-weight:600">${esc(r)}</p>${lines(3)}</div>`).join("")}</div>
        <div class="stack keep">${secTitle("check", "Check your understanding")}${quizBlock(N.quiz)}</div>`}
      </section>`;
  }
  function answerKey(includeStudy) {
    const rows = S.map((s) => { const g = gd(s.n); return `<tr><td class="n">${s.n}</td><td>${s.quiz.map((q, i) => `${i + 1}${ABCD[q.answer]}`).join(" · ")}</td><td>${(g.fillBlanks || []).map((f, i) => `${i + 1}. ${esc(f.answer)}`).join("; ")}</td></tr>`; }).join("");
    return `<section class="pb stack"><span class="eyebrow">Answers</span><h2>Answer key</h2>
      <table class="tbl"><thead><tr><th style="width:10mm">S</th><th style="width:38mm">Quiz</th><th>Missing words</th></tr></thead><tbody>${rows}
      ${includeStudy ? `<tr><td class="n">NC</td><td>${D.study.quiz.map((q, i) => `${i + 1}${ABCD[q.answer]}`).join(" · ")}</td><td class="muted">New creation study</td></tr>` : ""}</tbody></table></section>`;
  }
  function learner() {
    let out = cover() + about() + howTo() + bigPicture() + courseMap() + progressTracker();
    D.volumes.forEach((v) => { out += volumeDivider(v); v.chapters.forEach((c) => c.sessions.forEach((n) => { out += learnerSession(byN.get(n)); })); });
    out += studySection(false) + glossary() + answerKey(true);
    return out;
  }

  /* ================= PRESENTER GUIDE ================= */
  function flowBar(s, g) {
    const segs = W.flow.map((f) => Object.assign({}, f, { min: f.video ? s.minutes : f.activity ? (g.activity && g.activity.minutes) || 10 : f.min }));
    const total = segs.reduce((a, x) => a + x.min, 0); const Wd = 680; let x = 0;
    const fill = { k1: "var(--accent-soft)", k2: "var(--warm-soft)", k3: "var(--third-soft)" };
    const bars = segs.map((sg) => { const w = (sg.min / total) * Wd; const r = `<rect x="${x}" y="0" width="${w - 2}" height="26" rx="5" fill="${fill[sg.kind]}"/><text x="${x + w / 2 - 1}" y="17" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--fg)">${sg.min}′</text>${w > 46 ? V.textBlock(x + w / 2 - 1, 44, sg.label, Math.max(6, Math.floor(w / 6.2)), 9.5, 'fill="var(--muted)" font-weight="600"') : ""}`; x += w; return r; }).join("");
    return `<div class="flowbar keep"><div style="display:flex;justify-content:space-between"><span class="eyebrow">Session flow</span><span class="eyebrow">≈ ${total} minutes</span></div><svg viewBox="0 0 ${Wd} 62">${bars}</svg></div>`;
  }
  function presenterSession(s) {
    const g = gd(s.n);
    return `<section class="pb stack-lg">
      ${sessionHead(s)}
      ${g.bigIdea ? `<p class="bigidea">${esc(g.bigIdea)}</p>` : ""}
      <div class="cols-2">
        <div class="stack">${secTitle("target", "Objectives")}<ul class="list">${(g.objectives || []).map((o) => `<li>${esc(o)}</li>`).join("")}</ul></div>
        <div class="stack">${secTitle("talk", "Opening question")}<p class="box ed-tint">${esc(g.openingQuestion || "")}</p></div>
      </div>
      ${flowBar(s, g)}
      ${g.sensitivity ? `<div class="box warn keep">${secTitle("warn", "Sensitivity note", "h4")}<p class="small" style="margin-top:1mm">${esc(g.sensitivity)}</p></div>` : ""}
      <div class="stack">${secTitle("idea" in ICON ? "idea" : "see", "Talking points after the video")}<ol class="num-list">${(g.talkingPoints || []).map((t) => `<li><span>${esc(t)}</span></li>`).join("")}</ol></div>
      <div class="stack keep">${secTitle("board", "Whiteboard: " + (s.diagram.title || "visual map"))}<p class="small">${esc(g.whiteboard || "")}</p>${diag(s.diagram, "short")}</div>
      <div class="stack">${secTitle("talk", "Discussion")}<div class="disc">${(g.discussion || []).map((d, i) => `<div><b>${i + 1}. ${esc(d.q)}</b><p>${esc(d.lookFor)}</p></div>`).join("")}</div></div>
      ${g.activity ? `<div class="box tint keep">${secTitle("practise", `Activity: ${g.activity.name} · ${g.activity.minutes} min`, "h4")}<ol class="list small" style="margin-top:1.5mm">${g.activity.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></div>` : ""}
      <div class="box ed-tint keep">${secTitle("care", "Closing", "h4")}<p style="font-style:italic;margin-top:1mm">${esc(g.closing || "")}</p></div>
      <div class="box keep">${secTitle("check", "Answer key", "h4")}<div class="key" style="margin-top:1.5mm">
        <span><b>Quiz:</b> ${s.quiz.map((q, i) => `${i + 1}. ${ABCD[q.answer]} (${esc(q.options[q.answer])})`).join(" · ")}</span>
        ${g.fillBlanks ? `<span><b>Missing words:</b> ${g.fillBlanks.map((f, i) => `${i + 1}. ${esc(f.answer)}`).join(" · ")}</span>` : ""}
        <span class="muted"><b>Case study in the app and Learner Workbook:</b> ${esc(s.caseStudy.title)}</span></div></div>
    </section>`;
  }
  function seatingSVG() {
    let chairs = ""; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; chairs += `<circle cx="${110 + 62 * Math.cos(a)}" cy="${95 + 50 * Math.sin(a)}" r="9" fill="var(--warm-soft)" stroke="var(--warm)"/>`; }
    return `<svg viewBox="0 0 220 190"><rect x="70" y="4" width="80" height="14" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><text x="110" y="14" font-size="8" text-anchor="middle" fill="var(--muted)">whiteboard / screen</text>${chairs}<circle cx="110" cy="95" r="16" fill="var(--accent-soft)"/><text x="110" y="98" font-size="7.5" text-anchor="middle" fill="var(--accent)" font-weight="700">Christ in</text><text x="110" y="106" font-size="7.5" text-anchor="middle" fill="var(--accent)" font-weight="700">the midst</text><circle cx="110" cy="145" r="9" fill="var(--accent)"/><text x="110" y="175" font-size="8" text-anchor="middle" fill="var(--muted)">presenter sits in the circle</text></svg>`;
  }
  function presenterFront() {
    const s0 = byN.get(1), g0 = gd(1);
    return `<section class="pb stack-lg">
      <div class="stack"><span class="eyebrow">Planning the course</span><h2>Four ways to run it</h2>
        <table class="tbl"><thead><tr><th>Pathway</th><th>Meetings</th><th>Length</th><th>Plan</th><th>Best for</th></tr></thead><tbody>
        ${W.pathways.map((p) => `<tr><td><b>${esc(p.name)}</b></td><td>${esc(p.meetings)}</td><td>${esc(p.length)}</td><td>${esc(p.plan)}</td><td class="muted">${esc(p.best)}</td></tr>`).join("")}</tbody></table></div>
      <div class="stack"><h3>A typical meeting</h3><p class="small muted">Each session plan has its own timing bar, using the real video length and the suggested activity. This example is Session 1.</p>${flowBar(s0, g0)}</div>
      <div class="cols-2" style="align-items:start"><div class="stack"><h3>Before every meeting</h3><ul class="check">${W.prepChecklist.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div class="stack"><h3>Room set-up</h3><div class="mapfig" style="max-width:70mm">${seatingSVG()}</div></div></div>
    </section>
    <section class="pb stack-lg"><div class="stack"><span class="eyebrow">How we lead</span><h2>Seven facilitation principles from the series</h2>
      <div class="principles">${W.principles.map((p, i) => `<div class="principle"><b>${i + 1}. ${esc(p.title)}</b><p>${esc(p.text)}</p></div>`).join("")}</div></div>
      <div class="stack keep"><h3>${esc(W.helperRole.referral.title)}</h3>${diag(W.helperRole.referral)}</div>
      <div class="stack keep"><h3>A group agreement to read together in the first meeting</h3><div class="box tint"><ol class="list">
        <li>What is shared here stays here, except where someone may be at risk of harm.</li><li>We listen to understand. We don’t fix, correct or advise unless invited.</li>
        <li>Everyone may pass. No one has to share.</li><li>We speak for ourselves: ‘I feel…’, not ‘you always…’.</li>
        <li>We go at our own pace. Returning to old pain is normal, not failure.</li><li>We remember that Christ is in the midst of us and in each person here.</li></ol>
        <div class="cols-2" style="margin-top:4mm"><div class="field"><span>Group</span><i></i></div><div class="field"><span>Date</span><i></i></div></div></div></div></section>`;
  }
  function presenterStudyPlan() {
    const N = D.study;
    return `<div class="stack"><h3>Teaching plan for this study (one or two meetings)</h3>
      <div class="cols-2"><div class="box tint keep"><h4>Objectives</h4><ul class="list small"><li>Explain new creation as finished in Christ and unveiled by the Spirit.</li><li>Show from the Greek why ‘new’ and ‘being renewed’ belong together.</li><li>Answer common objections fairly, including what the critics get right.</li></ul></div>
      <div class="box ed-tint keep"><h4>Activity: objection roundtable · 20 min</h4><ol class="list small"><li>Give each pair one objection card (claim only).</li><li>Pairs draft a response using one Scripture and one session.</li><li>Pairs read the study’s answer and ‘what the critic gets right’.</li><li>Debrief: what changed in your thinking?</li></ol></div></div>
      <div class="disc">${N.reflection.map((r, i) => `<div><b>${i + 1}. ${esc(r)}</b><p>Let people answer personally. Gently steer away from debating others’ experiences.</p></div>`).join("")}</div>
      <div class="box keep"><h4>Answer key</h4><p class="key">${N.quiz.map((q, i) => `${i + 1}. ${ABCD[q.answer]}`).join(" · ")}</p></div></div>`;
  }
  function presenter() {
    let out = cover() + about() + presenterFront() + bigPicture() + courseMap();
    D.volumes.forEach((v) => { out += volumeDivider(v); v.chapters.forEach((c) => c.sessions.forEach((n) => { out += presenterSession(byN.get(n)); })); });
    out += studySection(true) + `<section class="pb stack"><span class="eyebrow">Template</span><h2>Attendance and notes</h2>
      <table class="track"><thead><tr><th style="width:45mm">Name</th>${Array.from({ length: 10 }, (_, i) => `<th>Wk ${i + 1}</th>`).join("")}</tr></thead><tbody>${'<tr><td style="height:7mm"></td>' + '<td class="box-cell"></td>'.repeat(10) + "</tr>"}${("<tr><td style=\"height:7mm\"></td>" + '<td class="box-cell"></td>'.repeat(10) + "</tr>").repeat(13)}</tbody></table>
      <h3 style="margin-top:4mm">Notes after the meeting</h3>${lines(10)}</section>` + glossary();
    return out;
  }

  /* ================= HELPER GUIDE ================= */
  function helper() {
    const H = W.helperRole, HX = G.helper, sits = D.extras.situations;
    let out = cover() + about();
    out += `<section class="pb stack-lg"><div class="stack"><span class="eyebrow">Your role</span><h2>Companions, not fixers</h2><p class="bigidea" style="font-weight:500">${esc(H.intro)}</p></div>
      <div class="stack keep"><h3>${esc(H.posture.title)}</h3>${diag(H.posture)}</div>
      <div class="stack"><h3>Six helping skills</h3><div class="principles">${H.skills.map((k) => `<div class="principle"><b>${esc(k.name)}</b><p>${esc(k.how)}</p></div>`).join("")}</div></div></section>
      <section class="pb stack-lg"><div class="stack keep"><h3>${esc(H.ofnr.title)}</h3>${diag(H.ofnr)}</div>
      <div class="cols-2" style="align-items:start"><div class="stack"><h3>Boundaries and confidentiality</h3><ul class="list">${H.boundaries.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>
        <div class="stack"><h3>Caring for yourself</h3><ul class="list">${H.selfCare.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div></div>
      <div class="stack keep"><h3>${esc(H.referral.title)}</h3>${diag(H.referral)}</div></section>`;
    out += `<section class="pb stack-lg"><div><span class="eyebrow">Core models</span><h2>Eight pictures to share</h2><p class="muted">Simple diagrams from the series that help people understand what is happening inside them. Sketch them on paper as you talk.</p></div>
      <div class="cols-2">${W.coreModels.map((m) => { const sit = sits.find((x) => x.id === m.from.split(":")[1]); return `<div class="stack keep box"><h4>${esc(m.title)}</h4>${diag(sit.flow, "no-legend short")}<p class="small muted">Sessions ${m.sessions.join(", ")}</p></div>`; }).join("")}</div></section>`;
    sits.forEach((x) => {
      const h = (HX.situations || {})[x.id] || {};
      out += `<section class="pb sit"><div class="s-head"><div class="s-num" style="font-size:20pt">${ICON.care.replace("<svg", '<svg width="34" height="34"')}</div><div><span class="eyebrow">Situation guide</span><h2>${esc(x.name)}</h2><div class="s-meta"><span>${esc(x.hint)}</span><span>Sessions ${x.sessions.join(", ")}</span><span>${esc(x.scripture.join(" · "))}</span></div></div><div></div></div>
        <p>${esc(x.understanding)}</p>
        <div class="sayavoid"><div class="box good keep"><h4>You might say</h4><ul>${(h.say || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div><div class="box warn keep"><h4>Avoid</h4><ul>${(h.avoid || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>
          <div class="box tint keep"><h4>Questions that help</h4><ul>${(h.questions || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div><div class="box keep" style="border-color:var(--bad)"><h4>Refer when</h4><ul>${(h.referWhen || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>${x.caution ? `<p class="small" style="margin-top:1.2mm"><b>Care note:</b> ${esc(x.caution)}</p>` : ""}</div></div>
        <div class="stack keep"><h3>${esc(x.flow.title)}</h3>${diag(x.flow, "short no-legend")}</div>
        <div class="cols-2" style="align-items:start"><div class="stack"><h4>Steps you can walk through together</h4><ol class="num-list">${x.steps.map((t) => `<li><span>${esc(t)}</span></li>`).join("")}</ol></div>
          <div class="stack"><h4>Practices to suggest</h4>${x.practices.map((p) => `<div class="box tint keep"><b>${esc(p.name)}</b><p class="small">${esc(p.how)}</p></div>`).join("")}</div></div></section>`;
    });
    D.extras.cases.forEach((c) => {
      const h = (HX.cases || {})[c.initials] || {};
      out += `<section class="pb sit"><div class="s-head"><div class="s-num">${esc(c.initials)}</div><div><span class="eyebrow">Case study</span><h2>${esc(c.title)}</h2><div class="s-meta"><span>${esc(c.who)}</span><span>Sessions ${c.sessions.join(", ")}</span></div></div><div></div></div>
        <div class="box tint"><span class="eyebrow">Presenting story</span><p>${esc(c.story)}</p></div>
        <div class="cols-2" style="align-items:start"><div class="stack"><h4>What may be going on underneath</h4>${c.lenses.map((l) => `<p class="small"><b>${esc(l.lens)}.</b> ${esc(l.insight)}</p>`).join("")}</div>
          <div class="stack"><h4>A possible plan</h4><ol class="num-list">${c.plan.map((p) => `<li><span>${esc(p)}</span></li>`).join("")}</ol></div></div>
        <div class="stack keep">${diag(c.journey, "short")}</div>
        <div class="box ed-tint keep"><h4>As their helper</h4><p class="small" style="margin-top:1mm"><b>Opening:</b> ${esc(h.openingLine || "")}</p><p class="small"><b>Listen for:</b> ${esc((h.listenFor || []).join("; "))}</p><p class="small"><b>Next step:</b> ${esc(h.nextStep || "")}</p>${c.caution ? `<p class="small"><b>Care note:</b> ${esc(c.caution)}</p>` : ""}</div></section>`;
    });
    out += `<section class="pb stack"><span class="eyebrow">Session companion</span><h2>What people may experience, session by session</h2>
      <table class="tbl"><thead><tr><th>S</th><th style="width:38mm">Topic</th><th>They may experience</th><th>How to support</th><th>Avoid</th></tr></thead><tbody>
      ${S.map((s) => { const h = gd(s.n).helper || {}; return `<tr><td class="n">${s.n}</td><td><b>${esc(s.topic)}</b></td><td>${esc(h.mayExperience || "")}</td><td>${esc((h.support || []).join(" "))}</td><td class="muted">${esc(h.avoid || "")}</td></tr>`; }).join("")}</tbody></table></section>`;
    const logPage = `<section class="pb stack"><span class="eyebrow">Template</span><h2>Care conversation log</h2><p class="small muted">Keep notes brief and factual, and only if your church’s policy requires them. Store them securely.</p>
      <div class="cols-2"><div class="field"><span>Person (initials)</span><i></i></div><div class="field"><span>Date</span><i></i></div></div>
      <h4>What they shared (in their words)</h4>${lines(5)}<h4>Feelings and needs I heard</h4>${lines(3)}<h4>What we did (listening, prayer, a practice, a session)</h4>${lines(3)}
      <h4>Any safety concern?</h4><p class="small">☐ No &nbsp;&nbsp; ☐ Yes: referred to / informed ____________________________</p><h4>Agreed next step</h4>${lines(2)}<h4>My own reflection after the conversation</h4>${lines(3)}</section>`;
    return out + logPage + logPage;
  }

  /* ================= EVALUATION PACK ================= */
  function radar(title) {
    const A = W.selfAssessment.domains, n = A.length, cx = 170, cy = 150, R = 110; let g = "";
    for (let r = 1; r <= 5; r++) { const pts = A.map((_, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return `${cx + (R * r / 5) * Math.cos(a)},${cy + (R * r / 5) * Math.sin(a)}`; }).join(" "); g += `<polygon points="${pts}" fill="${r % 2 ? "var(--surface-2)" : "#fff"}" stroke="var(--line)"/>`; }
    A.forEach((d, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a); g += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--line)"/>`; const lx = cx + (R + 22) * Math.cos(a), ly = cy + (R + 16) * Math.sin(a); g += `<text x="${lx}" y="${ly}" text-anchor="${Math.abs(Math.cos(a)) < 0.2 ? "middle" : Math.cos(a) > 0 ? "start" : "end"}" font-size="11" font-weight="700" fill="var(--fg)">${esc(d.short)}</text>`; });
    for (let r = 1; r <= 5; r++) g += `<text x="${cx + 3}" y="${cy - (R * r) / 5 + 3}" font-size="8" fill="var(--muted)">${r}</text>`;
    return `<div class="stack keep"><h3>${esc(title)}</h3><div style="display:grid;grid-template-columns:110mm 1fr;gap:6mm;align-items:center"><svg viewBox="0 0 340 300">${g}</svg>
      <div class="small stack"><p>Average each domain (add the four scores and divide by 4). Mark each average on its spoke and join the dots.</p>
        <p><span style="display:inline-block;width:10mm;border-top:0.8mm solid var(--accent);vertical-align:middle"></span> Before the course</p>
        <p><span style="display:inline-block;width:10mm;border-top:0.8mm dashed var(--warm);vertical-align:middle"></span> After the course</p>
        <p class="muted">The shape shows where you are growing and where you might want support.</p></div></div></div>`;
  }
  function selfAssess(label) {
    const A = W.selfAssessment;
    return `<section class="pb stack-lg"><div class="stack"><span class="eyebrow">${esc(label)}</span><h2>Soul health self-assessment</h2><p class="small muted">${esc(A.intro)}</p>
      <div class="cols-2"><div class="field"><span>Name</span><i></i></div><div class="field"><span>Date</span><i></i></div></div></div>
      ${A.domains.map((d) => `<table class="rate keep"><thead><tr><th>${esc(d.name)}</th><th style="text-align:right">1 ··· 5</th></tr></thead><tbody>${d.items.map((it) => `<tr><td>${esc(it)}</td><td class="c">${circles(5)}</td></tr>`).join("")}
        <tr><td style="text-align:right;font-weight:700">Domain total ÷ 4 =</td><td class="c"><span class="blank" style="min-width:16mm"></span></td></tr></tbody></table>`).join("")}</section>`;
  }
  function pick(pool, k) { if (pool.length <= k) return pool; const out = []; const step = pool.length / k; for (let i = 0; i < k; i++) out.push(pool[Math.floor(i * step)]); return out; }
  const tests = (() => {
    const pool = (filter) => S.filter(filter).flatMap((s) => s.quiz.map((q, i) => Object.assign({ n: s.n, qi: i }, q)));
    const rot = (arr, r) => arr.map((q, i) => (i % 3 === r ? q : null)).filter(Boolean);
    return [
      { id: "A", title: "Volume 1 test: The Gospel of Union", qs: pick(rot(pool((s) => s.vol === "v1"), 1), 20) },
      { id: "B", title: "Volume 2 test: Christian Fish in Greek Soup", qs: pool((s) => s.vol === "v2") },
      { id: "C", title: "Volume 3 test: Soul Health", qs: pick(rot(pool((s) => s.vol === "v3"), 1), 25) },
      { id: "D", title: "Final review: the whole series", qs: pick(rot(pool(() => true), 2), 30) },
      { id: "E", title: "New creation study", qs: D.study.quiz },
    ];
  })();
  function testPage(t) {
    return `<section class="pb stack"><span class="eyebrow">Knowledge check ${t.id}</span><h2>${esc(t.title)}</h2>
      <div class="cols-2"><div class="field"><span>Name</span><i></i></div><div class="field"><span>Score</span><i></i><span>/ ${t.qs.length}</span></div></div>
      <p class="small muted">Circle one answer for each question. Answers are in the key at the back of this pack.</p>
      <div class="stack">${quizBlock(t.qs)}</div></section>`;
  }
  function evaluation() {
    let out = cover() + `<section class="stack-lg"><div class="stack"><span class="eyebrow">Using this pack</span><h2>Evaluation that serves growth</h2>
      <p>Evaluation in this course is not about passing or failing. It helps learners notice what they have understood and how they are growing, and it helps presenters improve how they lead. Use whichever parts fit your setting.</p></div>
      <table class="tbl"><thead><tr><th>Tool</th><th>Who</th><th>When</th><th>Purpose</th></tr></thead><tbody>
        <tr><td><b>Self-assessment and radar</b></td><td>Learners</td><td>First and last meeting</td><td>See personal growth across six domains</td></tr>
        <tr><td><b>Knowledge checks A–E</b></td><td>Learners</td><td>End of each volume and of the course</td><td>Check understanding of key ideas</td></tr>
        <tr><td><b>‘I can’ rubric</b></td><td>Learners, with helpers</td><td>End of each chapter</td><td>Reflect on skills and understanding</td></tr>
        <tr><td><b>Practice log</b></td><td>Learners</td><td>Weekly</td><td>Build life-giving habits</td></tr>
        <tr><td><b>Feedback forms</b></td><td>Learners</td><td>After sessions and at the end</td><td>Improve the course</td></tr>
        <tr><td><b>Observation rubric</b></td><td>Presenters and trainers</td><td>Any meeting</td><td>Develop presenters</td></tr>
        <tr><td><b>Certificate</b></td><td>Organisers</td><td>Completion</td><td>Celebrate the journey</td></tr></tbody></table>
      <p class="small muted">${esc(D.extras.careNote)}</p></section>`;
    out += selfAssess("Before the course") + `<section class="pb stack-lg">${radar("Your soul health profile")}
      <div class="stack keep"><h3>Growth summary</h3><table class="tbl"><thead><tr><th>Domain</th><th>Before</th><th>After</th><th>Change</th><th>What helped?</th></tr></thead><tbody>
        ${W.selfAssessment.domains.map((d) => `<tr><td><b>${esc(d.name)}</b></td><td style="height:9mm"></td><td></td><td></td><td style="width:60mm"></td></tr>`).join("")}</tbody></table></div></section>`;
    tests.forEach((t) => { out += testPage(t); });
    D.volumes.forEach((v) => v.chapters.forEach((c) => {
      out += `<section class="${c.id === "c0" ? "pb " : ""}stack keep" style="margin-top:5mm"><span class="eyebrow">${esc(v.short)} · ‘I can’ rubric</span><h3>${esc(c.name)}</h3>
        <table class="rate"><thead><tr><th>Statement</th><th style="text-align:right">1 not yet · 4 confidently</th></tr></thead><tbody>
        ${c.sessions.flatMap((n) => (gd(n).selfCheck || []).slice(0, 2).map((x) => `<tr><td><span class="muted">S${n}</span> ${esc(x)}</td><td class="c">${circles(4)}</td></tr>`)).join("")}</tbody></table></section>`;
    }));
    out += `<section class="pb stack"><span class="eyebrow">Practice log</span><h2>Four-week practice tracker</h2><p class="small muted">Write the practices you are trying from the sessions, then tick the days you practise them. Notice what changes.</p>
      ${[1, 2, 3, 4].map((wk) => `<table class="track keep" style="margin-bottom:3mm"><thead><tr><th style="width:70mm">Week ${wk}: practice</th>${["M", "T", "W", "T", "F", "S", "S"].map((d) => `<th>${d}</th>`).join("")}<th style="width:40mm">What I noticed</th></tr></thead><tbody>${'<tr><td style="height:8mm"></td>' + '<td class="box-cell"></td>'.repeat(7) + "<td></td></tr>"}${('<tr><td style="height:8mm"></td>' + '<td class="box-cell"></td>'.repeat(7) + "<td></td></tr>").repeat(2)}</tbody></table>`).join("")}</section>`;
    out += selfAssess("After the course");
    const F = W.feedback;
    const likert = (items) => `<table class="rate"><thead><tr><th></th><th style="text-align:right">Strongly disagree · Strongly agree</th></tr></thead><tbody>${items.map((x) => `<tr><td>${esc(x)}</td><td class="c">${circles(5)}</td></tr>`).join("")}</tbody></table>`;
    out += `<section class="pb stack"><span class="eyebrow">Feedback</span><h2>Session feedback</h2><div class="cols-2"><div class="field"><span>Session</span><i></i></div><div class="field"><span>Date</span><i></i></div></div>${likert(F.session)}
      <h4>One thing I’m taking away</h4>${lines(3)}<h4>A question I still have</h4>${lines(3)}</section>
      <section class="pb stack"><span class="eyebrow">Feedback</span><h2>Course evaluation</h2>${likert(F.course)}${F.open.map((q) => `<h4>${esc(q)}</h4>${lines(3)}`).join("")}</section>`;
    const R = W.rubric;
    out += `<section class="pb stack"><span class="eyebrow">For presenters and trainers</span><h2>${esc(R.title)}</h2><div class="cols-2"><div class="field"><span>Presenter</span><i></i></div><div class="field"><span>Session / date</span><i></i></div></div>
      <table class="tbl"><thead><tr><th>Criterion</th>${R.levels.map((l, i) => `<th>${i + 1} · ${esc(l)}</th>`).join("")}</tr></thead><tbody>${R.criteria.map((c) => `<tr><td><b>${esc(c.name)}</b><br>${circles(4)}</td>${c.desc.map((d) => `<td>${esc(d)}</td>`).join("")}</tr>`).join("")}</tbody></table>
      <h4>Strengths observed</h4>${lines(3)}<h4>One area to grow</h4>${lines(3)}<h4>Presenter’s self-reflection: what did I notice in myself?</h4>${lines(3)}</section>`;
    out += `<section class="pb stack"><span class="eyebrow">Answers</span><h2>Answer keys</h2><div class="cols-2">${tests.map((t) => `<div class="box keep"><h4>${t.id} · ${esc(t.title)}</h4><div class="akey">${t.qs.map((q, i) => `<span>${i + 1}. <b>${ABCD[q.answer]}</b>${q.n ? ` <i>S${q.n}</i>` : ""}</span>`).join("")}</div></div>`).join("")}</div></section>`;
    out += `<section class="cert"><div class="cert-inner"><div style="margin:0 auto;width:40mm">${coverArt().replace("xMidYMid slice", "xMidYMid meet").replace('viewBox="0 0 210 297"', 'viewBox="70 70 130 130"')}</div>
      <span class="eyebrow">Certificate of completion</span><h1>The Gospel and Soul Health</h1><p>This certifies that</p><div class="name"></div>
      <p>has completed the study of Dr Bruce Wauchope’s 59-session series,<br>exploring the love of the Father, Son and Spirit and the healing of the soul.</p>
      <p style="font-style:italic;color:var(--muted)">“…that the love with which you have loved me may be in them, and I in them.” John 17:26</p>
      <div class="sig"><div><i></i>Presenter</div><div><i></i>Date</div></div></div></section>`;
    return out;
  }

  const BUILD = { learner, presenter, helper, evaluation };
  document.documentElement.setAttribute("data-ed", ED);
  document.body.innerHTML = BUILD[ED]();
  window.__READY = true;
})();
