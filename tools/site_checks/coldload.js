// Cold first visit on a slow phone (4x CPU, 1.6 Mb/s, 150 ms), served gzipped like GitHub Pages.
// Reports when the wordmark/loading screen lifts, and where main-thread time went before that.
const serve = require('/home/claude/zaleschoenborn/pickathon-app/tests/lib/serve.js');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => { const ROOT = process.argv[2]; const [srv, base] = await serve(ROOT);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); const runs = [];
  for (let k = 0; k < (+process.argv[3] || 2); k++) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    const p = await ctx.newPage(); await p.route('**/*', r => /127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort());
    const c = await ctx.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await c.send('Network.enable');
    await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
    let bytes = 0; c.on('Network.loadingFinished', e => bytes += e.encodedDataLength);
    const t0 = Date.now(); p.goto(base + '#/').catch(() => {});
    let ready = 0, fp = 0; for (let i = 0; i < 400; i++) { await p.waitForTimeout(100); const s = await p.evaluate(() => ({ sp: !!document.getElementById('pk-splash'), hero: !!document.querySelector('#root section'), fp: (performance.getEntriesByType('paint')[0] || {}).startTime || 0 })).catch(() => null);
      if (s && s.fp && !fp) fp = s.fp; if (s && !s.sp && s.hero) { ready = Date.now() - t0; break; } }
    const nav = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; const d = performance.getEntriesByType('resource').find(r => /data\.rt\.json/.test(r.name)); return { html: Math.round(n.responseEnd), dcl: Math.round(n.domContentLoadedEventEnd), dataEnd: d ? Math.round(d.responseEnd) : 0 }; });
    runs.push({ firstPaint: Math.round(fp), htmlDownloaded: nav.html, pageCodeRun: nav.dcl, dataIn: nav.dataEnd, pageShown: ready, kb: Math.round(bytes / 1024) }); await ctx.close(); }
  console.log(JSON.stringify(runs)); await b.close(); srv.close(); })();
