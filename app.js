/* ============================================================
   慢慢投资 v2 · 交互引擎
   提供：进度/主题/滚动显现/数字滚动/测验/情景/标签页/翻卡/
        滑块变量+公式引擎/图表工具/目录滚动跟随
   ============================================================ */
(() => {
'use strict';

/* ---------- 状态（仅保存在本机浏览器） ---------- */
const KEY = 'invest-academy-v2-state';
let state = { completed: [], checked: [], quiz: {}, theme: 'dark' };
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
const save = () => localStorage.setItem(KEY, JSON.stringify(state));
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Toast ---------- */
let toastEl;
const toast = msg => {
  if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; document.body.append(toastEl); }
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toastEl.classList.remove('show'), 2400);
};

/* ---------- 学习进度（12 章） ---------- */
const TOTAL = 12;
const pct = Math.min(100, state.completed.length / TOTAL * 100);

const paintProgress = () => {
  const p = Math.min(100, state.completed.length / TOTAL * 100);
  $$('[data-progress]').forEach(el => el.textContent = `${state.completed.length} / ${TOTAL}`);
  $$('[data-progressbar]').forEach(el => el.style.width = p + '%');
  $$('[data-ring]').forEach(c => {
    c.style.strokeDashoffset = 126 * (1 - p / 100);
  });
  $$('[data-ring-text]').forEach(el => el.textContent = Math.round(p) + '%');
  // 首页/侧栏章节卡完成标记
  $$('[data-chapter-done]').forEach(el => {
    const n = Number(el.dataset.chapterDone);
    el.style.display = state.completed.includes(n) ? '' : 'none';
  });
  // 章节导航点列
  $$('.rail a[data-n]').forEach(a => {
    const n = Number(a.dataset.n);
    if (state.completed.includes(n)) a.classList.add('done');
  });
};
paintProgress();
setTimeout(() => $$('[data-ring]').forEach(c => {
  const p = Math.min(100, state.completed.length / TOTAL * 100);
  c.style.strokeDashoffset = 126 * (1 - p / 100);
}), 300);

$$('[data-complete]').forEach(btn => {
  const n = Number(btn.dataset.complete);
  if (state.completed.includes(n)) { btn.textContent = '✓ 本章已完成 · 再读一遍也很值'; }
  btn.addEventListener('click', () => {
    if (!state.completed.includes(n)) {
      state.completed.push(n); save(); paintProgress();
      btn.textContent = '✓ 本章已完成 · 再读一遍也很值';
      const next = btn.dataset.next;
      toast(next ? '进度已保存，去看看下一章吧' : '进度已保存在本机浏览器 🎉');
      document.dispatchEvent(new CustomEvent('progresschange'));
    } else toast('本章早已完成，进度仍在');
  });
});

/* 复选清单（本机保存） */
$$('input[data-check]').forEach(box => {
  box.checked = state.checked.includes(box.dataset.check);
  box.addEventListener('change', () => {
    state.checked = state.checked.filter(x => x !== box.dataset.check);
    if (box.checked) state.checked.push(box.dataset.check);
    save();
  });
});

/* ---------- 主题切换 ---------- */
const applyTheme = () => {
  document.documentElement.dataset.theme = state.theme;
  $$('[data-theme-toggle]').forEach(b => b.textContent = state.theme === 'dark' ? '🌙' : '☀️');
};
applyTheme();
$$('[data-theme-toggle]').forEach(b => b.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  save(); applyTheme();
}));

/* ---------- 滚动显现 ---------- */
/* 单次动画（描线/淡入/生长）在图解滚入视口时重播——否则页面加载瞬间就播完，用户只看到静止结果 */
const ONE_SHOT = '.drawline,.fadein-el,.growbar';
const restartOneShots = root => {
  if (!root || !root.querySelectorAll) return;
  const els = (root.matches && root.matches(ONE_SHOT)) ? [root, ...root.querySelectorAll(ONE_SHOT)] : [...root.querySelectorAll(ONE_SHOT)];
  els.forEach(el => {
    el.style.animation = 'none';
    void el.getBoundingClientRect();   // 强制 reflow，让动画从头再播
    el.style.animation = '';
  });
};
const revealIO = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); restartOneShots(e.target); revealIO.unobserve(e.target); } });
}, { threshold: .12, rootMargin: '0px 0px -40px' });
$$('[data-reveal]').forEach(el => revealIO.observe(el));
/* 兜底保险：2.5s 后强制显现已位于视口内的元素，防止 IO 失灵导致内容永久隐藏
   （视口下方的内容仍留给 IntersectionObserver，滚动显现效果不受影响） */
