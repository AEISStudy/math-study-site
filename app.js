/* 高考数学刷题 · 主程序
 * 今日练习 / 按知识点练 / 错题本 / 记录
 * 题目来源：questions.json（整理过的真题和基础题）+ generators.js（每个知识点的变式题，无限生成）
 * 数据全部保存在浏览器 localStorage。
 */
(function () {
  'use strict';

  // ---------- 配置 ----------
  const SUBJECT = '数学';
  const PLAN_START = '2026-12-03';      // 第一轮第 1 天
  const PLAN_DAYS = 60;
  const DEFAULT_EXAM = '2027-06-07';
  const PER_TOPIC_TODAY = 20;           // 今日每个知识点题数（只有 1 个知识点的日子翻倍）
  const REVIEW_TODAY = 10;              // 今日练习里最多带几道到期错题
  const TOPIC_SET = 20;                 // 知识点练习每组题数
  const LS = {
    log: 'math_practice_log',
    wrong: 'math_wrong_book_v3',
    wrongOld: 'math_wrong_book',
    exam: 'math_exam_date',
    today: 'math_today_session'
  };

  const TREE = [
    { id: 'sets-logic', name: '集合与常用逻辑用语', children: ['集合表示与基本运算', '补集与区间', '命题及其否定', '充分条件与必要条件', '全称量词与存在量词'] },
    { id: 'complex', name: '复数', children: ['复数的代数运算', '共轭复数与模', '复数的几何意义', '复数与方程'] },
    { id: 'inequality', name: '不等式', children: ['一元二次不等式', '绝对值不等式', '基本不等式与最值', '不等式恒成立', '数学归纳法'] },
    { id: 'functions', name: '函数', children: ['函数概念与表示', '定义域和值域', '单调性与奇偶性', '周期性与对称性', '指数函数与对数函数', '函数零点与图像', '分段函数与抽象函数'] },
    { id: 'trig', name: '三角函数与解三角形', children: ['任意角与弧度制', '同角关系与诱导公式', '三角恒等变换', '三角函数图像与性质', '正弦定理与余弦定理', '三角形面积'] },
    { id: 'sequence', name: '数列', children: ['等差数列', '等比数列', '通项公式与前n项和', '递推数列', '数列求和方法', '数列与不等式综合'] },
    { id: 'vectors', name: '平面向量', children: ['向量线性运算', '坐标表示', '数量积与夹角', '投影与垂直', '向量在几何中的应用'] },
    { id: 'solid', name: '立体几何与空间向量', children: ['点线面位置关系', '平行与垂直', '空间角与距离', '空间向量与坐标法', '体积与表面积', '球与组合体'] },
    { id: 'analytic', name: '平面解析几何', children: ['直线与圆', '圆锥曲线定义', '椭圆', '双曲线', '抛物线', '弦长与焦点弦', '轨迹方程', '解析几何综合'] },
    { id: 'counting', name: '计数原理与二项式', children: ['分类与分步计数', '排列与组合', '二项式定理', '有限制条件的计数'] },
    { id: 'probability', name: '概率与统计', children: ['古典概型', '互斥与独立事件', '条件概率与全概率', '分布列', '期望与方差', '统计与样本数字特征', '正态分布'] },
    { id: 'derivative', name: '导数及其应用', children: ['导数的运算', '切线方程', '单调性与极值', '最值与参数', '零点与恒成立', '导数综合'] },
    { id: 'modeling', name: '数学建模', children: ['实际情境建模', '指数增长与衰减', '概率统计模型', '最优化问题', '新定义问题'] },
    { id: 'algebra', name: '代数与多项式', children: ['多项式运算', '余式与因式定理', '根与系数的关系'] }
  ];
  const KPS = [];
  const KP = {};
  TREE.forEach(mod => mod.children.forEach((name, i) => {
    const id = `${mod.id}-${String(i + 1).padStart(2, '0')}`;
    const k = { id, name, moduleId: mod.id, moduleName: mod.name };
    KPS.push(k); KP[id] = k;
  }));
  // 60 天第一轮：前 17 天每天 2 个知识点，之后每天 1 个
  const SCHEDULE = [];
  (() => { let c = 0; for (let d = 1; d <= PLAN_DAYS; d++) { const n = d <= 17 ? 2 : 1; SCHEDULE.push(KPS.slice(c, c + n).map(k => k.id)); c += n; } })();

  // ---------- 工具 ----------
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const read = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { toast('浏览器存储已满或不可用，记录可能没有保存'); } };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return dayKey(d); };
  const diffDays = (a, b) => Math.round((fromKey(b) - fromKey(a)) / 86400000);
  let toastTimer;
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400); }

  // ---------- 数据 ----------
  let BANK = [];                 // 静态题
  const BANK_BY_ID = new Map();
  const BANK_BY_KP = {};
  let LOG = read(LS.log, []);
  if (!Array.isArray(LOG)) LOG = [];
  let WRONG = read(LS.wrong, null);

  function saveLog() { if (LOG.length > 30000) LOG = LOG.slice(-30000); write(LS.log, LOG); }
  function saveWrong() { write(LS.wrong, WRONG); updateBadge(); }
  const kpOf = r => r.kp || r.knowledgePointId || (BANK_BY_ID.get(r.qid) || {}).knowledgePointId;

  function migrateWrong() {
    if (WRONG && WRONG.items) return;
    WRONG = { items: {}, mastered: 0 };
    const old = read(LS.wrongOld, []);
    if (Array.isArray(old)) old.forEach(w => {
      const q = BANK_BY_ID.get(w.qid);
      if (q && !w.mastered) WRONG.items[q.id] = { q, wrong: w.times || 1, streak: 0, due: dayKey(), added: dayKey() };
    });
    saveWrong();
  }

  async function loadBank() {
    try {
      const res = await fetch('questions.json', { cache: 'no-cache' });
      if (res.ok) BANK = await res.json();
    } catch (_) { BANK = []; }
    BANK.forEach(q => {
      if (q.type === '解答题') return;
      BANK_BY_ID.set(q.id, q);
      (BANK_BY_KP[q.knowledgePointId] = BANK_BY_KP[q.knowledgePointId] || []).push(q);
    });
  }

  // ---------- 出题 ----------
  // 某知识点取 n 道题：先放没做对过的原题，再用生成器补足；同一组内不重复
  function questionsFor(kpId, n, used = new Set()) {
    const out = [];
    const correctIds = new Set(LOG.filter(r => r.correct).map(r => r.qid));
    const statics = shuffle(BANK_BY_KP[kpId] || []);
    const fresh = statics.filter(q => !correctIds.has(q.id)), seen = statics.filter(q => correctIds.has(q.id));
    for (const q of fresh.concat(seen.slice(0, 2))) { if (out.length >= Math.ceil(n / 3)) break; if (!used.has(q.content)) { out.push(q); used.add(q.content); } }
    let tries = 0;
    while (out.length < n && tries++ < n * 15) {
      const q = window.QGen && QGen.make(kpId);
      if (!q) break;
      if (used.has(q.content)) continue;
      used.add(q.content); out.push(q);
    }
    return out;
  }
  function wrongDue(limit) {
    const today = dayKey();
    return Object.values(WRONG.items).filter(it => it.due <= today).sort((a, b) => a.due.localeCompare(b.due)).slice(0, limit).map(it => ({ ...it.q, _review: true }));
  }

  function planDay() { return Math.max(1, diffDays(PLAN_START, dayKey()) + 1); }
  function todayTopics() {
    const d = planDay();
    if (d <= PLAN_DAYS) return SCHEDULE[d - 1];
    // 第一轮结束后：每天挑 2 个最薄弱的知识点
    return weakest(2).map(w => w.id);
  }

  function buildToday() {
    const topics = todayTopics();
    const per = topics.length === 1 ? PER_TOPIC_TODAY * 2 : PER_TOPIC_TODAY;
    const used = new Set();
    let qs = [];
    const review = wrongDue(REVIEW_TODAY);
    review.forEach(q => used.add(q.content));
    qs = qs.concat(review);
    topics.forEach(id => {
      let part = questionsFor(id, per, used);
      // 题目花样不够时，用同模块其他知识点补足
      if (part.length < per) {
        const mates = KPS.filter(k => k.moduleId === KP[id].moduleId && k.id !== id);
        for (const k of shuffle(mates)) { if (part.length >= per) break; part = part.concat(questionsFor(k.id, Math.min(5, per - part.length), used)); }
      }
      qs = qs.concat(part);
    });
    return { date: dayKey(), day: planDay(), topics, questions: qs, idx: 0, results: [] };
  }
  function getToday() {
    let s = read(LS.today, null);
    if (!s || s.date !== dayKey() || !Array.isArray(s.questions)) { s = buildToday(); write(LS.today, s); }
    return s;
  }

  // ---------- 统计 ----------
  function kpStats() {
    const st = {};
    LOG.forEach(r => { const k = kpOf(r); if (!k) return; const s = st[k] = st[k] || { n: 0, ok: 0 }; s.n++; if (r.correct) s.ok++; });
    return st;
  }
  function weakest(n) {
    const st = kpStats();
    return KPS.map(k => { const s = st[k.id] || { n: 0, ok: 0 }; return { ...k, n: s.n, acc: s.n ? s.ok / s.n : -1 }; })
      .filter(k => k.n >= 3).sort((a, b) => a.acc - b.acc).slice(0, n)
      .concat(KPS.filter(k => !(st[k.id])).slice(0, n)).slice(0, n);
  }

  // ---------- 页面：今日 ----------
  function renderToday() {
    const s = getToday();
    const d = planDay();
    $('today-date').textContent = `${s.date.replace(/-/g, '.')} · ${d <= PLAN_DAYS ? `第一轮 第 ${d}/${PLAN_DAYS} 天` : '强化补弱'}`;
    $('today-total').textContent = s.questions.length;
    const rv = s.questions.filter(q => q._review).length;
    $('today-topics').innerHTML = (rv ? `<span class="chip warn">错题复习 ${rv}</span>` : '') +
      s.topics.map(id => `<button class="chip" data-kp="${id}">${esc(KP[id].name)}</button>`).join('');
    const done = s.results.length, ok = s.results.filter(Boolean).length;
    $('today-bar').style.width = `${s.questions.length ? done / s.questions.length * 100 : 0}%`;
    $('today-progress-text').textContent = done ? `已完成 ${done}/${s.questions.length}，正确 ${ok}` : '还没开始';
    const finished = done >= s.questions.length;
    $('today-start').textContent = finished ? '今日已完成 · 再加 20 题' : done ? '继续' : '开始';
    const wn = Object.keys(WRONG.items).length;
    $('quick-wrong-text').textContent = wn ? `${wn} 道待订正` : '暂无错题';
  }

  // ---------- 页面：知识点 ----------
  function renderTopics() {
    const st = kpStats();
    const todaySet = new Set(todayTopics());
    $('topic-list').innerHTML = TREE.map(mod => {
      const ks = KPS.filter(k => k.moduleId === mod.id);
      const n = ks.reduce((a, k) => a + ((st[k.id] || {}).n || 0), 0), ok = ks.reduce((a, k) => a + ((st[k.id] || {}).ok || 0), 0);
      return `<details class="card module" ${ks.some(k => todaySet.has(k.id)) ? 'open' : ''}>
        <summary><span>${esc(mod.name)}</span><span class="muted small">${n ? `已做 ${n} · ${Math.round(ok / n * 100)}%` : '未开始'}</span></summary>
        <div class="kp-list">${ks.map(k => {
          const s = st[k.id]; const acc = s && s.n ? Math.round(s.ok / s.n * 100) : null;
          const cls = acc == null ? '' : acc >= 80 ? 'good' : acc >= 60 ? 'mid' : 'bad';
          return `<button class="kp" data-kp="${k.id}"><span>${esc(k.name)}${todaySet.has(k.id) ? ' <em class="tag">今日</em>' : ''}</span><span class="acc ${cls}">${acc == null ? '练 20 题' : `${s.n} 题 · ${acc}%`}</span></button>`;
        }).join('')}</div></details>`;
    }).join('');
  }

  // ---------- 页面：错题本 ----------
  function renderWrong() {
    const items = Object.entries(WRONG.items);
    const today = dayKey();
    const due = items.filter(([, it]) => it.due <= today).length;
    $('wrong-summary').textContent = items.length ? `共 ${items.length} 道，今天到期 ${due} 道 · 已订正掌握 ${WRONG.mastered || 0} 道` : `没有错题 · 已订正掌握 ${WRONG.mastered || 0} 道`;
    $('wrong-start').disabled = !items.length;
    const byKp = {};
    items.forEach(([id, it]) => { const k = it.q.knowledgePointId || 'other'; (byKp[k] = byKp[k] || []).push([id, it]); });
    $('wrong-list').innerHTML = items.length ? Object.entries(byKp).map(([k, arr]) => `
      <div class="card">
        <div class="wrong-kp"><strong>${esc(KP[k] ? KP[k].name : '其他')}</strong><button class="btn small" data-wrongkp="${k}">订正这 ${arr.length} 道</button></div>
        ${arr.map(([id, it]) => `<div class="wrong-item">
          <div class="wrong-q">${esc(it.q.content)}</div>
          <div class="wrong-meta"><span>错 ${it.wrong} 次${it.streak ? ` · 已连续做对 ${it.streak} 次` : ''}</span><button class="link" data-del="${esc(id)}">移出</button></div>
        </div>`).join('')}
      </div>`).join('') : '<p class="muted center">做错的题会自动收进这里。订正时连续做对 2 次就算掌握。</p>';
  }
  function updateBadge() {
    const n = WRONG ? Object.keys(WRONG.items).length : 0;
    const b = $('wrong-badge'); b.hidden = !n; b.textContent = n;
  }

  // ---------- 页面：记录 ----------
  function renderStats() {
    const total = LOG.length, ok = LOG.filter(r => r.correct).length;
    const today = dayKey();
    const dayOf = r => (r.time ? dayKey(new Date(r.time)) : '');
    $('st-total').textContent = total;
    $('st-acc').textContent = total ? Math.round(ok / total * 100) + '%' : '—';
    $('st-today').textContent = LOG.filter(r => dayOf(r) === today).length;
    const days = []; for (let i = 13; i >= 0; i--) days.push(addDays(today, -i));
    const cnt = days.map(d => LOG.filter(r => dayOf(r) === d).length), max = Math.max(10, ...cnt);
    $('st-days').innerHTML = days.map((d, i) => `<div class="day"><div class="bar-wrap"><div class="bar" style="height:${cnt[i] / max * 100}%"></div></div><span>${cnt[i] || ''}</span><em>${Number(d.slice(8))}</em></div>`).join('');
    const st = kpStats();
    $('st-modules').innerHTML = '<tr><th>模块</th><th>做题</th><th>正确率</th></tr>' + TREE.map(mod => {
      const ks = KPS.filter(k => k.moduleId === mod.id);
      const n = ks.reduce((a, k) => a + ((st[k.id] || {}).n || 0), 0), o = ks.reduce((a, k) => a + ((st[k.id] || {}).ok || 0), 0);
      return `<tr><td>${esc(mod.name)}</td><td>${n}</td><td>${n ? Math.round(o / n * 100) + '%' : '—'}</td></tr>`;
    }).join('');
    const weak = KPS.map(k => ({ ...k, ...(st[k.id] || { n: 0, ok: 0 }) })).filter(k => k.n >= 5).map(k => ({ ...k, acc: k.ok / k.n })).filter(k => k.acc < 0.8).sort((a, b) => a.acc - b.acc).slice(0, 6);
    $('st-weak').innerHTML = weak.length ? weak.map(k => `<button class="kp" data-kp="${k.id}"><span>${esc(k.name)}</span><span class="acc bad">${Math.round(k.acc * 100)}% · 去练</span></button>`).join('') : '<p class="muted small">每个知识点做满 5 题后，正确率低于 80% 的会列在这里。</p>';
  }

  // ---------- 倒计时 ----------
  function renderCountdown() {
    const exam = read(LS.exam, null) || localStorage.getItem(LS.exam) || DEFAULT_EXAM;
    const ex = typeof exam === 'string' ? exam : DEFAULT_EXAM;
    const n = Math.max(0, diffDays(dayKey(), ex));
    $('countdown').textContent = `距高考 ${n} 天`;
  }
  function editExamDate() {
    const cur = (typeof read(LS.exam, null) === 'string' && read(LS.exam, null)) || DEFAULT_EXAM;
    const input = document.createElement('input');
    input.type = 'date'; input.value = cur; input.className = 'date-pop';
    document.body.appendChild(input);
    input.addEventListener('change', () => { if (input.value) { write(LS.exam, input.value); renderCountdown(); toast('考试日期已更新'); } input.remove(); });
    input.addEventListener('blur', () => setTimeout(() => input.remove(), 200));
    input.focus(); if (input.showPicker) try { input.showPicker(); } catch (_) { }
  }

  // ---------- 做题 ----------
  let S = null; // 当前练习 {mode,title,questions,idx,results,state}
  const LETTERS = 'ABCDEFG';

  function startSession(mode, title, questions, extra = {}) {
    if (!questions.length) { toast('暂时没有可练的题'); return; }
    S = { mode, title, questions, idx: 0, results: [], ...extra };
    $('practice').hidden = false;
    document.body.classList.add('no-scroll');
    renderQuestion();
  }
  function closeSession() {
    $('practice').hidden = true;
    document.body.classList.remove('no-scroll');
    S = null;
    refresh();
  }

  function cleanOpt(o) { return String(o).replace(/^[A-G][.．、]\s*/, ''); }

  function renderQuestion() {
    const q = S.questions[S.idx];
    if (!q) return renderSummary();
    S.state = { answered: false, picked: new Set() };
    $('pr-title').textContent = S.title;
    $('pr-count').textContent = `${S.idx + 1} / ${S.questions.length}`;
    $('pr-bar').style.width = `${S.idx / S.questions.length * 100}%`;
    const k = KP[q.knowledgePointId];
    const tags = [k ? k.name : '', q.type, q._review ? '错题复习' : '', q._variant ? '同类题' : ''].filter(Boolean);
    let html = `<div class="q-tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
      <div class="q-content">${esc(q.content)}</div>`;
    if (q.options && q.options.length) {
      html += `<div class="opts">${q.options.map((o, i) => `<button class="opt" data-i="${i}"><b>${LETTERS[i]}</b><span>${esc(cleanOpt(o))}</span></button>`).join('')}</div>`;
      if (q.type === '多选题') html += `<button class="btn primary block" id="q-submit">提交</button>`;
    } else {
      html += `<div class="fill"><input id="q-input" inputmode="text" autocomplete="off" placeholder="输入答案，如 −3、5/2、√3"><button class="btn primary" id="q-submit">提交</button></div>
        <div class="keys">${['−', '/', '√', 'π', '.'].map(c => `<button class="key" data-key="${c}">${c}</button>`).join('')}</div>`;
    }
    html += `<div class="q-help">${q.hint ? '<button class="link" id="q-hint">提示</button>' : ''}<button class="link" id="q-giveup">不会，看答案</button></div>
      <div id="q-feedback"></div>`;
    $('pr-body').innerHTML = html;
    $('pr-body').scrollTop = 0;
    const inp = $('q-input'); if (inp) setTimeout(() => inp.focus(), 50);
  }

  function norm(s) {
    return String(s).trim().replace(/[\s（）()]/g, m => (m === '（' ? '(' : m === '）' ? ')' : m.trim() ? m : ''))
      .replace(/[−–—－]/g, '-').replace(/／/g, '/').replace(/，/g, ',').replace(/sqrt/gi, '√').replace(/pi/gi, 'π').replace(/^\+/, '').toLowerCase();
  }
  function numVal(s) {
    s = norm(s);
    let m = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
    if (m) return +m[1] / +m[2];
    if (/^-?\d+(\.\d+)?$/.test(s)) return +s;
    return null;
  }
  function checkFill(input, answer) {
    if (!input.trim()) return false;
    const alts = String(answer).split(/\s*或\s*/);
    return [String(answer)].concat(alts).some(a => {
      if (norm(a) === norm(input)) return true;
      const x = numVal(a), y = numVal(input);
      return x != null && y != null && Math.abs(x - y) < 1e-6;
    });
  }

  function judge(userAns, giveUp) {
    const q = S.questions[S.idx];
    if (S.state.answered) return;
    S.state.answered = true;
    let correct = false, correctText = q.answer;
    if (giveUp) correct = false;
    else if (q.type === '多选题') {
      const letters = [...S.state.picked].sort().map(i => LETTERS[i]).join('');
      correct = letters === String(q.answer).replace(/[^A-G]/g, '');
    } else if (q.options && q.options.length) {
      correct = q.options[userAns] === q.answer;
    } else correct = checkFill(userAns, q.answer);

    // 标记选项
    if (q.options && q.options.length) {
      const ansIdx = q.type === '多选题' ? String(q.answer).split('').map(c => LETTERS.indexOf(c)) : [q.options.indexOf(q.answer)];
      if (q.type === '多选题') correctText = q.answer;
      else correctText = `${LETTERS[ansIdx[0]]}. ${cleanOpt(q.answer)}`;
      document.querySelectorAll('.opt').forEach(b => {
        const i = +b.dataset.i; b.disabled = true;
        if (ansIdx.includes(i)) b.classList.add('right');
        else if ((q.type === '多选题' ? S.state.picked.has(i) : i === userAns)) b.classList.add('wrong');
      });
    }
    const inp = $('q-input'); if (inp) { inp.disabled = true; inp.classList.add(correct ? 'right' : 'wrong'); }
    const sb = $('q-submit'); if (sb) sb.remove();
    const gu = $('q-giveup'); if (gu) gu.remove();

    record(q, correct);
    S.results.push(correct);
    if (S.mode === 'today') { const t = read(LS.today, null); if (t && t.date === S.date) { t.idx = S.idx + 1; t.results = S.results.slice(); write(LS.today, t); } }

    // 错题订正时做错：马上补一道同类变式题
    let note = '';
    if (!correct && (S.mode === 'wrong' || q._review) && window.QGen && QGen.has(q.knowledgePointId)) {
      const v = QGen.make(q.knowledgePointId);
      if (v) { v._variant = true; S.questions.splice(S.idx + 1, 0, v); note = '<div class="muted small">下一题是同类题，再练一次。</div>'; }
    }
    const last = S.idx + 1 >= S.questions.length;
    $('q-feedback').innerHTML = `<div class="feedback ${correct ? 'ok' : 'no'}">
        <div class="fb-head">${correct ? '✓ 正确' : '✗ 正确答案：' + esc(correctText)}</div>
        ${q.explanation ? `<div class="fb-exp">${esc(q.explanation)}</div>` : ''}${note}
      </div>
      <button class="btn primary block" id="q-next">${last ? '查看结果' : '下一题'}</button>`;
    $('q-next').focus({ preventScroll: true });
    $('q-feedback').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function record(q, correct) {
    LOG.push({ qid: q.id, kp: q.knowledgePointId, correct, time: new Date().toISOString(), mode: S.mode });
    saveLog();
    const id = q._variant ? null : q.id;
    const it = id && WRONG.items[id];
    if (correct) {
      if (it) {
        it.streak = (it.streak || 0) + 1;
        if (it.streak >= 2) { delete WRONG.items[id]; WRONG.mastered = (WRONG.mastered || 0) + 1; toast('这道错题已掌握，移出错题本'); }
        else it.due = addDays(dayKey(), 3);
      }
    } else if (id) {
      const clean = { ...q }; delete clean._review; delete clean._variant;
      if (it) { it.wrong++; it.streak = 0; it.due = addDays(dayKey(), 1); it.q = clean; }
      else WRONG.items[id] = { q: clean, wrong: 1, streak: 0, due: addDays(dayKey(), 1), added: dayKey() };
    } else if (q._variant && !correct) {
      const vid = q.id; const clean = { ...q }; delete clean._variant;
      WRONG.items[vid] = { q: clean, wrong: 1, streak: 0, due: addDays(dayKey(), 1), added: dayKey() };
    }
    saveWrong();
  }

  function renderSummary() {
    const n = S.results.length, ok = S.results.filter(Boolean).length;
    $('pr-count').textContent = '';
    $('pr-bar').style.width = '100%';
    const wrongN = n - ok;
    const more = S.mode === 'topic' ? `<button class="btn primary block" id="sum-more">再来 ${TOPIC_SET} 题</button>`
      : S.mode === 'today' ? `<button class="btn primary block" id="sum-more">再加 20 题</button>` : '';
    $('pr-body').innerHTML = `<div class="summary">
      <div class="big">${n ? Math.round(ok / n * 100) : 0}<small>%</small></div>
      <p>本组 ${n} 题，做对 ${ok} 题${wrongN ? `，${wrongN} 道错题已收进错题本` : ''}。</p>
      ${more}
      ${wrongN && S.mode !== 'wrong' ? '<button class="btn block" id="sum-wrong">马上订正错题</button>' : ''}
      <button class="btn block" id="sum-back">返回</button>
    </div>`;
  }

  // ---------- 启动各类练习 ----------
  function startToday() {
    const t = getToday();
    if (t.idx >= t.questions.length) { // 已完成：在今日任务后追加 20 题
      const used = new Set(t.questions.map(q => q.content));
      const add = []; t.topics.forEach(id => { add.push(...questionsFor(id, Math.ceil(20 / t.topics.length), used)); });
      t.questions = t.questions.concat(add); write(LS.today, t);
    }
    startSession('today', `今日练习 · 第 ${t.day} 天`, t.questions, { date: t.date });
    S.idx = t.idx; S.results = t.results.slice();
    renderQuestion();
  }
  function startTopic(kpId) { startSession('topic', KP[kpId].name, questionsFor(kpId, TOPIC_SET), { kp: kpId }); }
  function startWrong(kpId) {
    let items = Object.values(WRONG.items);
    if (kpId) items = items.filter(it => it.q.knowledgePointId === kpId);
    items.sort((a, b) => a.due.localeCompare(b.due));
    startSession('wrong', '错题订正', items.map(it => ({ ...it.q })));
  }
  function startRandom() {
    const used = new Set(), qs = [];
    shuffle(KPS).slice(0, 30).forEach(k => qs.push(...questionsFor(k.id, 1, used)));
    startSession('random', '随机综合', shuffle(qs));
  }

  // ---------- 事件 ----------
  function refresh() {
    renderToday();
    const tab = document.querySelector('.tabs button.active').dataset.tab;
    if (tab === 'topics') renderTopics();
    if (tab === 'wrong') renderWrong();
    if (tab === 'stats') renderStats();
    updateBadge();
  }
  function bind() {
    $('tabs').addEventListener('click', e => {
      const b = e.target.closest('button[data-tab]'); if (!b) return;
      document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('active', x === b));
      document.querySelectorAll('.tab-page').forEach(p => p.classList.toggle('active', p.id === 'tab-' + b.dataset.tab));
      refresh(); window.scrollTo(0, 0);
    });
    $('today-start').addEventListener('click', startToday);
    $('quick-wrong').addEventListener('click', () => Object.keys(WRONG.items).length ? startWrong() : toast('暂无错题'));
    $('quick-random').addEventListener('click', startRandom);
    $('wrong-start').addEventListener('click', () => startWrong());
    $('countdown').addEventListener('click', editExamDate);
    $('exam-date-btn').addEventListener('click', editExamDate);
    document.body.addEventListener('click', e => {
      const kp = e.target.closest('[data-kp]'); if (kp && !$('practice').contains(kp)) return startTopic(kp.dataset.kp);
      const wk = e.target.closest('[data-wrongkp]'); if (wk) return startWrong(wk.dataset.wrongkp);
      const del = e.target.closest('[data-del]'); if (del) { delete WRONG.items[del.dataset.del]; saveWrong(); renderWrong(); toast('已移出错题本'); }
    });
    $('pr-close').addEventListener('click', closeSession);
    $('pr-body').addEventListener('click', e => {
      if (!S) return;
      const q = S.questions[S.idx];
      const opt = e.target.closest('.opt');
      if (opt && !S.state.answered) {
        const i = +opt.dataset.i;
        if (q.type === '多选题') { S.state.picked.has(i) ? S.state.picked.delete(i) : S.state.picked.add(i); opt.classList.toggle('picked'); }
        else judge(i);
        return;
      }
      const key = e.target.closest('[data-key]'); if (key) { const inp = $('q-input'); inp.value += key.dataset.key; inp.focus(); return; }
      if (e.target.id === 'q-submit') { if (q.type === '多选题') { if (!S.state.picked.size) return toast('请先选择'); judge(); } else { const v = $('q-input').value; if (!v.trim()) return toast('请先输入答案'); judge(v); } return; }
      if (e.target.id === 'q-giveup') return judge(null, true);
      if (e.target.id === 'q-hint') { e.target.outerHTML = `<span class="hint">提示：${esc(q.hint)}</span>`; return; }
      if (e.target.id === 'q-next') { S.idx++; return renderQuestion(); }
      if (e.target.id === 'sum-back') return closeSession();
      if (e.target.id === 'sum-wrong') { closeSession(); return startWrong(); }
      if (e.target.id === 'sum-more') {
        if (S.mode === 'topic') { const k = S.kp; return startTopic(k); }
        if (S.mode === 'today') { closeSession(); return startToday(); }
      }
    });
    document.addEventListener('keydown', e => {
      if (!S || $('practice').hidden) return;
      if (e.key === 'Enter') {
        if (S.state && S.state.answered) { const n = $('q-next'); if (n) n.click(); }
        else { const sb = $('q-submit'); if (sb) sb.click(); }
        e.preventDefault();
      } else if (!S.state.answered && /^[a-dA-D1-4]$/.test(e.key) && document.activeElement.id !== 'q-input') {
        const i = /\d/.test(e.key) ? +e.key - 1 : 'abcd'.indexOf(e.key.toLowerCase());
        const b = document.querySelector(`.opt[data-i="${i}"]`); if (b) b.click();
      } else if (e.key === 'Escape') closeSession();
    });
  }

  async function init() {
    bind();
    renderCountdown();
    await loadBank();
    migrateWrong();
    refresh();
  }
  document.addEventListener('DOMContentLoaded', init);
  window.MathApp = { KPS, KP, SCHEDULE, buildToday };
})();
