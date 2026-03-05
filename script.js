/* ================================================
   EZRA TANJONAIKO — Portfolio Performance Marketing
   script.js
   ================================================ */

// ─── SIDEBAR DOTS ───
const secs = ['hero','about','campaigns','analytics','tracking','experience','gads-analysis','renovation','funnel','amazon','contact'];
const dots = document.querySelectorAll('.sdot');
dots.forEach((d, i) => d.addEventListener('click', () => document.getElementById(secs[i])?.scrollIntoView({ behavior: 'smooth' })));
window.addEventListener('scroll', () => {
  let cur = 0;
  secs.forEach((id, i) => {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top < window.innerHeight * .55) cur = i;
  });
  dots.forEach((d, i) => d.classList.toggle('active', i === cur));
}, { passive: true });

// ─── COUNT UP ───
function countUp(el, target, suffix = '', dur = 1100) {
  let s = 0, step = target / (dur / 16);
  const t = setInterval(() => {
    s = Math.min(s + step, target);
    el.textContent = Math.floor(s).toLocaleString('fr-FR') + suffix;
    if (s >= target) clearInterval(t);
  }, 16);
}

// ─── INTERSECTION OBSERVER ───
const io = new IntersectionObserver(e => e.forEach(x => {
  if (x.isIntersecting) x.target.classList.add('visible');
}), { threshold: .08, rootMargin: '0px 0px -30px 0px' });
document.querySelectorAll('.fact-card,.exp-card,.f-stage,.ga-card').forEach((el, i) => {
  el.style.transitionDelay = (i * .07) + 's';
  io.observe(el);
});

const once = (el, cb, thr = .15) => {
  const o = new IntersectionObserver(e => {
    if (e[0].isIntersecting) { cb(); o.disconnect(); }
  }, { threshold: thr });
  if (el) o.observe(el);
};

// ─── HERO COUNTERS ───
once(document.querySelector('.hero-right'), () => {
  document.querySelectorAll('.hero-right [data-target]').forEach(el => countUp(el, +el.dataset.target));
}, .2);

// ─── ABOUT COUNTERS ───
once(document.querySelector('.facts-grid'), () => {
  document.querySelectorAll('.facts-grid [data-target]').forEach(el => countUp(el, +el.dataset.target));
}, .1);

// ─── GOOGLE ADS KPI COUNTERS ───
once(document.getElementById('kpi-clicks'), () => {
  countUp(document.getElementById('kpi-clicks'), 13744);
  countUp(document.getElementById('kpi-imp'), 438900);
  countUp(document.getElementById('kpi-conv'), 876);
}, .1);

// ─── VOLUUM COUNTERS ───
once(document.querySelector('.voluum-shell'), () => {
  countUp(document.getElementById('v-visits'), 110180);
  countUp(document.getElementById('v-clicks'), 15480);
  countUp(document.getElementById('v-conv'), 2140);
  const vr = document.getElementById('v-rev');
  if (vr) {
    let s = 0, t = 21400, step = t / 68;
    const i = setInterval(() => {
      s = Math.min(s + step, t);
      vr.textContent = Math.floor(s).toLocaleString('fr-FR') + ' €';
      if (s >= t) clearInterval(i);
    }, 16);
  }
}, .1);


// ─── REALISTIC CAMPAIGN DATA ───
// 31 jours de mai — histoire : démarrage progressif, pause budget J8-9,
// refonte des créas J14 → pic, creux week-end, Smart Bidding J22 → records
const clicks = [
  320, 348, 365, 380, 395, 412, 428,   // J1-7 : montée régulière
  95, 112,                               // J8-9 : PAUSE BUDGET → chute brutale
  310, 368, 390, 415,                   // J10-13 : récupération lente
  502, 548, 575, 560,                   // J14-17 : REFONTE CRÉAS → pic
  310, 320,                             // J18-19 : creux week-end
  490, 530, 558,                        // J20-22 : remontée
  620, 658, 672,                        // J23-25 : SMART BID → nouveaux records
  380, 395,                             // J26-27 : week-end
  670, 695, 710, 720, 730              // J28-31 : record maintenu
];