setTimeout(() => {
  const vh = innerHeight;
  $$('[data-reveal]:not(.in)').forEach(el => {
    if (el.getBoundingClientRect().top < vh) { el.classList.add('in'); restartOneShots(el); }
  });
}, 2500);

/* ---------- SVG 兜底修复 ---------- */
/* ① fill/stroke="var(--x)" 表现属性：部分内核不支持在属性值中解析 CSS 变量，统一复制到内联 style */
const normalizeSvgVars = root => {
  if (!root || !root.querySelectorAll) return;
  const fix = el => {
    const f = el.getAttribute('fill'), s = el.getAttribute('stroke');
    if (f && f.indexOf('var(') === 0) el.style.fill = f;
    if (s && s.indexOf('var(') === 0) el.style.stroke = s;
  };
  if (root.nodeType === 1 && root.matches && root.matches('[fill^="var("],[stroke^="var("]')) fix(root);
  root.querySelectorAll('[fill^="var("],[stroke^="var("]').forEach(fix);
};
normalizeSvgVars(document);
/* ② drawline 按实际路径长度设定 dasharray（共享样式的固定 1200 会让超长路径尾部不可见） */
const fixDrawline = el => {
  try {
    const L = Math.ceil(el.getTotalLength());
    if (!L || !isFinite(L)) return;
    el.style.strokeDasharray = L;
    el.style.strokeDashoffset = L;
    el.style.animation = 'none';
    void el.getBoundingClientRect();
    el.style.animation = '';
  } catch {}
};
$$('.drawline').forEach(fixDrawline);
/* ③ 动态注入的节点（图表重绘 / 随机游走重放）自动应用上述两项修复 */
new MutationObserver(muts => muts.forEach(m => m.addedNodes.forEach(n => {
  if (n.nodeType !== 1) return;
  normalizeSvgVars(n);
  if (n.matches && n.matches('.drawline')) fixDrawline(n);
  n.querySelectorAll('.drawline').forEach(fixDrawline);
}))).observe(document.body, { childList: true, subtree: true });

/* ---------- 数字滚动 ---------- */
const ease = t => 1 - Math.pow(1 - t, 3);
const countIO = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    countIO.unobserve(e.target);
    const el = e.target, to = parseFloat(el.dataset.count), d = Number(el.dataset.decimals || 0);
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '', dur = Number(el.dataset.dur || 1400);
    const t0 = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur);
      const v = to * ease(p);
      el.textContent = pre + (d ? v.toFixed(d) : Math.round(v).toLocaleString('zh-CN')) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}, { threshold: .5 });
$$('[data-count]').forEach(el => countIO.observe(el));

/* ---------- 测验引擎 ---------- */
let answeredTotal = 0, answeredRight = 0;
const quizScoreEls = $$('[data-quiz-score]');
const paintQuizScore = () => quizScoreEls.forEach(el => {
  el.textContent = answeredTotal ? `${answeredRight} / ${answeredTotal}` : '0 / 0';
  el.style.color = answeredTotal && answeredRight === answeredTotal ? 'var(--mint)' : '';
});
$$('.quiz[data-quiz]').forEach(q => {
  const id = q.dataset.quiz, opts = $$('.qopt', q), fb = $('.qfeedback', q);
  const past = state.quiz[id];
  if (past === true) { // 以前答对过：直接呈现正确态
    opts.forEach(o => {
      if (o.dataset.correct === 'true') o.classList.add('correct');
      o.disabled = true;
    });
    if (fb) { fb.classList.add('show', 'good'); fb.textContent = '✓ ' + (opts.find(o => o.dataset.correct === 'true')?.dataset.explain || '答对了。'); }
  }
  opts.forEach(o => o.addEventListener('click', () => {
    if (state.quiz[id] === true) return;
    const right = o.dataset.correct === 'true';
    opts.forEach(x => x.classList.remove('wrong', 'correct'));
    if (right) {
      o.classList.add('correct');
      opts.forEach(x => x.disabled = true);
      state.quiz[id] = true; save();
      if (fb) { fb.className = 'qfeedback show good'; fb.textContent = '✓ 答对了！' + (o.dataset.explain || ''); }
      toast('答对了，继续保持 🎉');
    } else {
      o.classList.add('wrong');
      if (fb) { fb.className = 'qfeedback show bad'; fb.textContent = '✗ 再想想。' + (o.dataset.explain || ''); }
      // 标出正确项但不解锁
      opts.forEach(x => { if (x.dataset.correct === 'true') x.classList.add('reveal'); });
      setTimeout(() => opts.forEach(x => x.classList.remove('reveal')), 1600);
    }
    answeredTotal++; if (right) answeredRight++;
    paintQuizScore();
  }));
});

