// Render the four print editions to PDF with headless Chromium.
// Usage: python3 build.py && node tools/build_pdfs.js [edition ...] [--palette=dawn]
const fs = require("fs");
const path = require("path");
const QRCode = require("qrcode");
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "workbooks");
const TMP = path.join(ROOT, "dist", "print");
const args = process.argv.slice(2);
const palette = (args.find((a) => a.startsWith("--palette=")) || "--palette=dawn").split("=")[1];
const editions = args.filter((a) => !a.startsWith("--"));
const ALL = ["presenter", "helper", "learner", "evaluation"];
const FILES = { presenter: "Presenter-Guide", helper: "Helper-Guide", learner: "Learner-Workbook", evaluation: "Evaluation-Pack" };
const PLAYLIST = "https://www.youtube.com/playlist?list=PLlnEa82K_VxRy2zCSJf9dTm-mfIArp4rX";

async function qrSvg(url) {
  const svg = await QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#1d2733", light: "#ffffff00" } });
  return svg.replace(/<\?xml[^>]*>/, "");
}

(async () => {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, "dist", "soul-data.json"), "utf8"));
  const guide = { sessions: {}, helper: JSON.parse(fs.readFileSync(path.join(ROOT, "data", "guide", "helper.json"), "utf8")), workbook: JSON.parse(fs.readFileSync(path.join(ROOT, "data", "guide", "workbook.json"), "utf8")) };
  for (let n = 1; n <= 59; n++) guide.sessions[n] = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "guide", `session-${String(n).padStart(2, "0")}.json`), "utf8"));
  const qr = { playlist: await qrSvg(PLAYLIST) };
  for (const s of data.sessions) qr["s" + s.n] = await qrSvg("https://www.youtube.com/watch?v=" + s.videoId);

  fs.mkdirSync(TMP, { recursive: true });
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const ed of editions.length ? editions : ALL) {
    const title = guide.workbook.editions[ed].title;
    const pageCss = `@page { size: A4; margin: 15mm 15mm 17mm;
        @bottom-left { content: "Gospel & Soul Health · ${title}"; font-family: "Nunito Sans", sans-serif; font-size: 7pt; color: #8a93a3; }
        @bottom-right { content: counter(page); font-family: "Nunito Sans", sans-serif; font-size: 7.5pt; font-weight: 700; color: #8a93a3; } }
      @page cover { margin: 0; @bottom-left { content: none; } @bottom-right { content: none; } }`;
    const html = `<!doctype html><html lang="en" data-palette="${palette}"><head><meta charset="utf-8"><title>Gospel and Soul Health: ${title}</title>
      <link rel="stylesheet" href="../../src/styles.css"><link rel="stylesheet" href="../../print/print.css"><style>${pageCss}</style></head><body>
      <script>window.SOUL=${JSON.stringify(data)};window.GUIDE=${JSON.stringify(guide)};window.QR=${JSON.stringify(qr)};window.EDITION=${JSON.stringify(ed)};</script>
      <script src="../../src/diagram.js"></script><script src="../../print/print.js"></script></body></html>`;
    const file = path.join(TMP, `${ed}.html`);
    fs.writeFileSync(file, html);
    const page = await browser.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push(e.message));
    await page.goto("file://" + file, { waitUntil: "load" });
    await page.waitForFunction(() => window.__READY === true, null, { timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    if (errs.length) { console.error(ed, "errors:", errs); process.exitCode = 1; }
    const pdf = path.join(OUT, `Gospel-and-Soul-Health-${FILES[ed]}.pdf`);
    await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
    // Render the cover alone and swap it in: long documents can otherwise shrink the margin-free first page.
    await page.evaluate(() => { [...document.body.children].forEach((el) => { if (!el.classList.contains("cover")) el.remove(); }); });
    const coverPdf = path.join(TMP, `${ed}-cover.pdf`);
    await page.pdf({ path: coverPdf, preferCSSPageSize: true, printBackground: true });
    execFileSync("python3", [path.join(__dirname, "replace_cover.py"), pdf, coverPdf]);
    console.log(`${ed}: ${path.relative(ROOT, pdf)} (${Math.round(fs.statSync(pdf).size / 1024)} KB)`);
    await page.close();
  }
  await browser.close();
})();