const convRate = [.065,.067,.068,.069,.070,.071,.072,.04,.042,.060,.065,.068,.071,.085,.090,.092,.089,.050,.052,.088,.092,.095,.100,.105,.108,.060,.062,.112,.115,.118,.120];
const convs = clicks.map((c, i) => Math.round(c * convRate[i]));
const cpc = [0.52,0.51,0.50,0.50,0.49,0.48,0.48,0.55,0.54,0.50,0.49,0.48,0.47,0.45,0.44,0.44,0.45,0.48,0.48,0.43,0.42,0.41,0.38,0.38,0.37,0.40,0.40,0.36,0.35,0.35,0.34];
const cost = clicks.map((c, i) => +(c * cpc[i]).toFixed(0));

// GA4 — sessions corrélées + taux de rebond
const sessions = [1050,1120,1180,1230,1280,1340,1400,310,360,1020,1200,1270,1350,1650,1800,1880,1830,1020,1050,1600,1750,1820,2050,2160,2200,1250,1290,2210,2280,2320,2360];
const bounceRate = [44,43,42,41,41,40,40,52,51,42,41,40,39,36,35,35,36,42,42,36,35,34,32,31,31,38,37,30,30,29,29];

// Voluum — conversions & revenus affiliation
const vConv = [68,74,78,82,88,94,100,22,26,78,92,98,106,136,148,154,148,64,68,142,156,162,188,198,204,112,118,208,218,224,230];
const vRev = vConv.map((c, i) => Math.round(c * (9.5 + Math.sin(i * .3))));
const vCost = clicks.map((c, i) => Math.round(c * cpc[i] * .6));

// ─── NORMALISATION SVG ───
function normPts(arr, W, H, pad) {
  const mn = Math.min(...arr), mx = Math.max(...arr), r = mx - mn || 1, n = arr.length;
  return arr.map((v, i) => ({
    x: i / (n - 1) * W,
    y: H - pad - (v - mn) / r * (H - pad * 2)
  }));
}

// ─── GRAPHIQUE PRINCIPAL GOOGLE ADS ───
function drawMainChart() {
  const svg = document.getElementById('main-chart'); if (!svg) return;
  const W = 980, H = 200, pad = 12, n = clicks.length;

  const costMax = Math.max(...cost);
  let bars = '';
  cost.forEach((v, i) => {
    const x = i / n * W, bw = W / n * .65;
    const bh = (v / costMax) * (H - pad * 2);
    bars += `<rect x="${(x + W / n * .175).toFixed(1)}" y="${(H - pad - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="1" fill="rgba(251,188,4,0.22)"/>`;
  });
  document.getElementById('cost-bars').innerHTML = bars;

  const pts = normPts(clicks, W, H, pad);
  let lp = 'M' + pts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' L');
  let ap = lp + ` L${W},${H - pad} L0,${H - pad} Z`;
  document.getElementById('click-line').setAttribute('d', lp);
  document.getElementById('click-area').setAttribute('d', ap);

  const cpts = normPts(convs, W, H, pad);
  let cp = 'M' + cpts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' L');
  document.getElementById('conv-line').setAttribute('d', cp);

  const revealLine = (id, delay = 0) => {
    const el = document.getElementById(id); if (!el) return;
    const len = 4000;
    el.style.strokeDasharray = len; el.style.strokeDashoffset = len; el.style.opacity = '1';
    setTimeout(() => { el.style.transition = `stroke-dashoffset 2.2s ease`; el.style.strokeDashoffset = 0; }, delay);
  };

  once(svg, () => {
    document.getElementById('cost-bars').style.opacity = '1';
    document.getElementById('click-area').style.opacity = '1';
    setTimeout(() => { revealLine('click-line', 100); revealLine('conv-line', 400); }, 80);
    setTimeout(() => { document.getElementById('chart-annotations').style.opacity = '1'; }, 1200);
  }, .1);
}