/* ---------- 情景模拟 ---------- */
$$('[data-scenario-group]').forEach(g => {
  const out = $('[data-scenario-result]', g);
  $$('.sc-opt', g).forEach(btn => btn.addEventListener('click', () => {
    $$('.sc-opt', g).forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    if (out) { out.innerHTML = btn.dataset.feedback || ''; out.classList.add('show'); }
  }));
});

/* ---------- 标签页 ---------- */
$$('.tabs').forEach(t => {
  const btns = $$('.tabbtns button', t);
  btns.forEach((b, i) => b.addEventListener('click', () => {
    btns.forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    $$('.tabpanel', t).forEach(p => p.classList.remove('active'));
    const target = $('.tabpanel[data-panel="' + b.dataset.tab + '"]', t);
    if (target) target.classList.add('active');
  }));
  btns[0]?.click();
});

/* ---------- 翻卡 ---------- */
$$('[data-flip]').forEach(el => el.addEventListener('click', () => el.classList.toggle('flipped')));

/* ---------- 滑块变量 + 公式引擎 ---------- */
window.VARS = {};
const fmt = {
  money: x => '¥' + Math.round(x).toLocaleString('zh-CN'),
  num:   x => Math.round(x).toLocaleString('zh-CN'),
  num1:  x => x.toFixed(1),
  pct0:  x => Math.round(x) + '%',
  pct1:  x => x.toFixed(1) + '%',
  yrs:   x => Math.round(x) + ' 年',
  mul:   x => x.toFixed(2) + ' 倍',
  x:     x => String(Math.round(x * 100) / 100),
};
const runFx = () => {
  $$('[data-fx]').forEach(el => {
    let expr = el.dataset.fx;
    for (const [k, v] of Object.entries(window.VARS)) expr = expr.replaceAll('{' + k + '}', v);
    try {
      const val = Function('Math', 'return (' + expr + ')')(Math);
      el.textContent = fmt[el.dataset.fmt || 'x'](val);
    } catch { el.textContent = '—'; }
  });
};
$$('input[data-var]').forEach(input => {
  const sync = () => {
    const v = +input.value;
    window.VARS[input.dataset.var] = v;
    const p = (v - input.min) / (input.max - input.min) * 100;
    input.style.setProperty('--fill', p + '%');
    $$('[data-bind="' + input.dataset.var + '"]').forEach(o => {
      o.textContent = (fmt[o.dataset.fmt || 'x'])(v);
    });
    runFx();
    document.dispatchEvent(new CustomEvent('varchange', { detail: { name: input.dataset.var, value: v } }));
  };
  input.addEventListener('input', sync);
  sync();
});

/* 变量变化订阅（页面自定义脚本用） */
window.APP = {
  onVar: fn => document.addEventListener('varchange', e => fn(e.detail.name, e.detail.value)),
  toast, state, save,
};

