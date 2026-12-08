// Split a keyframe sheet (NP figures in a row on a green screen) into transparent webps at one shared scale (frame 0 = 320 px tall).
// Figures are found as connected shapes (each keeps its own weapon even where it overlaps a neighbour's columns);
// if two figures touch, they are separated by their feet (largest gaps between foot runs) and cut at the emptiest column.
// Prints per-frame meta: [footAnchorX, heightRatio, baselineOffset].   usage: [NP=4] node keysheet.js <sheetDir> <outDir> [ids...]
const puppeteer = require('puppeteer-core'), fs = require('fs'), path = require('path');
const NP = +(process.env.NP || 3);
(async () => {
  const src = process.argv[2], out = process.argv[3], only = process.argv.slice(4);
  const b = await puppeteer.launch({ executablePath: (process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: 'new' });
  const p = await b.newPage(); await p.goto('about:blank');
  const meta = {}, warn = [];
  for(const f of fs.readdirSync(src).filter(f => f.endsWith('.png') && (!only.length || only.includes(f.slice(0, -4))))){
    const id = f.slice(0, -4), data = 'data:image/png;base64,' + fs.readFileSync(path.join(src, f)).toString('base64');
    const r = await p.evaluate(async (data, NP) => {
      const im = new Image(); im.src = data; await im.decode();
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height), a = d.data, W = c.width, H = c.height;
      for(let i = 0; i < a.length; i += 4){
        const R = a[i], G = a[i+1], B = a[i+2], k = G - Math.max(R, B);
        const al = 1 - Math.min(1, Math.max(0, (k - 30) / 90));
        if(al < 1) a[i+1] = Math.min(G, Math.max(R, B) + 10);
        a[i+3] = Math.round(al * 255);
      }
      // connected shapes
      const lab = new Int32Array(W*H), comp = [null]; let n = 0;
      for(let q = 0; q < W*H; q++){
        if(lab[q] || a[q*4+3] <= 40) continue;
        n++; const st = [q]; lab[q] = n; let cnt = 0, sx = 0, x0 = W, x1 = 0;
        while(st.length){ const v = st.pop(); cnt++; const vx = v % W, vy = (v / W) | 0; sx += vx; if(vx < x0) x0 = vx; if(vx > x1) x1 = vx;
          for(let oy = -1; oy <= 1; oy++) for(let ox = -1; ox <= 1; ox++){ const nx = vx+ox, ny = vy+oy; if(nx<0||ny<0||nx>=W||ny>=H) continue; const u = ny*W+nx; if(!lab[u] && a[u*4+3] > 40){ lab[u] = n; st.push(u); } } }
        comp.push({n:cnt, cx:sx/cnt, x0, x1});
      }
      const big = Math.max(...comp.slice(1).map(o => o.n));
      let figs = comp.map((o, i) => i && o.n >= big*0.25 ? i : 0).filter(Boolean).sort((u, v) => comp[u].cx - comp[v].cx);
      const owner = new Int32Array(n + 1).fill(-1); let note = '';
      if(figs.length === NP){
        figs.forEach((L, i) => owner[L] = i);
        for(let L = 1; L <= n; L++) if(owner[L] < 0){ // small pieces go to the figure they overlap, else the nearest
          let bi = 0, bd = 1e9; figs.forEach((F, i) => { const o = comp[F], dd = comp[L].cx < o.x0 ? o.x0 - comp[L].cx : comp[L].cx > o.x1 ? comp[L].cx - o.x1 : 0; if(dd < bd){ bd = dd; bi = i; } });
          owner[L] = comp[L].n < big*0.003 && bd > 30 ? -2 : bi;
        }
      } else {
        // touching figures: feet runs on the bottom band, the NP-1 widest gaps separate figures
        note = 'feet';
        const col = new Int32Array(W); for(let q = 0; q < W*H; q++) if(a[q*4+3] > 60) col[q % W]++;
        let by = 0; for(let py = H-1; py >= 0 && !by; py--) for(let px = 0; px < W; px++) if(a[(py*W+px)*4+3] > 60){ by = py; break; }
        const band = new Int32Array(W); for(let py = Math.max(0, by - (H*0.1|0)); py <= by; py++) for(let px = 0; px < W; px++) if(a[(py*W+px)*4+3] > 60) band[px]++;
        const runs = []; let f0 = -1; for(let px = 0; px <= W; px++){ const on = px < W && band[px] > 0; if(on && f0 < 0) f0 = px; if(!on && f0 >= 0){ runs.push([f0, px-1]); f0 = -1; } }
        const gaps = runs.slice(1).map((r, i) => ({i, g:r[0] - runs[i][1]})).sort((u, v) => v.g - u.g).slice(0, NP-1).sort((u, v) => u.i - v.i);
        const cuts = gaps.map(({i}) => { let bc = runs[i][1], bv = 1e9; for(let px = runs[i][1]; px <= runs[i+1][0]; px++) if(col[px] < bv){ bv = col[px]; bc = px; } return bc; });
        const ed = [-1, ...cuts, W];
        // each pixel belongs to the column range it is in; then keep only the main shape of each range
        const own = new Int8Array(W*H).fill(-1);
        for(let i = 0; i < NP; i++){
          const l = ed[i] + 1, rr = ed[i+1]; const sub = new Int32Array(W*H); const sizes = [0]; let m = 0;
          for(let py = 0; py < H; py++) for(let px = l; px < rr; px++){ const q = py*W+px; if(sub[q] || a[q*4+3] <= 40) continue;
            m++; const st = [q]; sub[q] = m; let cnt = 0;
            while(st.length){ const v = st.pop(); cnt++; const vx = v % W, vy = (v / W) | 0;
              for(let oy = -1; oy <= 1; oy++) for(let ox = -1; ox <= 1; ox++){ const nx = vx+ox, ny = vy+oy; if(nx<l||ny<0||nx>=rr||ny>=H) continue; const u = ny*W+nx; if(!sub[u] && a[u*4+3] > 40){ sub[u] = m; st.push(u); } } }
            sizes.push(cnt); }
          const mx = Math.max(...sizes);
          for(let py = 0; py < H; py++) for(let px = l; px < rr; px++){ const q = py*W+px; if(sub[q] && sizes[sub[q]] >= mx*0.12) own[q] = i; }
        }
        for(let q = 0; q < W*H; q++) lab[q] = own[q] + 1;          // reuse lab as owner+1
        for(let i = 0; i <= NP; i++) owner[i] = i - 1;
        figs = Array.from({length:NP}, (_, i) => i + 1);
      }
      // render each figure from its own pixels only
      const res = [], box = [];
      for(let i = 0; i < NP; i++){
        let x0 = W, y0 = H, x1 = 0, y1 = 0;
        const m = new Uint8ClampedArray(a.length);
        for(let q = 0; q < W*H; q++){ const L = lab[q]; if(!L || owner[L] !== i) continue; const j = q*4; m[j] = a[j]; m[j+1] = a[j+1]; m[j+2] = a[j+2]; m[j+3] = a[j+3];
          if(a[j+3] > 60){ const px = q % W, py = (q / W) | 0; if(px < x0) x0 = px; if(px > x1) x1 = px; if(py < y0) y0 = py; if(py > y1) y1 = py; } }
        const fy = Math.round(y1 - (y1 - y0) * 0.06); let fl = W, fr = 0;
        for(let py = fy; py <= y1; py++) for(let px = x0; px <= x1; px++) if(m[(py*W + px)*4 + 3] > 120){ if(px < fl) fl = px; if(px > fr) fr = px; }
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').putImageData(new ImageData(m, W, H), 0, 0);
        box.push({cv, x0, x1, y0, y1, foot:(fl + fr)/2});
      }
      const ih = box[0].y1 - box[0].y0 + 1, k = 320 / ih;
      for(const B of box){
        const bw = B.x1 - B.x0 + 1, bh = B.y1 - B.y0 + 1, TW = Math.round(bw*k), TH = Math.round(bh*k);
        const o = document.createElement('canvas'); o.width = TW; o.height = TH;
        const ox = o.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(B.cv, B.x0, B.y0, bw, bh, 0, 0, TW, TH);
        res.push({url: o.toDataURL('image/webp', 0.88), m: [+((B.foot - B.x0)/bw).toFixed(3), +(bh/ih).toFixed(3), +((B.y1 - box[0].y1)/ih).toFixed(3)]});
      }
      return {res, n: figs.length, note};
    }, data, NP);
    if(r.note) warn.push(id + ':' + r.note);
    const names = NP === 3 ? [id, id + '_w', id + '_h'] : r.res.map((_, j) => id + '_k' + j);
    r.res.forEach((q, j) => fs.writeFileSync(path.join(out, names[j] + '.webp'), Buffer.from(q.url.split(',')[1], 'base64')));
    meta[id] = r.res.map(q => q.m);
  }
  console.log(JSON.stringify(meta));
  if(warn.length) console.error('WARN', warn.join(' '));
  await b.close();
})();