// ─── GRAPHIQUE GA4 SESSIONS ───
function drawSessionsChart() {
  const svg = document.getElementById('sessions-chart'); if (!svg) return;
  const W = 400, H = 110, pad = 10;

  const spts = normPts(sessions, W, H, pad);
  let sl = 'M' + spts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' L');
  let sa = sl + ` L${W},${H - pad} L0,${H - pad} Z`;
  document.getElementById('sess-line').setAttribute('d', sl);
  document.getElementById('sess-area').setAttribute('d', sa);

  const rpts = normPts(bounceRate, W, H, pad);
  let rl = 'M' + rpts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' L');
  let ra = rl + ` L${W},${H - pad} L0,${H - pad} Z`;
  document.getElementById('rb-line').setAttribute('d', rl);
  document.getElementById('rb-area').setAttribute('d', ra);

  const revealLine = (id, delay = 0) => {
    const el = document.getElementById(id); if (!el) return;
    const len = 3000;
    el.style.strokeDasharray = len; el.style.strokeDashoffset = len; el.style.opacity = '1';
    setTimeout(() => { el.style.transition = 'stroke-dashoffset 1.8s ease'; el.style.strokeDashoffset = 0; }, delay);
  };
  once(svg, () => {
    ['sess-area','rb-area'].forEach(id => { const el = document.getElementById(id); if (el) el.style.opacity = '1'; });
    revealLine('sess-line', 50);
    revealLine('rb-line', 300);
  }, .1);
}

// ─── GRAPHIQUE VOLUUM ───
function drawVoluumChart() {
  const svg = document.getElementById('voluum-chart'); if (!svg) return;
  const W = 980, H = 130, pad = 10;

  const cmax = Math.max(...vCost);
  let bars = '';
  vCost.forEach((v, i) => {
    const x = i / vCost.length * W, bw = W / vCost.length * .6;
    const bh = (v / cmax) * (H - pad * 2);
    bars += `<rect x="${(x + W / vCost.length * .2).toFixed(1)}" y="${(H - pad - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="0" fill="rgba(255,71,87,0.18)"/>`;
  });
  document.getElementById('v-cost-bars').innerHTML = bars;

  const rpts = normPts(vRev, W, H, pad);
  let rl = 'M' + rpts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' L');
  document.getElementById('v-rev-line').setAttribute('d', rl);

  const cpts = normPts(vConv, W, H, pad);
  let cl = 'M' + cpts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' L');
  document.getElementById('v-conv-line').setAttribute('d', cl);

  const revealLine = (id, delay = 0) => {
    const el = document.getElementById(id); if (!el) return;
    const len = 4000;
    el.style.strokeDasharray = len; el.style.strokeDashoffset = len; el.style.opacity = '1';
    setTimeout(() => { el.style.transition = 'stroke-dashoffset 2.2s ease'; el.style.strokeDashoffset = 0; }, delay);
  };

  once(svg, () => {
    document.getElementById('v-cost-bars').style.opacity = '1';
    revealLine('v-rev-line', 80);
    revealLine('v-conv-line', 300);
    setTimeout(() => { document.getElementById('v-annotations').style.opacity = '1'; }, 1200);
  }, .1);
}

// ─── SPARKLINES TABLEAU ───
function drawSparkline(id, data, color = '#34a853') {
  const svg = document.getElementById(id); if (!svg) return;
  const W = 60, H = 24, pad = 2;
  const mn = Math.min(...data), mx = Math.max(...data), r = mx - mn || 1, n = data.length;
  const pts = data.map((v, i) => ({ x: i / (n - 1) * W, y: H - pad - (v - mn) / r * (H - pad * 2) }));
  const path = 'M' + pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L');
  svg.innerHTML = `<path d="${path}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/>
  <circle cx="${pts[pts.length - 1].x}" cy="${pts[pts.length - 1].y}" r="2.5" fill="${color}"/>`;
}

// Données hebdomadaires sparklines (8 semaines)
drawSparkline('sp1', [18,24,22,28,15,32,36,42], '#34a853');  // Mobilité : creux puis forte hausse
drawSparkline('sp2', [22,20,18,24,21,19,22,24], '#fbbc04');  // Finance : relativement stable
drawSparkline('sp3', [15,19,22,18,25,28,24,30], '#4285f4');  // Cashback : croissance progressive
drawSparkline('sp4', [28,24,18,12,8,10,9,8],    '#ea4335');  // Retargeting : déclin
drawSparkline('sp5', [12,14,16,18,22,24,28,32], '#34a853');  // Brand : montée régulière