/* ---------- 图表工具 ---------- */
window.CHARTS = {
  el: t => typeof t === 'string' ? document.getElementById(t) : t,
  /* 折线图：opts={w,h,pad,yMax,yMin,series:[{pts,color,w,dash,area}],xTicks,yTicks} */
  line(target, o) {
    const svg = this.el(target); if (!svg) return;
    const W = o.w || 560, H = o.h || 240, P = o.pad ?? 34;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const yMin = o.yMin ?? 0, yMax = o.yMax ?? Math.max(1, ...o.series.flatMap(s => s.pts.map(p => p[1])));
    const xs = o.series.flatMap(s => s.pts.map(p => p[0]));
    const xMin = Math.min(...xs), xMax = Math.max(...xs);
    const X = x => P + (x - xMin) / (xMax - xMin || 1) * (W - P * 1.4);
    const Y = v => H - P - (v - yMin) / (yMax - yMin || 1) * (H - P * 1.8);
    let g = '';
    (o.yTicks || []).forEach(t => {
      g += `<line x1="${P}" x2="${W - P * .4}" y1="${Y(t.y)}" y2="${Y(t.y)}" stroke="rgba(160,180,255,.12)" stroke-width="1"/>` +
           `<text x="${P - 8}" y="${Y(t.y) + 4}" fill="rgba(160,180,255,.55)" font-size="10" text-anchor="end">${t.label}</text>`;
    });
    (o.xTicks || []).forEach(t => {
      g += `<text x="${X(t.x)}" y="${H - P + 22}" fill="rgba(160,180,255,.55)" font-size="10" text-anchor="middle">${t.label}</text>`;
    });
    o.series.forEach((s, i) => {
      const d = s.pts.map((p, j) => (j ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
      if (s.area) g += `<path d="${d} L${X(xMax)} ${Y(yMin)} L${X(xMin)} ${Y(yMin)}Z" style="fill:${s.color}" opacity=".14"/>`;
      const dashCls = s.dash ? '' : ' drawline' + (i ? ' d2' : '');
      g += `<path class="${dashCls.trim()}" d="${d}" fill="none" style="stroke:${s.color};stroke-width:${s.w || 3}" stroke-linecap="round" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''}/>`;
      s.pts.filter((_, j) => s.dots && (s.dots === 1 || j % s.dots === 0)).forEach(p => {
        g += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3.5" style="fill:${s.color}"/>`;
      });
    });
    (o.notes || []).forEach(n => {
      const c = n.color || 'var(--accent)';
      g += `<text x="${X(n.x)}" y="${Y(n.y) - 10}" style="fill:${c}" font-size="11" font-weight="700" text-anchor="middle">${n.label}</text>` +
           `<circle class="pulse-ring" cx="${X(n.x)}" cy="${Y(n.y)}" r="5" fill="none" style="stroke:${c}" stroke-width="1.5"/>` +
           `<circle cx="${X(n.x)}" cy="${Y(n.y)}" r="4" style="fill:${c}"/>`;
    });
    svg.innerHTML = g;
    return svg;
  },
  /* 柱状图：items=[{label,value,color}] */
  bars(target, o) {
    const svg = this.el(target); if (!svg) return;
    const W = o.w || 560, H = o.h || 220, P = 30;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const max = o.yMax ?? Math.max(1, ...o.items.map(i => i.value));
    const bw = (W - P * 1.2) / o.items.length * .58, gap = (W - P * 1.2) / o.items.length;
    let g = `<line x1="${P}" x2="${W - P * .3}" y1="${H - P}" y2="${H - P}" stroke="rgba(160,180,255,.25)"/>`;
    o.items.forEach((it, i) => {
      const h = (it.value / max) * (H - P * 2);
      const x = P + i * gap + (gap - bw) / 2, y = H - P - h;
      g += `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="6" class="growbar" style="fill:${it.color};animation-delay:${i * .12}s"/>` +
           `<text x="${x + bw / 2}" y="${y - 7}" style="fill:var(--ink-soft)" font-size="11" font-weight="700" text-anchor="middle">${it.label ?? it.value}</text>` +
           `<text x="${x + bw / 2}" y="${H - P + 16}" fill="rgba(160,180,255,.55)" font-size="10" text-anchor="middle">${it.sub || ''}</text>`;
    });
    svg.innerHTML = g;
    return svg;
  },
  text(target, x, y, str, o = {}) {
    const svg = this.el(target); if (!svg) return;
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.setAttribute('x', x); t.setAttribute('y', y); t.textContent = str;
    Object.entries(o).forEach(([k, v]) => t.setAttribute(k, v));
    svg.append(t); return t;
  },
};

/* ---------- 目录滚动跟随 ---------- */
const tocLinks = $$('.toc-nav a[href^="#"]');
if (tocLinks.length) {
  const secs = tocLinks.map(a => $(a.hash)).filter(Boolean);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        tocLinks.forEach(a => a.classList.toggle('active', a.hash === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-30% 0px -60%' });
  secs.forEach(s => spy.observe(s));
}

/* 章节导航点列高亮当前章 */
$$('.rail a[data-n]').forEach(a => {
  if (Number(a.dataset.n) === Number(document.body.dataset.chapter)) a.classList.add('here');
});

runFx();
})();