// ─── BARRES ANALYTIQUES & FUNNEL ───
once(document.querySelector('.analytics-grid'), () => {
  document.querySelectorAll('.conv-fill').forEach(b => b.style.width = b.dataset.w + '%');
  document.querySelectorAll('.geo-bar-fill').forEach(b => b.style.width = b.dataset.w + '%');
}, .1);


// ─── AMAZON SEA CHART ───
function drawAmazonChart() {
  const svg = document.getElementById('amz-chart'); if (!svg) return;
  const W = 620, H = 160, pad = 10;

  // 12 semaines — données réalistes FR/DE/UK
  // FR: forte progression, pic S8, légère baisse S9-10, reprise après optimisation
  const frWeekly = [3200, 3850, 4100, 3600, 4500, 4800, 4200, 5400, 4100, 3900, 4800, 5200];
  // DE: démarrage moyen, plateau, dip S6-7, amélioration post-optimisation
  const deWeekly = [2800, 3100, 3400, 3200, 3600, 2900, 2700, 3500, 3800, 3600, 3900, 4100];
  // UK: déclin progressif, très faible après S7
  const ukWeekly = [1200, 1050, 980, 850, 720, 620, 480, 390, 280, 240, 220, 210];

  function normPtsLocal(arr) {
    const mn = Math.min(...arr), mx = Math.max(...arr), r = mx - mn || 1, n = arr.length;
    return arr.map((v, i) => ({
      x: i / (n - 1) * W,
      y: H - pad - (v - mn) / r * (H - pad * 2)
    }));
  }

  const frPts = normPtsLocal(frWeekly);
  let frL = 'M' + frPts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' L');
  let frA = frL + ' L' + W + ',' + (H - pad) + ' L0,' + (H - pad) + ' Z';
  document.getElementById('amz-fr-line').setAttribute('d', frL);
  document.getElementById('amz-fr-area').setAttribute('d', frA);

  const dePts = normPtsLocal(deWeekly);
  let deL = 'M' + dePts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' L');
  document.getElementById('amz-de-line').setAttribute('d', deL);

  const ukPts = normPtsLocal(ukWeekly);
  let ukL = 'M' + ukPts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' L');
  document.getElementById('amz-uk-line').setAttribute('d', ukL);

  const revealLine = (id, delay = 0) => {
    const el = document.getElementById(id); if (!el) return;
    const len = 3000;
    el.style.strokeDasharray = len; el.style.strokeDashoffset = len; el.style.opacity = '1';
    setTimeout(() => { el.style.transition = 'stroke-dashoffset 2s ease'; el.style.strokeDashoffset = 0; }, delay);
  };

  once(svg, () => {
    document.getElementById('amz-fr-area').style.opacity = '1';
    revealLine('amz-fr-line', 80);
    revealLine('amz-de-line', 280);
    revealLine('amz-uk-line', 480);
    setTimeout(() => { document.getElementById('amz-annot').style.opacity = '1'; }, 1100);
  }, .1);
}

// Amazon counters
once(document.getElementById('amz-sales'), () => {
  const el = document.getElementById('amz-sales');
  if (!el) return;
  let s = 0, t = 229569, step = t / 70;
  const i = setInterval(() => { s = Math.min(s + step, t); el.textContent = Math.floor(s).toLocaleString('fr-FR') + ' €'; if (s >= t) clearInterval(i); }, 16);
  let s2 = 0, t2 = 102044, step2 = t2 / 70;
  const i2 = setInterval(() => { s2 = Math.min(s2 + step2, t2); document.getElementById('amz-sp-sales').textContent = Math.floor(s2).toLocaleString('fr-FR') + ' €'; if (s2 >= t2) clearInterval(i2); }, 16);
  let s3 = 0, t3 = 38338, step3 = t3 / 70;
  const i3 = setInterval(() => { s3 = Math.min(s3 + step3, t3); document.getElementById('amz-cost').textContent = Math.floor(s3).toLocaleString('fr-FR') + ' €'; if (s3 >= t3) clearInterval(i3); }, 16);
  countUp(document.getElementById('amz-clicks'), 41312);
}, .1);

// Amazon budget bars
once(document.querySelector('.amz-bar'), () => {
  document.querySelectorAll('.amz-bar').forEach(b => { b.style.width = b.dataset.w + '%'; });
}, .1);


// ─── GOOGLE ADS ANALYSIS CHART (Section 08) ───
function drawGadsAnalysisChart() {
  const svg = document.getElementById('ga-analysis-chart'); if (!svg) return;
  const W = 560, H = 170, pad = 12;

  const roasData = [28, 38, 52, 61, 74, 82, 89, 71, 38, 22, 15, 12];
  const cpaData  = [5.2, 3.8, 2.9, 2.1, 1.9, 1.6, 1.5, 2.2, 4.1, 6.8, 9.4, 11.2];
  const costData = [6800, 7200, 8100, 9400, 10200, 11800, 14200, 12400, 22000, 30100, 36400, 26500];

  function norm(arr, flip=false) {
    const mn=Math.min(...arr), mx=Math.max(...arr), r=mx-mn||1, n=arr.length;
    return arr.map((v,i) => ({
      x: i/(n-1)*W,
      y: flip ? pad+(v-mn)/r*(H-pad*2) : H-pad-(v-mn)/r*(H-pad*2)
    }));
  }

  const cmax = Math.max(...costData);
  let bars = '';
  costData.forEach((v,i) => {
    const x=i/costData.length*W, bw=W/costData.length*0.6;
    const bh=(v/cmax)*(H-pad*2);
    bars+=`<rect x="${(x+W/costData.length*0.2).toFixed(1)}" y="${(H-pad-bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="1" fill="rgba(66,133,244,0.18)"/>`;
  });
  const barsEl=document.getElementById('ga-cost-bars8');
  if(barsEl) barsEl.innerHTML=bars;

  const rPts=norm(roasData);
  const rL='M'+rPts.map(p=>p.x.toFixed(1)+','+p.y.toFixed(1)).join(' L');
  const rA=rL+` L${W},${H-pad} L0,${H-pad} Z`;
  const roasLine=document.getElementById('ga-roas-line');
  const roasArea=document.getElementById('ga-roas-area');
  if(roasLine) roasLine.setAttribute('d',rL);
  if(roasArea) roasArea.setAttribute('d',rA);

  const cPts=norm(cpaData,true);
  const cL='M'+cPts.map(p=>p.x.toFixed(1)+','+p.y.toFixed(1)).join(' L');
  const cpaLine=document.getElementById('ga-cpa-line');
  if(cpaLine) cpaLine.setAttribute('d',cL);

  const reveal=(id,delay=0)=>{
    const el=document.getElementById(id); if(!el)return;
    el.style.strokeDasharray=3000; el.style.strokeDashoffset=3000; el.style.opacity='1';
    setTimeout(()=>{el.style.transition='stroke-dashoffset 2s ease';el.style.strokeDashoffset=0;},delay);
  };

  once(svg,()=>{
    if(barsEl) barsEl.style.opacity='1';
    if(roasArea) roasArea.style.opacity='1';
    reveal('ga-roas-line',80);
    reveal('ga-cpa-line',350);
    setTimeout(()=>{const a=document.getElementById('ga-annot8');if(a)a.style.opacity='1';},1200);
  },0.1);
}

once(document.getElementById('ga-conv'),()=>{ countUp(document.getElementById('ga-conv'),8884); },0.1);

// ─── GLOBAL RENOVATION COUNTERS (Section 09) ───
once(document.getElementById('reno-budget'),()=>{
  const el=document.getElementById('reno-budget'); if(!el)return;
  let s=0,t=850000,step=t/70;
  const iv=setInterval(()=>{s=Math.min(s+step,t);el.textContent=Math.floor(s).toLocaleString('fr-FR')+' €';if(s>=t)clearInterval(iv);},16);
},0.1);

once(document.querySelector('.reno-bar'),()=>{
  document.querySelectorAll('.reno-bar').forEach(b=>{b.style.width=b.dataset.w+'%';});
},0.1);

// ─── INITIALISATION ───
window.addEventListener('load', () => {
  drawMainChart();
  drawSessionsChart();
  drawVoluumChart();
  drawAmazonChart();
  drawGadsAnalysisChart();
});
