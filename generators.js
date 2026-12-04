/* 高考数学 · 变式题生成器
 * 每个知识点（topic-tree.json 中的子知识点，id = 模块id-序号）对应一个生成函数。
 * 每次调用随机生成一道新题，答案由程序计算，保证正确；题量不限，可反复刷。
 */
(function () {
  'use strict';

  // ---------- 基础工具 ----------
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const nz = (a, b) => { let v; do { v = int(a, b); } while (v === 0); return v; };
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; };
  const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
  const A = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r *= n - i; return r; };
  const C = (n, k) => (k < 0 || k > n ? 0 : A(n, k) / fact(k));
  const distinctPair = (a, b) => { const x = int(a, b); let y; do { y = int(a, b); } while (y === x); return [x, y]; };

  const m = n => (n < 0 ? '−' + Math.abs(n) : String(n));
  const fr = (p, q = 1) => {
    if (q < 0) { p = -p; q = -q; }
    const g = gcd(p, q); p /= g; q /= g;
    return q === 1 ? m(p) : (p < 0 ? '−' : '') + Math.abs(p) + '/' + q;
  };
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', 'n': 'ⁿ' };
  const SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', 'n': 'ₙ' };
  const sup = s => String(s).split('').map(c => SUP[c] || c).join('');
  const sub = s => String(s).split('').map(c => SUB[c] || c).join('');
  // 多项式（系数从高次到低次）
  function poly(cs, v = 'x') {
    const deg = cs.length - 1; let s = '';
    cs.forEach((c, i) => {
      const d = deg - i; if (!c) return;
      const abs = Math.abs(c);
      let t = (abs === 1 && d > 0) ? '' : String(abs);
      if (d > 0) t += v + (d > 1 ? sup(d) : '');
      s += s === '' ? (c < 0 ? '−' : '') + t : (c < 0 ? '−' : '+') + t;
    });
    return s || '0';
  }
  const xm = (a, v = 'x') => (a === 0 ? v : a > 0 ? v + '−' + a : v + '+' + (-a)); // x−a
  const par = n => (n < 0 ? '(' + m(n) + ')' : String(n));
  const sg = n => (n < 0 ? '−' + Math.abs(n) : '+' + n);
  function sqrtParts(n) { let out = 1, inn = n; for (let k = 2; k * k <= inn; k++) { while (inn % (k * k) === 0) { inn /= k * k; out *= k; } } return [out, inn]; }
  // (p/q)·√r
  function rad(p, q, r) {
    if (r === 0 || p === 0) return '0';
    const [o, i] = sqrtParts(r); p *= o;
    if (q < 0) { p = -p; q = -q; }
    const g = gcd(p, q); p /= g; q /= g;
    if (i === 1) return fr(p, q);
    const sign = p < 0 ? '−' : ''; const ap = Math.abs(p);
    return sign + (ap === 1 ? '' : ap) + '√' + i + (q === 1 ? '' : '/' + q);
  }
  const sqrtStr = n => rad(1, 1, n);
  const piStr = (p, q = 1) => {
    if (p === 0) return '0';
    if (q < 0) { p = -p; q = -q; }
    const g = gcd(p, q); p /= g; q /= g;
    const sign = p < 0 ? '−' : ''; const ap = Math.abs(p);
    return sign + (ap === 1 ? '' : ap) + 'π' + (q === 1 ? '' : '/' + q);
  };
  const cx = (re, im) => { // 复数
    if (im === 0) return m(re);
    const ims = (Math.abs(im) === 1 ? '' : Math.abs(im)) + 'i';
    if (re === 0) return (im < 0 ? '−' : '') + ims;
    return m(re) + (im < 0 ? '−' : '+') + ims;
  };
  const line = (k, b) => { // y=kx+b，k、b 为整数
    let s = 'y=';
    if (k === 0) return s + m(b);
    s += k === 1 ? 'x' : k === -1 ? '−x' : m(k) + 'x';
    if (b) s += sg(b);
    return s;
  };
  const intervalSet = (l, r, lc, rc) => `{x | ${m(l)}${lc ? '≤' : '<'}x${rc ? '≤' : '<'}${m(r)}}`;

  // 分数运算 [p,q]
  const F = {
    n: (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q); return [p / g, q / g]; },
    add: (a, b) => F.n(a[0] * b[1] + b[0] * a[1], a[1] * b[1]),
    sub: (a, b) => F.n(a[0] * b[1] - b[0] * a[1], a[1] * b[1]),
    mul: (a, b) => F.n(a[0] * b[0], a[1] * b[1]),
    div: (a, b) => F.n(a[0] * b[1], a[1] * b[0]),
    s: a => fr(a[0], a[1])
  };

  // 选择题：正确答案 + 干扰项，自动去重补足 4 个
  function choice(content, ans, ds, explanation, more) {
    const set = [ans];
    for (const d of ds) { if (set.length >= 4) break; if (d != null && d !== '' && !set.includes(d)) set.push(d); }
    let g = 0;
    while (set.length < 4 && more && g++ < 60) { const d = more(); if (d != null && !set.includes(d)) set.push(d); }
    g = 0;
    while (set.length < 4 && g++ < 200) { const d = perturb(pick(set)); if (d && !set.includes(d)) set.push(d); }
    return { type: '选择题', content, options: shuffle(set), answer: ans, explanation };
  }
  // 通用干扰项：改动答案中的某个数字或符号
  function perturb(str) {
    const nums = [...str.matchAll(/\d+/g)];
    if (!nums.length || Math.random() < 0.2) return str.startsWith('−') ? str.slice(1) : '−' + str;
    const t = pick(nums), v = Math.max(1, +t[0] + nz(-3, 3));
    return str.slice(0, t.index) + v + str.slice(t.index + t[0].length);
  }
  // 数值干扰项
  const numMore = n => () => m(n + nz(-6, 6));
  const fracMore = (p, q) => () => fr(p + nz(-3, 3), q + int(0, 2));
  function fill(content, ans, explanation) { return { type: '填空题', content, options: null, answer: ans, explanation }; }
  const JUDGE = ['充分不必要条件', '必要不充分条件', '充要条件', '既不充分也不必要条件'];

  const G = {};

  // ================= 集合与常用逻辑用语 =================
  G['sets-logic-01'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const [a, b, c, d] = (() => { const s = new Set(); while (s.size < 4) s.add(int(-6, 9)); return [...s].sort((x, y) => x - y); })();
      const inter = Math.random() < 0.5;
      const A_ = `{x | ${m(a)}<x<${m(c)}}`, B_ = `{x | ${m(b)}≤x<${m(d)}}`;
      if (inter) return choice(`已知集合 A=${A_}，B=${B_}，则 A∩B=（ ）`, intervalSet(b, c, true, false),
        [intervalSet(a, d, false, false), intervalSet(b, c, false, false), intervalSet(a, b, false, true)],
        `在数轴上画出两个区间，公共部分是 ${m(b)}≤x<${m(c)}。`);
      return choice(`已知集合 A=${A_}，B=${B_}，则 A∪B=（ ）`, intervalSet(a, d, false, false),
        [intervalSet(b, c, true, false), intervalSet(a, d, true, false), intervalSet(a, c, false, false)],
        `两个区间合并后从 ${m(a)}（不含）到 ${m(d)}（不含）。`);
    }
    if (t === 2) {
      const r1 = int(-5, 3), r2 = r1 + int(2, 6);
      return fill(`已知集合 A={x | ${poly([1, -(r1 + r2), r1 * r2])}<0}，则 A∩Z 中元素的个数为____。`, String(r2 - r1 - 1),
        `${poly([1, -(r1 + r2), r1 * r2])}=(${xm(r1)})(${xm(r2)})<0，得 ${m(r1)}<x<${m(r2)}，其中整数有 ${r2 - r1 - 1} 个。`);
    }
    const U = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const Aset = U.slice(0, 5).sort((x, y) => x - y), Bset = shuffle(U.slice(2, 9)).slice(0, 5).sort((x, y) => x - y);
    const I = Aset.filter(x => Bset.includes(x));
    const n = 2 ** I.length;
    return fill(`已知 A={${Aset.join(',')}}，B={${Bset.join(',')}}，则 A∩B 的子集个数为____。`, String(n),
      `A∩B={${I.join(',')}}，有 ${I.length} 个元素，子集个数为 2${sup(I.length)}=${n}。`);
  };

  G['sets-logic-02'] = () => {
    if (Math.random() < 0.5) {
      const r1 = int(-5, 3), r2 = r1 + int(1, 6);
      const p = poly([1, -(r1 + r2), r1 * r2]);
      return choice(`设全集 U=R，集合 A={x | ${p}<0}，则 ∁ᵤA=（ ）`, `(−∞,${m(r1)}]∪[${m(r2)},+∞)`,
        [`(−∞,${m(r1)})∪(${m(r2)},+∞)`, `[${m(r1)},${m(r2)}]`, `(${m(r1)},${m(r2)})`],
        `A=(${m(r1)},${m(r2)})，补集要包含端点：(−∞,${m(r1)}]∪[${m(r2)},+∞)。`);
    }
    const b = int(-5, 2), a = b + int(1, 4), c = a + int(1, 4);
    return choice(`设全集 U=R，A={x | x>${m(a)}}，B={x | ${m(b)}<x<${m(c)}}，则 (∁ᵤA)∩B=（ ）`, `(${m(b)},${m(a)}]`,
      [`(${m(b)},${m(a)})`, `(${m(a)},${m(c)})`, `[${m(a)},${m(c)})`],
      `∁ᵤA={x | x≤${m(a)}}，与 B 取交集得 (${m(b)},${m(a)}]。`);
  };

  G['sets-logic-03'] = () => {
    const a = nz(-4, 4), b = nz(-5, 5), k = int(1, 3);
    const items = [
      [poly([1, a, b]), '0'], ['2ˣ', 'x²'], ['ln x', xm(k)], ['sin x', 'x'], ['eˣ', 'x+' + k], ['x²', m(2 * k) + 'x'], ['|x|', xm(-k)]
    ];
    const [L, Rr] = pick(items);
    const dom = pick(['x∈R', 'x>0', `x≥${k}`]);
    const q = pick(['∀', '∃']), q2 = q === '∀' ? '∃' : '∀';
    const rels = { '>': '≤', '≥': '<', '<': '≥', '≤': '>' };
    const wrongNeg = { '>': '<', '≥': '≤', '<': '>', '≤': '≥' };
    const r = pick(Object.keys(rels));
    const P = `${q}${dom}，${L}${r}${Rr}`;
    return choice(`命题“${P}”的否定是（ ）`, `${q2}${dom}，${L}${rels[r]}${Rr}`,
      [`${q}${dom}，${L}${rels[r]}${Rr}`, `${q2}${dom}，${L}${r}${Rr}`, `${q2}${dom}，${L}${wrongNeg[r]}${Rr}`],
      `否定命题：量词 ${q} 改为 ${q2}，范围不变，结论“${r}”改为“${rels[r]}”。`);
  };

  G['sets-logic-04'] = () => {
    // 用开区间比较包含关系
    const mk = () => { const l = int(-6, 4); return { l, r: l + int(1, 6) }; };
    let P = mk(), Q = mk();
    const mode = int(1, 4);
    if (mode === 1) { Q = { l: P.l - int(0, 2), r: P.r + int(1, 2) }; }       // P⊊Q
    else if (mode === 2) { P = { l: Q.l - int(0, 2), r: Q.r + int(1, 2) }; }  // Q⊊P
    else if (mode === 3) { Q = { ...P }; }
    else { Q = { l: P.l + int(1, 3), r: P.r + int(1, 4) }; if (Q.l >= P.r) Q.l = P.r - 1; }
    const show = (I, alt) => {
      const s = I.l + I.r;
      if (alt === 1 && s % 2 === 0) return `|${xm(s / 2)}|<${(I.r - I.l) / 2}`;
      if (alt === 2) return `${poly([1, -(I.l + I.r), I.l * I.r])}<0`;
      return `${m(I.l)}<x<${m(I.r)}`;
    };
    const pIn = Q.l <= P.l && P.r <= Q.r, qIn = P.l <= Q.l && Q.r <= P.r;
    const ans = pIn && qIn ? JUDGE[2] : pIn ? JUDGE[0] : qIn ? JUDGE[1] : JUDGE[3];
    const ps = show(P, mode === 3 ? 0 : int(0, 2)), qs = show(Q, mode === 3 ? 2 : 0);
    return choice(`设 p：${ps}，q：${qs}，则 p 是 q 的（ ）`, ans, JUDGE.filter(x => x !== ans),
      `p 对应 (${m(P.l)},${m(P.r)})，q 对应 (${m(Q.l)},${m(Q.r)})。小范围能推出大范围：${pIn && qIn ? '两集合相等，互相可推' : pIn ? 'p 的集合是 q 的真子集，p⇒q 但 q⇏p' : qIn ? 'q 的集合是 p 的真子集，q⇒p 但 p⇏q' : '互不包含，都推不出'}。`);
  };

  G['sets-logic-05'] = () => {
    const k = nz(-4, 4), k2 = k * k;
    if (Math.random() < 0.5) {
      return choice(`若命题“∃x∈R，${poly([1, 2 * k, 0]).replace(/$/, '')}+m≤0”是假命题，则实数 m 的取值范围是（ ）`, `m>${k2}`,
        [`m≥${k2}`, `m<${k2}`, `m≤${k2}`],
        `原命题为假 ⇔ ∀x∈R，x²${sg(2 * k)}x+m>0 恒成立 ⇔ Δ=${4 * k2}−4m<0 ⇔ m>${k2}。`);
    }
    return choice(`若命题“∀x∈R，${poly([1, 2 * k, 0])}+m≥0”是真命题，则实数 m 的取值范围是（ ）`, `m≥${k2}`,
      [`m>${k2}`, `m≤${k2}`, `m≥${2 * k2}`],
      `二次函数开口向上，恒 ≥0 ⇔ Δ=${4 * k2}−4m≤0 ⇔ m≥${k2}。`);
  };

  // ================= 复数 =================
  G['complex-01'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const a = nz(-4, 4), b = nz(-4, 4), c = nz(-4, 4), d = nz(-4, 4);
      const re = a * c - b * d, im = a * d + b * c;
      return choice(`(${cx(a, b)})(${cx(c, d)})=（ ）`, cx(re, im),
        [cx(a * c + b * d, a * d - b * c), cx(re, -im), cx(a * c, b * d), cx(-re, im)],
        `展开：${m(a * c)}${sg(a * d)}i${sg(b * c)}i${sg(b * d)}i²，i²=−1，得 ${cx(re, im)}。`, () => cx(re + nz(-3, 3), im));
    }
    if (t === 2) {
      const p = nz(-4, 4), q = nz(-4, 4), c = nz(-3, 3), d = nz(-3, 3);
      const re = p * c - q * d, im = p * d + q * c;
      return choice(`(${cx(re, im)})/(${cx(c, d)})=（ ）`, cx(p, q),
        [cx(p, -q), cx(q, p), cx(-p, q), cx(-q, -p)],
        `分子分母同乘分母的共轭 ${cx(c, -d)}：分母变为 ${c * c + d * d}，化简得 ${cx(p, q)}。`);
    }
    const n = int(5, 2030), k = int(1, 3);
    const pw = e => [[1, 0], [0, 1], [-1, 0], [0, -1]][((e % 4) + 4) % 4];
    const u = pw(n), v = pw(n + k);
    return choice(`i${sup(n)}+i${sup(n + k)}=（ ）`, cx(u[0] + v[0], u[1] + v[1]),
      ['0', '2', '2i', '1+i', '−1−i', '1−i', '−1+i', '−2', '−2i'].filter(s => s !== cx(u[0] + v[0], u[1] + v[1])).slice(0, 8).sort(() => Math.random() - 0.5),
      `iⁿ 以 4 为周期：i${sup(n)}=i${sup(n % 4)}=${cx(u[0], u[1])}，i${sup(n + k)}=i${sup((n + k) % 4)}=${cx(v[0], v[1])}。`);
  };

  G['complex-02'] = () => {
    const triples = [[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5]];
    const [p0, q0] = pick(triples), p = p0 * pick([1, -1]), q = q0 * pick([1, -1]);
    const c = nz(-3, 3), d = nz(-3, 3);
    const re = p * c - q * d, im = p * d + q * c;
    const mod = Math.round(Math.hypot(p, q));
    if (Math.random() < 0.5) {
      return fill(`若复数 z 满足 z(${cx(c, d)})=${cx(re, im)}，则 |z|=____。`, String(mod),
        `z=(${cx(re, im)})/(${cx(c, d)})=${cx(p, q)}，|z|=√(${p * p}+${q * q})=${mod}。（也可用 |z|=|${cx(re, im)}|/|${cx(c, d)}|）`);
    }
    return choice(`若复数 z 满足 z(${cx(c, d)})=${cx(re, im)}，则 z 的共轭复数 z̄=（ ）`, cx(p, -q),
      [cx(p, q), cx(-p, q), cx(q, -p)],
      `先求 z=${cx(p, q)}，共轭复数虚部变号：z̄=${cx(p, -q)}。`);
  };

  G['complex-03'] = () => {
    let a, b, c, d, re, im;
    do { a = nz(-4, 4); b = nz(-4, 4); c = nz(-3, 3); d = nz(-3, 3); re = a * c - b * d; im = a * d + b * c; } while (!re || !im);
    const conj = Math.random() < 0.4;
    const y = conj ? -im : im;
    const Qd = re > 0 ? (y > 0 ? '第一象限' : '第四象限') : (y > 0 ? '第二象限' : '第三象限');
    return choice(`复数 z=(${cx(a, b)})(${cx(c, d)})，则${conj ? ' z̄ ' : ' z '}在复平面内对应的点位于（ ）`, Qd,
      ['第一象限', '第二象限', '第三象限', '第四象限'].filter(x => x !== Qd),
      `z=${cx(re, im)}${conj ? `，z̄=${cx(re, -im)}` : ''}，对应点 (${m(re)},${m(y)})，在${Qd}。`);
  };

  G['complex-04'] = () => {
    const a = nz(-3, 3), b = int(1, 4);
    const p = -2 * a, q = a * a + b * b;
    if (Math.random() < 0.5) {
      return choice(`已知 ${cx(a, b)} 是关于 x 的实系数方程 x²+px+q=0 的一个根，则（ ）`, `p=${m(p)}，q=${q}`,
        [`p=${m(-p)}，q=${q}`, `p=${m(p)}，q=${m(a * a - b * b)}`, `p=${m(-p)}，q=${m(a * a - b * b)}`],
        `实系数方程的虚根成对出现，另一根为 ${cx(a, -b)}。两根之和 ${m(2 * a)}=−p，两根之积 ${par(a)}²+${b}²=${q}=q。`);
    }
    return choice(`方程 ${poly([1, p, q])}=0 在复数范围内的解为（ ）`, `x=${cx(a, b)} 或 x=${cx(a, -b)}`,
      [`x=${cx(-a, b)} 或 x=${cx(-a, -b)}`, `x=${cx(a, b + 1)} 或 x=${cx(a, -b - 1)}`, `x=${m(a + b)} 或 x=${m(a - b)}`],
      `配方：(${xm(a)})²=${m(-b * b)}，${xm(a)}=±${b === 1 ? '' : b}i，故 x=${cx(a, b)} 或 ${cx(a, -b)}。`);
  };

  // ================= 不等式 =================
  G['inequality-01'] = () => {
    const t = int(1, 3);
    const r1 = int(-6, 4), r2 = r1 + int(1, 6), P = poly([1, -(r1 + r2), r1 * r2]);
    const inside = intervalSet(r1, r2, false, false), outside = `{x | x<${m(r1)} 或 x>${m(r2)}}`;
    if (t === 1) return choice(`不等式 ${P}<0 的解集是（ ）`, inside, [outside, intervalSet(r1, r2, true, true), intervalSet(-r2, -r1, false, false)],
      `因式分解 (${xm(r1)})(${xm(r2)})<0，取两根之间：${m(r1)}<x<${m(r2)}。`);
    if (t === 2) return choice(`不等式 ${poly([-1, r1 + r2, -r1 * r2])}<0 的解集是（ ）`, outside, [inside, `{x | x≤${m(r1)} 或 x≥${m(r2)}}`, intervalSet(r1, r2, true, true)],
      `两边乘 −1 变号：${P}>0，取两根之外：x<${m(r1)} 或 x>${m(r2)}。`);
    const a = int(-5, 4), b = a + int(1, 5), flip = Math.random() < 0.5;
    const [num, den] = flip ? [b, a] : [a, b];
    // (x−num)/(x−den)≤0
    const lo = Math.min(num, den), hi = Math.max(num, den);
    const ans = intervalSet(lo, hi, lo === num, hi === num);
    return choice(`不等式 (${xm(num)})/(${xm(den)})≤0 的解集是（ ）`, ans,
      [intervalSet(lo, hi, true, true), intervalSet(lo, hi, false, false), `{x | x<${m(lo)} 或 x≥${m(hi)}}`, intervalSet(lo, hi, lo !== num, hi !== num)],
      `等价于 (${xm(num)})(${xm(den)})≤0 且 x≠${m(den)}，所以 ${m(den)} 取不到、${m(num)} 能取到。`);
  };

  G['inequality-02'] = () => {
    const a = int(-5, 5), b = int(1, 6);
    const t = int(1, 3);
    if (t === 1) return choice(`不等式 |${xm(a)}|<${b} 的解集是（ ）`, intervalSet(a - b, a + b, false, false),
      [intervalSet(-a - b, -a + b, false, false), `{x | x<${m(a - b)} 或 x>${m(a + b)}}`, intervalSet(a - b, a + b, true, true)],
      `−${b}<${xm(a)}<${b}，得 ${m(a - b)}<x<${m(a + b)}。`);
    if (t === 2) return choice(`不等式 |${xm(a)}|≥${b} 的解集是（ ）`, `{x | x≤${m(a - b)} 或 x≥${m(a + b)}}`,
      [intervalSet(a - b, a + b, true, true), `{x | x<${m(a - b)} 或 x>${m(a + b)}}`, `{x | x≤${m(-a - b)} 或 x≥${m(-a + b)}}`],
      `${xm(a)}≥${b} 或 ${xm(a)}≤−${b}，得 x≥${m(a + b)} 或 x≤${m(a - b)}。`);
    const [p, q] = distinctPair(-6, 6);
    return fill(`若不等式 |${xm(p)}|+|${xm(q)}|≥k 对一切实数 x 恒成立，则 k 的最大值为____。`, String(Math.abs(p - q)),
      `|${xm(p)}|+|${xm(q)}|≥|(${xm(p)})−(${xm(q)})|=${Math.abs(p - q)}，最小值为 ${Math.abs(p - q)}，所以 k≤${Math.abs(p - q)}。`);
  };

  G['inequality-03'] = () => {
    const t = int(1, 4);
    if (t === 1) {
      const k = int(1, 6);
      return fill(`当 x>0 时，x+${k * k}/x 的最小值为____。`, String(2 * k), `x+${k * k}/x≥2√(x·${k * k}/x)=${2 * k}，当且仅当 x=${k} 时取等号。`);
    }
    if (t === 2) {
      const k = int(1, 5), c = int(1, 5);
      return fill(`当 x>${c} 时，x+${k * k}/(x−${c}) 的最小值为____。`, String(2 * k + c),
        `x+${k * k}/(x−${c})=(x−${c})+${k * k}/(x−${c})+${c}≥2×${k}+${c}=${2 * k + c}，当 x=${c + k} 时取等号。`);
    }
    if (t === 3) {
      const s = 2 * int(1, 6);
      return fill(`已知 a>0，b>0，a+b=${s}，则 ab 的最大值为____。`, String(s * s / 4), `ab≤((a+b)/2)²=${s * s / 4}，当 a=b=${s / 2} 时取等号。`);
    }
    const [p, q] = [int(1, 3), int(1, 4)];
    return fill(`已知 a>0，b>0，a+b=1，则 ${p * p}/a+${q * q}/b 的最小值为____。`, String((p + q) ** 2),
      `(${p * p}/a+${q * q}/b)(a+b)=${p * p + q * q}+${p * p}b/a+${q * q}a/b≥${p * p + q * q}+2×${p * q}=${(p + q) ** 2}。`);
  };

  G['inequality-04'] = () => {
    const t = int(1, 3), k = int(1, 5);
    if (t === 1) return choice(`若不等式 x²+ax+${k * k}>0 对一切实数 x 恒成立，则 a 的取值范围是（ ）`, `(${m(-2 * k)},${2 * k})`,
      [`[${m(-2 * k)},${2 * k}]`, `(${m(-k)},${k})`, `(−∞,${m(-2 * k)})∪(${2 * k},+∞)`],
      `开口向上恒为正 ⇔ Δ=a²−${4 * k * k}<0 ⇔ ${m(-2 * k)}<a<${2 * k}。`);
    if (t === 2) return choice(`若对任意 x>0，x+${k * k}/x≥a 恒成立，则 a 的取值范围是（ ）`, `(−∞,${2 * k}]`,
      [`(−∞,${2 * k})`, `[${2 * k},+∞)`, `(−∞,${k}]`],
      `恒成立 ⇔ a≤(x+${k * k}/x) 的最小值 ${2 * k}。`);
    const c = int(2, 5), all = Math.random() < 0.5;
    return choice(`若${all ? '对任意' : '存在'} x∈[1,${c}]，使 x²−a≤0 成立，则 a 的取值范围是（ ）`, all ? `[${c * c},+∞)` : '[1,+∞)',
      all ? ['[1,+∞)', `(${c * c},+∞)`, `(−∞,${c * c}]`] : [`[${c * c},+∞)`, '(1,+∞)', '(−∞,1]'],
      all ? `“任意”要求 a≥x² 的最大值 ${c * c}。` : `“存在”只需 a≥x² 的最小值 1。`);
  };

  G['inequality-05'] = () => {
    const items = [
      ['1+2+3+…+n=n(n+1)/2', 'k+1', ['k', 'k+2', '(k+1)(k+2)/2']],
      ['1+3+5+…+(2n−1)=n²', '2k+1', ['2k−1', '2k+3', '(k+1)²']],
      ['1²+2²+…+n²=n(n+1)(2n+1)/6', '(k+1)²', ['k²', '(k+1)³', '2k+1']],
      ['1+2+2²+…+2ⁿ⁻¹=2ⁿ−1', '2ᵏ', ['2ᵏ⁺¹', '2ᵏ⁻¹', '2ᵏ+1']],
      ['1+2+3+…+2n=n(2n+1)', '(2k+1)+(2k+2)', ['2k+1', '2k+2', '2k+3']],
      ['1/(n+1)+1/(n+2)+…+1/(2n)>13/24（n≥2）', '1/(2k+1)+1/(2k+2)−1/(k+1)', ['1/(2k+2)', '1/(2k+1)+1/(2k+2)', '1/(2k+1)−1/(k+1)']],
      ['1×2+2×3+…+n(n+1)=n(n+1)(n+2)/3', '(k+1)(k+2)', ['k(k+1)', '(k+2)(k+3)', '(k+1)²']]
    ];
    if (Math.random() < 0.75) {
      const [eq, ans, ds] = pick(items);
      return choice(`用数学归纳法证明 ${eq} 时，由 n=k 到 n=k+1，等式（不等式）左边需要变化的是（ ）`, ans, ds,
        `把 n=k+1 时的左边写出来，与 n=k 时的左边逐项对比即可。`);
    }
    const base = [['2ⁿ>n²（n∈N*，n≥n₀）', '5'], ['2ⁿ>2n+1（n∈N*，n≥n₀）', '3'], ['3ⁿ>n³（n∈N*，n≥n₀）', '4'], ['n!>2ⁿ（n∈N*，n≥n₀）', '4']];
    const [s, n0] = pick(base);
    return fill(`用数学归纳法证明 ${s}，n₀ 应取的最小正整数是____。`, n0, `逐个代入 n=1,2,3,… 检验，第一个使不等式成立且之后都成立的 n 是 ${n0}。`);
  };

  // ================= 函数 =================
  G['functions-01'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const a = nz(-3, 3), b = int(-5, 5), c = int(-4, 4), x0 = int(-3, 3);
      const g = x0 * x0 + c, ans = a * g + b;
      return fill(`已知 f(x)=${poly([a, b])}，g(x)=${poly([1, 0, c])}，则 f(g(${m(x0)}))=____。`, m(ans), `g(${m(x0)})=${g}，f(${m(g)})=${m(a)}×${g === 0 ? 0 : '(' + m(g) + ')'}${sg(b)}=${m(ans)}。`);
    }
    if (t === 2) {
      const b = int(-4, 4), c = int(-4, 4);
      const ans = poly([1, b - 2, 1 - b + c]);
      return choice(`已知 f(x+1)=${poly([1, b, c])}，则 f(x)=（ ）`, ans,
        [poly([1, b + 2, 1 + b + c]), poly([1, b, c - 1]), poly([1, b - 2, c])],
        `令 t=x+1，则 x=t−1，f(t)=(t−1)²${b ? sg(b) + '(t−1)' : ''}${c ? sg(c) : ''}=${poly([1, b - 2, 1 - b + c], 't')}。`);
    }
    const k = nz(-4, 4), b = int(-5, 5), n = int(3, 6);
    return fill(`一次函数 f(x) 满足 f(1)=${m(k + b)}，f(2)=${m(2 * k + b)}，则 f(${n})=____。`, m(k * n + b),
      `设 f(x)=kx+b，联立得 k=${m(k)}，b=${m(b)}，f(${n})=${m(k * n + b)}。`);
  };

  G['functions-02'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const a = int(-4, 3), b = a + int(1, 4);
      return choice(`函数 f(x)=√(${xm(a)})/(${xm(b)}) 的定义域是（根号只作用于分子）（ ）`, `[${m(a)},${m(b)})∪(${m(b)},+∞)`,
        [`(${m(a)},${m(b)})∪(${m(b)},+∞)`, `[${m(a)},+∞)`, `(${m(b)},+∞)`],
        `${xm(a)}≥0 且 ${xm(b)}≠0。`);
    }
    if (t === 2) {
      const a = int(-4, 3), b = a + int(1, 5);
      return choice(`函数 y=ln(${xm(a)})+√(${m(b)}−x) 的定义域是（ ）`, `(${m(a)},${m(b)}]`,
        [`[${m(a)},${m(b)}]`, `(${m(a)},${m(b)})`, `[${m(a)},${m(b)})`],
        `对数要求 x>${m(a)}，根号要求 x≤${m(b)}。`);
    }
    const k = nz(-4, 4), c = int(-3, 6);
    return choice(`函数 y=${poly([1, -2 * k, c])} 的值域是（ ）`, `[${m(c - k * k)},+∞)`,
      [`(${m(c - k * k)},+∞)`, `[${m(c)},+∞)`, `[${m(c + k * k)},+∞)`],
      `配方 y=(${xm(k)})²${sg(c - k * k)}，最小值 ${m(c - k * k)}。`);
  };

  G['functions-03'] = () => {
    const pool = [
      ['y=x³', 'odd', 'inc'], ['y=x|x|', 'odd', 'inc'], ['y=2ˣ−2⁻ˣ', 'odd', 'inc'], ['y=x+1/x', 'odd', 'none'],
      ['y=−x³', 'odd', 'dec'], ['y=1/x', 'odd', 'dec'], ['y=sin x', 'odd', 'none'], ['y=x²', 'even', 'inc'],
      ['y=|x|', 'even', 'inc'], ['y=cos x', 'even', 'none'], ['y=ln|x|', 'even', 'inc'], ['y=2^|x|', 'even', 'inc'],
      ['y=−x²', 'even', 'dec'], ['y=1/x²', 'even', 'dec'], ['y=eˣ', 'neither', 'inc'], ['y=ln x', 'neither', 'inc'],
      ['y=x²+x', 'neither', 'inc'], ['y=(1/2)ˣ', 'neither', 'dec'], ['y=√x', 'neither', 'inc'], ['y=x−1/x', 'odd', 'inc']
    ];
    const t = int(1, 3);
    if (t === 1) {
      const par = pick(['odd', 'even']), mono = pick(['inc', 'dec']);
      const good = pool.filter(p => p[1] === par && p[2] === mono), bad = shuffle(pool.filter(p => !(p[1] === par && p[2] === mono)));
      const g = pick(good);
      return choice(`下列函数中，既是${par === 'odd' ? '奇' : '偶'}函数又在 (0,+∞) 上单调递${mono === 'inc' ? '增' : '减'}的是（ ）`, g[0], bad.slice(0, 3).map(b => b[0]),
        `${g[0]} 是${par === 'odd' ? '奇' : '偶'}函数，且在 (0,+∞) 上单调递${mono === 'inc' ? '增' : '减'}；其余选项奇偶性或单调性不符。`);
    }
    if (t === 2) {
      const k = int(-4, 4), a = int(1, 5);
      return fill(`已知 f(x) 是定义在 R 上的奇函数，当 x>0 时 f(x)=${poly([1, k, 0])}，则 f(${m(-a)})=____。`, m(-(a * a + k * a)),
        `f(${m(-a)})=−f(${a})=−(${a * a}${k ? sg(k * a) : ''})=${m(-(a * a + k * a))}。`);
    }
    const c = nz(-5, 5);
    return fill(`若函数 f(x)=(x+a)(${xm(c)}) 为偶函数，则 a=____。`, m(c), `展开得 f(x)=x²+(a${sg(-c)})x${sg(-c)}a，偶函数的一次项系数为 0，所以 a=${m(c)}。`);
  };

  G['functions-04'] = () => {
    if (Math.random() < 0.3) {
      const a = int(1, 6);
      return fill(`已知函数 f(x) 满足 f(x+${a})=−f(x)，则 f(x) 的最小正周期为____。`, String(2 * a), `f(x+${2 * a})=−f(x+${a})=f(x)，所以周期为 ${2 * a}。`);
    }
    const T = pick([4, 6]), h = T / 2;
    const k = int(1, 3), c = int(-2, 3);
    const fpos = x => k * x * x + c;          // (0, T/2) 上 f(x)=kx²+c
    let n, r;
    do { n = int(T + 1, 60) * pick([1, -1]); r = ((n % T) + T) % T; } while (r === 0 || r === h);
    const val = r < h ? fpos(r) : -fpos(T - r);
    const step = r < h ? `f(${m(n)})=f(${r})=${val}` : `f(${m(n)})=f(${r - T})=−f(${T - r})=${m(val)}`;
    return fill(`已知 f(x) 是定义在 R 上的奇函数，且 f(x+${T})=f(x)，当 0<x<${h} 时，f(x)=${poly([k, 0, c])}，则 f(${m(n)})=____。`, m(val),
      `周期为 ${T}：${step}。`);
  };

  G['functions-05'] = () => {
    const t = int(1, 4);
    if (t === 1) {
      const b = pick([2, 3, 5]), k = int(1, 3), Q = pick([3, 6, 7, 10, 11].filter(x => x % b));
      return fill(`log${sub(b)}${Q * b ** k}−log${sub(b)}${Q}=____。`, String(k), `log${sub(b)}(${Q * b ** k}/${Q})=log${sub(b)}${b ** k}=${k}。`);
    }
    if (t === 2) {
      const x = pick(['0.2', '0.3', '0.4', '0.6', '0.7']);
      const L = shuffle(['a', 'b', 'c']);
      const vals = { [L[0]]: `2^${x}`, [L[1]]: `${x}²`, [L[2]]: `log₂${x}` };
      const ans = `${L[0]}>${L[1]}>${L[2]}`;
      const perms = [[0, 2, 1], [1, 0, 2], [2, 1, 0], [1, 2, 0]].map(p => p.map(i => L[i]).join('>'));
      return choice(`设 a=${vals.a}，b=${vals.b}，c=${vals.c}，则 a，b，c 的大小关系是（ ）`, ans, perms,
        `2^${x}>2⁰=1；0<${x}²<1；log₂${x}<log₂1=0。所以 ${ans}。`);
    }
    if (t === 3) {
      const p = int(2, 4), q = int(2, 4);
      const [a, b] = pick([[2, 3], [3, 2], [2, 5], [5, 2], [3, 5]]);
      return fill(`log${sub(a)}${b ** p}·log${sub(b)}${a ** q}=____。`, String(p * q), `原式=${p}log${sub(a)}${b}·${q}log${sub(b)}${a}=${p * q}·(lg${b}/lg${a})·(lg${a}/lg${b})=${p * q}。`);
    }
    const k = int(2, 9), e = int(1, 3);
    return fill(`2^(log₂${k}+${e})=____。`, String(k * 2 ** e), `2^(log₂${k})·2${sup(e)}=${k}×${2 ** e}=${k * 2 ** e}。`);
  };

  G['functions-06'] = () => {
    if (Math.random() < 0.6) {
      const forms = [
        { s: k => `ln x+2x−${k}`, f: (x, k) => Math.log(x) + 2 * x - k },
        { s: k => `2ˣ+x−${k}`, f: (x, k) => 2 ** x + x - k },
        { s: k => `ln x+x−${k}`, f: (x, k) => Math.log(x) + x - k },
        { s: k => `x³+x−${k}`, f: (x, k) => x ** 3 + x - k }
      ];
      const F_ = pick(forms);
      let k, n;
      for (; ;) {
        k = int(3, 30);
        n = null;
        for (let i = 1; i < 30; i++) { const a = F_.f(i, k), b = F_.f(i + 1, k); if (a === 0 || b === 0) { n = null; break; } if (a < 0 && b > 0) { n = i; break; } }
        if (n) break;
      }
      const iv = i => `(${i},${i + 1})`;
      return choice(`函数 f(x)=${F_.s(k)} 的零点所在区间是（ ）`, iv(n), [iv(n - 1 > 0 ? n - 1 : n + 2), iv(n + 1), iv(n + 2 === n + 1 ? n + 3 : n + 3)].concat([iv(n + 4)]),
        `f(x) 单调递增，f(${n})≈${F_.f(n, k).toFixed(2)}<0，f(${n + 1})≈${F_.f(n + 1, k).toFixed(2)}>0，零点在 (${n},${n + 1})。`);
    }
    const a = int(1, 4), a2 = a * a, kk = pick([0, int(1, a2 - 1), a2, a2 + int(1, 5)]);
    const cnt = kk === 0 ? 2 : kk < a2 ? 4 : kk === a2 ? 3 : 2;
    return fill(`方程 |x²−${a2}|=${kk} 的实数解的个数为____。`, String(cnt),
      `画 y=|x²−${a2}| 的图像（W 形，中间峰高 ${a2}），与直线 y=${kk} 的交点有 ${cnt} 个。`);
  };

  G['functions-07'] = () => {
    const p = int(-4, 4), q = int(-5, 5);
    const f = x => (x < 0 ? x + p : x * x + q);
    const fs = `f(x)={ x${sg(p)}，x<0；x²${sg(q)}，x≥0 }`.replace('x+0', 'x').replace('x²+0', 'x²');
    if (Math.random() < 0.6) {
      const c = int(-5, 4), v = f(c), w = f(v);
      return fill(`已知 ${fs}，则 f(f(${m(c)}))=____。`, m(w), `f(${m(c)})=${m(v)}，f(${m(v)})=${m(w)}。（注意每次先判断自变量属于哪一段）`);
    }
    const c = int(-6, -1), target = c + p; // 左段解
    const sols = [c];
    const r = target - q; if (r >= 0) { const s = Math.sqrt(r); if (Number.isInteger(s)) sols.push(s); else sols.push(null); }
    if (sols.includes(null)) return G['functions-07']();
    const ans = sols.sort((x, y) => x - y).map(m).join(' 或 ');
    return choice(`已知 ${fs}，若 f(a)=${m(target)}，则 a=（ ）`, ans,
      [m(c), sols.length > 1 ? m(sols[1]) : m(-c), sols.length > 1 ? m(c) + ' 或 ' + m(-sols[1]) : m(c) + ' 或 ' + m(-c)],
      `分段求解：a<0 时 a${sg(p)}=${m(target)} 得 a=${m(c)}；a≥0 时 a²${sg(q)}=${m(target)}${r >= 0 ? ` 得 a=${Math.sqrt(r)}` : ' 无解'}。`);
  };

  // ================= 三角函数 =================
  const SPECIAL = { 30: [1, 2, 1], 45: [1, 2, 2], 60: [1, 2, 3], 90: [1, 1, 1], 120: [1, 2, 3], 135: [1, 2, 2], 150: [1, 2, 1] }; // sin = p/q·√r
  const COS = { 30: [1, 2, 3], 45: [1, 2, 2], 60: [1, 2, 1], 90: [0, 1, 1], 120: [-1, 2, 1], 135: [-1, 2, 2], 150: [-1, 2, 3] };
  const degPi = d => piStr(d, 180);

  G['trig-01'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const d = pick([15, 18, 36, 72, 75, 105, 108, 135, 150, 210, 225, 240, 300, 315, 330]);
      return choice(`${d}° 化为弧度是（ ）`, degPi(d), [degPi(d * 2), degPi(180 - d), piStr(d, 360), piStr(d, 90)].filter(Boolean),
        `${d}°=${d}×π/180=${degPi(d)}。`);
    }
    if (t === 2) {
      const [p, q] = pick([[1, 3], [2, 3], [1, 6], [5, 6], [1, 4], [3, 4], [1, 2]]), r = int(2, 9);
      const area = Math.random() < 0.5;
      if (area) return choice(`扇形的圆心角为 ${piStr(p, q)}，半径为 ${r}，则扇形面积为（ ）`, piStr(p * r * r, 2 * q),
        [piStr(p * r, q), piStr(p * r * r, q), piStr(p * r, 2 * q)], `S=½αr²=½×${piStr(p, q)}×${r * r}=${piStr(p * r * r, 2 * q)}。`);
      return choice(`扇形的圆心角为 ${piStr(p, q)}，半径为 ${r}，则扇形弧长为（ ）`, piStr(p * r, q),
        [piStr(p * r * r, 2 * q), piStr(p * r, 2 * q), piStr(p * r * r, q)], `l=αr=${piStr(p, q)}×${r}=${piStr(p * r, q)}。`);
    }
    const d = int(1, 7) * 360 + int(1, 35) * 10, neg = Math.random() < 0.5;
    const ans = neg ? (360 - d % 360) % 360 : d % 360;
    return fill(`与 ${neg ? '−' : ''}${d}° 终边相同的最小正角是____°。`, String(ans), `终边相同的角相差 360° 的整数倍：${neg ? '−' : ''}${d}°${neg ? '+' : '−'}${neg ? Math.ceil(d / 360) * 360 : Math.floor(d / 360) * 360}°=${ans}°。`);
  };

  G['trig-02'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const [a, b, c] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [7, 24, 25]]);
      const qd = pick([2, 3, 4]);
      const ss = qd === 4 || qd === 3 ? -1 : 1, cs = qd === 2 || qd === 3 ? -1 : 1;
      const qname = { 2: '(π/2,π)', 3: '(π,3π/2)', 4: '(3π/2,2π)' }[qd];
      const ask = pick(['cos', 'tan']);
      const ans = ask === 'cos' ? fr(cs * b, c) : fr(ss * a, cs * b);
      return choice(`已知 sinα=${fr(ss * a, c)}，α∈${qname}，则 ${ask}α=（ ）`, ans,
        ask === 'cos' ? [fr(-cs * b, c), fr(cs * a, c), fr(-cs * a, c)] : [fr(-ss * a, cs * b), fr(ss * b, cs * a), fr(-ss * b, cs * a)],
        `cos²α=1−sin²α=${b * b}/${c * c}，α 在 ${qname} 时 cosα ${cs > 0 ? '>' : '<'} 0，cosα=${fr(cs * b, c)}${ask === 'tan' ? `，tanα=sinα/cosα=${ans}` : ''}。`);
    }
    if (t === 2) {
      const k = pick([-4, -3, -2, 2, 3, 4, 5]);
      if (Math.random() < 0.5) return fill(`已知 tanα=${m(k)}，则 (sinα+cosα)/(sinα−cosα)=____。`, fr(k + 1, k - 1),
        `分子分母同除以 cosα：(tanα+1)/(tanα−1)=(${m(k)}+1)/(${m(k)}−1)=${fr(k + 1, k - 1)}。`);
      return fill(`已知 tanα=${m(k)}，则 sinα·cosα=____。`, fr(k, 1 + k * k),
        `sinαcosα=sinαcosα/(sin²α+cos²α)=tanα/(tan²α+1)=${fr(k, 1 + k * k)}。`);
    }
    const [a, c] = pick([[3, 5], [4, 5], [5, 13], [1, 2], [2, 3], [1, 3]]);
    const s = fr(a, c);
    const ex = [['sin(π−α)', 1], ['sin(π+α)', -1], ['sin(−α)', -1], ['cos(π/2−α)', 1], ['cos(π/2+α)', -1], ['sin(2π−α)', -1], ['cos(3π/2−α)', -1], ['cos(3π/2+α)', 1]];
    const [e, sgn] = pick(ex);
    return choice(`已知 sinα=${s}，则 ${e}=（ ）`, fr(sgn * a, c), [fr(-sgn * a, c), fr(sgn * c, a), fr(-sgn * c, a)],
      `由诱导公式（奇变偶不变，符号看象限）：${e}=${sgn > 0 ? '' : '−'}sinα=${fr(sgn * a, c)}。`);
  };

  G['trig-03'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const [a, b, c] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17]]);
      if (Math.random() < 0.5) return fill(`已知 sinα=${fr(a, c)}，则 cos2α=____。`, fr(c * c - 2 * a * a, c * c), `cos2α=1−2sin²α=1−2×${a * a}/${c * c}=${fr(c * c - 2 * a * a, c * c)}。`);
      return fill(`已知 sinα=${fr(a, c)}，α∈(0,π/2)，则 sin2α=____。`, fr(2 * a * b, c * c), `cosα=${fr(b, c)}，sin2α=2sinαcosα=${fr(2 * a * b, c * c)}。`);
    }
    if (t === 2) {
      const k = pick([-3, -2, 2, 3, 4, 5]), half = pick([2, 3]);
      if (Math.random() < 0.5) return fill(`已知 tanα=${m(k)}，则 tan2α=____。`, fr(2 * k, 1 - k * k), `tan2α=2tanα/(1−tan²α)=${m(2 * k)}/(1−${k * k})=${fr(2 * k, 1 - k * k)}。`);
      return fill(`已知 tanα=${fr(1, half)}，则 tan(α+π/4)=____。`, fr(half + 1, half - 1), `tan(α+π/4)=(tanα+1)/(1−tanα)=(1/${half}+1)/(1−1/${half})=${fr(half + 1, half - 1)}。`);
    }
    const pool = [['sin15°cos15°', '1/4', ['1/2', '√3/4', '√3/2']], ['cos²15°−sin²15°', '√3/2', ['1/2', '√2/2', '1']],
      ['sin75°cos15°−cos75°sin15°', '√3/2', ['1/2', '1', '√2/2']], ['cos105°', '(√2−√6)/4', ['(√6−√2)/4', '(√6+√2)/4', '−(√6+√2)/4']],
      ['sin15°', '(√6−√2)/4', ['(√6+√2)/4', '(√2−√6)/4', '1/4']], ['tan15°', '2−√3', ['2+√3', '√3−1', '√3/3']],
      ['2sin²22.5°−1', '−√2/2', ['√2/2', '1/2', '−1/2']], ['(1+tan15°)/(1−tan15°)', '√3', ['√3/3', '1', '2+√3']],
      ['sin20°cos40°+cos20°sin40°', '√3/2', ['1/2', '√2/2', 'sin20°']]];
    const [e, ans, ds] = pick(pool);
    return choice(`${e}=（ ）`, ans, ds, `用两角和差、二倍角公式化成特殊角：${e}=${ans}。`);
  };

  G['trig-04'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const [wp, wq] = pick([[1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [1, 3], [2, 3]]); // ω=wp/wq
      const Aamp = int(1, 4), B = int(-2, 3), phi = pick(['π/6', 'π/3', 'π/4', '−π/6', '−π/3']);
      const w = wq === 1 ? (wp === 1 ? '' : wp) : `(${wp}/${wq})`;
      const fx = `y=${Aamp === 1 ? '' : Aamp}sin(${w}x${phi.startsWith('−') ? phi : '+' + phi})${B ? sg(B) : ''}`;
      if (Math.random() < 0.5) return choice(`函数 ${fx} 的最小正周期是（ ）`, piStr(2 * wq, wp), [piStr(wq, wp), piStr(4 * wq, wp), piStr(wq, 2 * wp)],
        `T=2π/|ω|=2π÷${fr(wp, wq)}=${piStr(2 * wq, wp)}。`);
      return fill(`函数 ${fx} 的最大值是____。`, m(Aamp + B), `sin 的最大值为 1，最大值为 ${Aamp}${sg(B)}=${m(Aamp + B)}。`);
    }
    if (t === 2) {
      const w = pick([2, 3]), [p, q] = pick([[1, 6], [1, 4], [1, 3], [1, 12], [1, 8]]), left = Math.random() < 0.5;
      const sh = (left ? 1 : -1);
      const ans = `y=sin(${w}x${sh > 0 ? '+' : '−'}${piStr(w * p, q)})`;
      return choice(`将函数 y=sin${w}x 的图像向${left ? '左' : '右'}平移 ${piStr(p, q)} 个单位，得到的函数是（ ）`, ans,
        [`y=sin(${w}x${sh > 0 ? '+' : '−'}${piStr(p, q)})`, `y=sin(${w}x${sh > 0 ? '−' : '+'}${piStr(w * p, q)})`, `y=sin(${w}x${sh > 0 ? '−' : '+'}${piStr(p, q)})`],
        `“左加右减”加在 x 上：y=sin[${w}(x${sh > 0 ? '+' : '−'}${piStr(p, q)})]=${ans.slice(2)}。`);
    }
    const [a, b, c] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [1, 1, 0]]);
    if (c === 0) return choice('函数 y=sin x+cos x 的最大值是（ ）', '√2', ['1', '2', '√3'], 'sin x+cos x=√2 sin(x+π/4)，最大值 √2。');
    return fill(`函数 y=${a}sin x${sg(b)}cos x 的最大值是____。`, String(c), `辅助角公式：y=√(${a * a}+${b * b})sin(x+φ)=${c}sin(x+φ)，最大值 ${c}。`);
  };

  G['trig-05'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const a = int(2, 8), b = int(2, 8), Cd = pick([60, 120]);
      const c2 = Cd === 60 ? a * a + b * b - a * b : a * a + b * b + a * b;
      return choice(`在 △ABC 中，a=${a}，b=${b}，C=${degPi(Cd)}，则 c=（ ）`, sqrtStr(c2),
        [sqrtStr(Cd === 60 ? a * a + b * b + a * b : a * a + b * b - a * b), sqrtStr(a * a + b * b), sqrtStr(c2 + 2)],
        `余弦定理 c²=a²+b²−2abcosC=${a * a}+${b * b}${Cd === 60 ? '−' : '+'}${a * b}=${c2}，c=${sqrtStr(c2)}。`);
    }
    if (t === 2) {
      let Ad, Bd; do { Ad = pick([30, 45, 60, 90, 120, 135]); Bd = pick([30, 45, 60, 90, 120, 135]); } while (Ad === Bd || Ad + Bd >= 180);
      const a = int(1, 6) * 2;
      const [pA, qA, rA] = SPECIAL[Ad], [pB, qB, rB] = SPECIAL[Bd];
      // b = a·sinB/sinA = a·(pB/qB√rB)/(pA/qA√rA) = a·pB·qA·√(rA rB)/(qB·pA·rA)
      const ans = rad(a * pB * qA, qB * pA * rA, rA * rB);
      return choice(`在 △ABC 中，a=${a}，A=${degPi(Ad)}，B=${degPi(Bd)}，则 b=（ ）`, ans,
        [rad(a * pA * qB, qA * pB * rB, rA * rB), rad(a * pB * qA, qB * pA * rA * 2, rA * rB), rad(a * pB * qA * 2, qB * pA * rA, rA * rB)],
        `正弦定理 b=a·sinB/sinA=${a}×${rad(pB, qB, rB)}÷${rad(pA, qA, rA)}=${ans}。`);
    }
    const pool = [['a²+b²−c²=ab', 'C', 'π/3'], ['a²+b²−c²=−ab', 'C', '2π/3'], ['a²+b²−c²=√2ab', 'C', 'π/4'], ['a²+b²−c²=√3ab', 'C', 'π/6'],
      ['b²+c²−a²=bc', 'A', 'π/3'], ['b²+c²−a²=−bc', 'A', '2π/3'], ['a²+c²−b²=−√2ac', 'B', '3π/4'], ['b²+c²−a²=−√3bc', 'A', '5π/6']];
    const [e, ang, ans] = pick(pool);
    return choice(`在 △ABC 中，若 ${e}，则 ${ang}=（ ）`, ans, ['π/6', 'π/4', 'π/3', '2π/3', '3π/4', '5π/6'].filter(x => x !== ans).sort(() => Math.random() - .5),
      `由余弦定理 cos${ang}=(两邻边平方和−对边平方)/(2·两邻边积)，代入得 ${ang}=${ans}。`);
  };

  G['trig-06'] = () => {
    const t = int(1, 2);
    const a = int(2, 9), b = int(2, 9), Cd = pick([30, 45, 60, 90, 120, 135, 150]);
    const [p, q, r] = SPECIAL[Cd];
    const S = rad(a * b * p, 2 * q, r);
    if (t === 1) return choice(`在 △ABC 中，a=${a}，b=${b}，C=${degPi(Cd)}，则 △ABC 的面积为（ ）`, S,
      [rad(a * b * p, q, r), rad(a * b * COS[Cd][0] || a * b, 2 * COS[Cd][1], COS[Cd][2]), rad(a * b, 2, 1), rad(a * b * p, 4 * q, r)],
      `S=½ab·sinC=½×${a}×${b}×${rad(p, q, r)}=${S}。`);
    const s = int(2, 8);
    return choice(`边长为 ${s} 的等边三角形的面积为（ ）`, rad(s * s, 4, 3), [rad(s * s, 2, 3), rad(s * s, 4, 1), rad(s * s, 4, 2)], `S=(√3/4)a²=${rad(s * s, 4, 3)}。`);
  };

  // ================= 数列 =================
  G['sequence-01'] = () => {
    const t = int(1, 4), a1 = int(-8, 10), d = nz(-4, 5);
    const an = n => a1 + (n - 1) * d, Sn = n => n * a1 + n * (n - 1) / 2 * d;
    if (t === 1) { const n = int(5, 20); return fill(`等差数列 {aₙ} 中，a₁=${m(a1)}，公差 d=${m(d)}，则 a${sub(n)}=____。`, m(an(n)), `aₙ=a₁+(n−1)d=${m(a1)}+${n - 1}×${d < 0 ? '(' + m(d) + ')' : d}=${m(an(n))}。`); }
    if (t === 2) { const [p, q] = distinctPair(2, 9), n = int(10, 20); return fill(`等差数列 {aₙ} 中，a${sub(p)}=${m(an(p))}，a${sub(q)}=${m(an(q))}，则 a${sub(n)}=____。`, m(an(n)), `d=(${m(an(q))}−${an(p) < 0 ? '(' + m(an(p)) + ')' : an(p)})/(${q}−${p})=${m(d)}，a${sub(n)}=a${sub(p)}+${n - p}d=${m(an(n))}。`); }
    if (t === 3) { const n = int(5, 15); return fill(`等差数列 {aₙ} 中，a₁=${m(a1)}，d=${m(d)}，则前 ${n} 项和 S${sub(n)}=____。`, m(Sn(n)), `Sₙ=na₁+n(n−1)d/2=${n}×${a1 < 0 ? '(' + m(a1) + ')' : a1}+${n * (n - 1) / 2}×${d < 0 ? '(' + m(d) + ')' : d}=${m(Sn(n))}。`); }
    const k = pick([[3, 7, 9], [4, 6, 9], [2, 8, 9], [5, 9, 13], [4, 10, 13], [3, 9, 11], [2, 10, 11]]);
    const [p, q, N] = k, mid = (N + 1) / 2;
    return fill(`等差数列 {aₙ} 中，a${sub(p)}+a${sub(q)}=${m(an(p) + an(q))}，则 S${sub(N)}=____。`, m(Sn(N)),
      `${p}+${q}=2×${mid}，所以 a${sub(mid)}=${m((an(p) + an(q)) / 2)}，S${sub(N)}=${N}a${sub(mid)}=${m(Sn(N))}。`);
  };

  G['sequence-02'] = () => {
    const t = int(1, 4), a1 = nz(-3, 4), q = pick([2, 3, -2, -3]);
    const an = n => a1 * q ** (n - 1);
    if (t === 1) { const n = int(3, 7); return fill(`等比数列 {aₙ} 中，a₁=${m(a1)}，公比 q=${m(q)}，则 a${sub(n)}=____。`, m(an(n)), `aₙ=a₁qⁿ⁻¹=${m(a1)}×(${m(q)})${sup(n - 1)}=${m(an(n))}。`); }
    if (t === 2) { const v = nz(-6, 6), [i, j] = pick([[2, 8], [3, 7], [4, 6], [1, 9]]); return fill(`等比数列 {aₙ} 中，a₅=${m(v)}，则 a${sub(i)}·a${sub(j)}=____。`, String(v * v), `${i}+${j}=2×5，所以 a${sub(i)}a${sub(j)}=a₅²=${v * v}。`); }
    if (t === 3) { const n = int(3, 8), b = int(1, 5); return fill(`等比数列 {aₙ} 中，a₁=${b}，q=2，则 S${sub(n)}=____。`, String(b * (2 ** n - 1)), `Sₙ=a₁(qⁿ−1)/(q−1)=${b}×(2${sup(n)}−1)=${b * (2 ** n - 1)}。`); }
    const i = int(1, 3), j = i + 3;
    return fill(`等比数列 {aₙ} 中，a${sub(i)}=${m(an(i))}，a${sub(j)}=${m(an(j))}，则公比 q=____。`, m(q), `q³=a${sub(j)}/a${sub(i)}=${m(q ** 3)}，所以 q=${m(q)}。`);
  };

  G['sequence-03'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const p = int(1, 3), q = int(-4, 4), n = int(3, 12);
      return fill(`数列 {aₙ} 的前 n 项和 Sₙ=${poly([p, q, 0], 'n')}，则 a${sub(n)}=____。`, m(p * (2 * n - 1) + q),
        `a${sub(n)}=S${sub(n)}−S${sub(n - 1)}=${p * n * n + q * n}−${p * (n - 1) ** 2 + q * (n - 1) < 0 ? '(' + m(p * (n - 1) ** 2 + q * (n - 1)) + ')' : p * (n - 1) ** 2 + q * (n - 1)}=${m(p * (2 * n - 1) + q)}。`);
    }
    if (t === 2) {
      const c = int(-3, 3), n = int(2, 8);
      if (Math.random() < 0.5) return fill(`数列 {aₙ} 的前 n 项和 Sₙ=2ⁿ${c ? sg(c) : ''}，则 a${sub(n)}=____。`, String(2 ** (n - 1)), `n≥2 时 aₙ=Sₙ−Sₙ₋₁=2ⁿ⁻¹，a${sub(n)}=${2 ** (n - 1)}。`);
      return fill(`若数列 {aₙ} 的前 n 项和 Sₙ=3ⁿ+c，且 {aₙ} 是等比数列，则 c=____。`, '−1', 'a₁=3+c，n≥2 时 aₙ=2·3ⁿ⁻¹，要使 a₁ 也满足 2·3⁰=2，得 3+c=2，c=−1。');
    }
    const k = int(-3, 3), c = nz(-3, 3);
    const a1 = 1 + k + c;
    const ans = `aₙ={ ${a1}，n=1；${poly([2, k - 1], 'n')}，n≥2 }`;
    return choice(`数列 {aₙ} 的前 n 项和 Sₙ=${poly([1, k, c], 'n')}，则通项公式为（ ）`, ans,
      [`aₙ=${poly([2, k - 1], 'n')}`, `aₙ=${poly([2, k + 1], 'n')}`, `aₙ={ ${a1}，n=1；${poly([2, k + 1], 'n')}，n≥2 }`],
      `a₁=S₁=${a1}；n≥2 时 aₙ=Sₙ−Sₙ₋₁=${poly([2, k - 1], 'n')}，代入 n=1 得 ${1 + k} ≠ ${a1}，所以要分段写。`);
  };

  G['sequence-04'] = () => {
    const t = int(1, 4);
    if (t === 1) {
      const p = pick([2, 3]), q = int(-2, 3), a1 = int(1, 3), n = int(4, 6);
      let a = a1; const seq = [a]; for (let i = 2; i <= n; i++) { a = p * a + q; seq.push(a); }
      return fill(`数列 {aₙ} 满足 a₁=${a1}，aₙ₊₁=${p}aₙ${q ? sg(q) : ''}，则 a${sub(n)}=____。`, m(a), `依次计算：${seq.map(m).join('，')}。`);
    }
    if (t === 2) {
      const k = int(1, 4), n = int(4, 20);
      return fill(`数列 {aₙ} 满足 a₁=1，aₙ₊₁=aₙ/(1+${k === 1 ? '' : k}aₙ)，则 a${sub(n)}=____。`, fr(1, 1 + k * (n - 1)),
        `取倒数：1/aₙ₊₁=1/aₙ+${k}，{1/aₙ} 是首项 1、公差 ${k} 的等差数列，1/a${sub(n)}=${1 + k * (n - 1)}。`);
    }
    if (t === 3) {
      const c = int(-3, 5), n = int(5, 15);
      return fill(`数列 {aₙ} 满足 a₁=${m(c)}，aₙ₊₁=aₙ+n，则 a${sub(n)}=____。`, m(c + n * (n - 1) / 2), `累加：a${sub(n)}=a₁+(1+2+…+${n - 1})=${m(c)}+${n * (n - 1) / 2}=${m(c + n * (n - 1) / 2)}。`);
    }
    const a1 = pick([[2, 1], [3, 1], [-1, 1], [1, 2], [-2, 1], [1, 3]]);
    const nxt = x => F.div([1, 1], F.sub([1, 1], x));
    const seq = [F.n(...a1)]; for (let i = 1; i < 3; i++) seq.push(nxt(seq[i - 1]));
    const n = int(10, 2030), v = seq[(n - 1) % 3];
    return fill(`数列 {aₙ} 满足 a₁=${F.s(seq[0])}，aₙ₊₁=1/(1−aₙ)，则 a${sub(n)}=____。`, F.s(v),
      `计算前几项：${seq.map(F.s).join('，')}，${F.s(seq[0])}，… 周期为 3，${n}=3×${Math.floor((n - 1) / 3)}+${(n - 1) % 3 + 1}，a${sub(n)}=a${sub((n - 1) % 3 + 1)}=${F.s(v)}。`);
  };

  G['sequence-05'] = () => {
    const t = int(1, 4), N = int(5, 30);
    if (t === 1) return fill(`1/(1×2)+1/(2×3)+…+1/(${N}×${N + 1})=____。`, fr(N, N + 1), `裂项 1/(k(k+1))=1/k−1/(k+1)，求和得 1−1/${N + 1}=${fr(N, N + 1)}。`);
    if (t === 2) return fill(`1/(1×3)+1/(3×5)+…+1/(${2 * N - 1}×${2 * N + 1})=____。`, fr(N, 2 * N + 1), `裂项 1/((2k−1)(2k+1))=½[1/(2k−1)−1/(2k+1)]，求和得 ½(1−1/${2 * N + 1})=${fr(N, 2 * N + 1)}。`);
    if (t === 3) { const n = int(3, 7); return fill(`1×2+2×2²+3×2³+…+${n}×2${sup(n)}=____。`, String((n - 1) * 2 ** (n + 1) + 2), `错位相减：Sₙ=(n−1)·2ⁿ⁺¹+2，代入 n=${n} 得 ${(n - 1) * 2 ** (n + 1) + 2}。`); }
    const n = int(3, 8);
    return fill(`数列 aₙ=(2n−1)+2ⁿ 的前 ${n} 项和为____。`, String(n * n + 2 ** (n + 1) - 2), `分组求和：等差部分 ${n}²=${n * n}，等比部分 2${sup(n + 1)}−2=${2 ** (n + 1) - 2}，合计 ${n * n + 2 ** (n + 1) - 2}。`);
  };

  G['sequence-06'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const d = -int(1, 4), a1 = int(8, 30);
      let n = 1; while (a1 + n * d >= 0 && n < 200) n++;
      // a_n>=0 for n<=?；最大项数 n0：a_{n0}≥0，a_{n0+1}<0
      let n0 = 0; for (let k = 1; k < 200; k++) { if (a1 + (k - 1) * d >= 0) n0 = k; }
      const zero = a1 + (n0 - 1) * d === 0;
      const ans = zero ? `${n0 - 1} 或 ${n0}` : String(n0);
      return choice(`等差数列 {aₙ} 中，a₁=${a1}，d=${m(d)}，则前 n 项和 Sₙ 取最大值时 n=（ ）`, ans,
        zero ? [String(n0 - 1), String(n0), String(n0 + 1)] : [String(n0 + 1), String(n0 - 1), `${n0} 或 ${n0 + 1}`],
        `aₙ=${a1}${sg(d)}(n−1)，令 aₙ≥0 得 n≤${n0}${zero ? `，且 a${sub(n0)}=0，所以 S${sub(n0 - 1)}=S${sub(n0)} 同为最大` : ''}。`);
    }
    if (t === 2) {
      const K = int(50, 5000);
      let n = 1; while (2 ** n <= K) n++;
      return fill(`使 2ⁿ>${K} 成立的最小正整数 n 是____。`, String(n), `2${sup(n - 1)}=${2 ** (n - 1)}≤${K}，2${sup(n)}=${2 ** n}>${K}。`);
    }
    const q = int(5, 20), r = int(1, 3), p = q - r;
    let n = 1; while (!(n * q > p * (n + 1))) n++;
    return fill(`已知 Sₙ=1/(1×2)+1/(2×3)+…+1/(n(n+1))，使 Sₙ>${fr(p, q)} 成立的最小正整数 n 是____。`, String(n),
      `Sₙ=n/(n+1)>${fr(p, q)}，解得 n>${fr(p, q - p)}，最小 n=${n}。`);
  };

  // ================= 平面向量 =================
  const vec = (x, y) => `(${m(x)},${m(y)})`;
  G['vectors-01'] = () => {
    if (Math.random() < 0.5) {
      const a = [nz(-4, 4), int(-4, 4)], b = [int(-4, 4), nz(-4, 4)], p = nz(-3, 3), q = nz(-3, 3);
      const r = [p * a[0] + q * b[0], p * a[1] + q * b[1]];
      const coef = (k, s) => (k === 1 ? s : k === -1 ? '−' + s : m(k) + s);
      return choice(`已知向量 a=${vec(...a)}，b=${vec(...b)}，则 ${coef(p, 'a')}${q > 0 ? '+' : '−'}${Math.abs(q) === 1 ? '' : Math.abs(q)}b=（ ）`, vec(...r),
        [vec(p * a[0] - q * b[0], p * a[1] - q * b[1]), vec(r[0], -r[1]), vec(r[1], r[0]), vec(r[0] + 1, r[1])],
        `坐标分别运算：(${m(p)}×${m(a[0])}+${m(q)}×${m(b[0])}，${m(p)}×${m(a[1])}+${m(q)}×${m(b[1])})=${vec(...r)}。`);
    }
    const [u, v] = pick([[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3]]); // BD:DC=u:v
    const ans = `${fr(v, u + v)}AB+${fr(u, u + v)}AC`;
    return choice(`在 △ABC 中，点 D 在边 BC 上，且 BD=${u === v ? '' : fr(u, v)}${u === v ? 'DC' : 'DC'}（即 BD:DC=${u}:${v}），则向量 AD=（ ）`, ans,
      [`${fr(u, u + v)}AB+${fr(v, u + v)}AC`, `${fr(v, u + v)}AB−${fr(u, u + v)}AC`, `${fr(1, 2)}AB+${fr(1, 2)}AC`, `${fr(u, v + u + 1)}AB+${fr(v, u + v + 1)}AC`],
      `AD=AB+BD=AB+${fr(u, u + v)}BC=AB+${fr(u, u + v)}(AC−AB)=${ans}。（系数与“对边”比例交叉对应）`);
  };

  G['vectors-02'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const p = nz(-4, 4), q = nz(-4, 4), k = nz(-3, 3);
      return fill(`已知向量 a=${vec(p, q)}，b=(m,${m(k * q)})，若 a∥b，则 m=____。`, m(k * p), `a∥b ⇔ ${par(p)}×${par(k * q)}−${par(q)}m=0，m=${m(k * p)}。`);
    }
    if (t === 2) {
      const p = pick([1, 2, 3, -1, -2]), s = nz(-3, 3), q = nz(-4, 4), r = p * s;
      return fill(`已知向量 a=${vec(p, q)}，b=(m,${m(r)})，若 a⊥b，则 m=____。`, m(-q * s), `a⊥b ⇔ ${m(p)}m+${par(q)}×${par(r)}=0，m=${m(-q * s)}。`);
    }
    const a = [int(-4, 4), int(-4, 4)], b = [int(-4, 4), int(-4, 4)], sgn = pick([1, -1]);
    const v = [a[0] + sgn * b[0], a[1] + sgn * b[1]], n2 = v[0] ** 2 + v[1] ** 2;
    if (!n2) return G['vectors-02']();
    return choice(`已知 a=${vec(...a)}，b=${vec(...b)}，则 |a${sgn > 0 ? '+' : '−'}b|=（ ）`, sqrtStr(n2),
      [sqrtStr(n2 + 2), sqrtStr(Math.max(1, n2 - 2)), sqrtStr((a[0] - sgn * b[0]) ** 2 + (a[1] - sgn * b[1]) ** 2 || 3)],
      `a${sgn > 0 ? '+' : '−'}b=${vec(...v)}，模为 √(${v[0] ** 2}+${v[1] ** 2})=${sqrtStr(n2)}。`, () => sqrtStr(n2 + nz(-5, 5)));
  };

  G['vectors-03'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const a = [int(-5, 5), int(-5, 5)], b = [int(-5, 5), int(-5, 5)];
      return fill(`已知 a=${vec(...a)}，b=${vec(...b)}，则 a·b=____。`, m(a[0] * b[0] + a[1] * b[1]), `a·b=${m(a[0])}×${m(b[0])}+${m(a[1])}×${m(b[1])}=${m(a[0] * b[0] + a[1] * b[1])}。`);
    }
    const p = int(1, 5), q = int(1, 5) * 2;
    if (t === 2) {
      const [ang, cosN, cosD] = pick([['π/3', 1, 2], ['2π/3', -1, 2], ['π/2', 0, 1], ['π', -1, 1], ['0', 1, 1]]);
      const dot = p * q * cosN / cosD;
      return choice(`已知 |a|=${p}，|b|=${q}，a·b=${m(dot)}，则 a 与 b 的夹角为（ ）`, ang, ['π/6', 'π/3', 'π/2', '2π/3', '5π/6', 'π'].filter(x => x !== ang).sort(() => Math.random() - .5),
        `cosθ=a·b/(|a||b|)=${m(dot)}/${p * q}=${fr(cosN, cosD)}，θ=${ang}。`);
    }
    const [ang, c] = pick([['π/3', 1], ['2π/3', -1]]), plus = Math.random() < 0.5;
    const v = p * p + q * q + (plus ? 1 : -1) * c * p * q;
    return choice(`已知 |a|=${p}，|b|=${q}，a 与 b 的夹角为 ${ang}，则 |a${plus ? '+' : '−'}b|=（ ）`, sqrtStr(v),
      [sqrtStr(p * p + q * q - (plus ? 1 : -1) * c * p * q), sqrtStr(p * p + q * q), String(p + q)],
      `|a${plus ? '+' : '−'}b|²=|a|²${plus ? '+' : '−'}2a·b+|b|²=${p * p}${plus === (c > 0) ? '+' : '−'}${p * q}+${q * q}=${v}。`);
  };

  G['vectors-04'] = () => {
    const [b0, b1, nb] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13], [0, 2, 2], [1, 0, 1]]);
    const b = [b0 * pick([1, -1]), b1 * pick([1, -1])], a = [int(-5, 5), int(-5, 5)];
    const dot = a[0] * b[0] + a[1] * b[1];
    if (Math.random() < 0.5) return fill(`已知 a=${vec(...a)}，b=${vec(...b)}，则 a 在 b 上的投影（数量）为____。`, fr(dot, nb),
      `投影数量 =a·b/|b|=${m(dot)}/${nb}=${fr(dot, nb)}。`);
    return fill(`已知 a=${vec(...a)}，b=${vec(...b)}，若 (a+λb)⊥b，则 λ=____。`, fr(-dot, nb * nb),
      `(a+λb)·b=a·b+λ|b|²=${m(dot)}+${nb * nb}λ=0，λ=${fr(-dot, nb * nb)}。`);
  };

  G['vectors-05'] = () => {
    const s = int(1, 6);
    const pool = [
      [`边长为 ${s} 的等边三角形 ABC 中，向量 AB·AC=`, fr(s * s, 2), `夹角 60°：${s}×${s}×½=${fr(s * s, 2)}。`],
      [`边长为 ${s} 的等边三角形 ABC 中，向量 AB·BC=`, fr(-s * s, 2), `AB 与 BC 的夹角是 120°（首尾相接要平移）：${s * s}×(−½)=${fr(-s * s, 2)}。`],
      [`边长为 ${s} 的正方形 ABCD 中，向量 AB·AC=`, String(s * s), `|AC|=${s}√2，夹角 45°：${s}×${s}√2×√2/2=${s * s}。`],
      [`边长为 ${s} 的正方形 ABCD 中，向量 AC·BD=`, '0', `对角线互相垂直，数量积为 0。`],
      [`边长为 ${s} 的正方形 ABCD 中，向量 AB·BD=`, m(-s * s), `建系 A(0,0)，B(${s},0)，D(0,${s})：AB=(${s},0)，BD=(−${s},${s})，数量积 ${m(-s * s)}。`]
    ];
    const pp = int(1, 5), qq = int(1, 5);
    pool.push([`矩形 ABCD 中，AB=${pp}，AD=${qq}，则向量 AC·BD=`, m(qq * qq - pp * pp), `AC=AB+AD，BD=AD−AB，AC·BD=|AD|²−|AB|²=${m(qq * qq - pp * pp)}。`]);
    const [c, ans, e] = pick(pool);
    return fill(c + '____。', ans, e);
  };

  // ================= 立体几何 =================
  const LINE_TRUE = ['若 m⊥α，n⊥α，则 m∥n', '若 m⊥α，m⊥β，则 α∥β', '若 m⊥α，m⊂β，则 α⊥β', '若 α∥β，m⊂α，则 m∥β', '若 m∥n，m⊥α，则 n⊥α', '若 α∥β，m⊥α，则 m⊥β'];
  const LINE_FALSE = ['若 m∥α，n∥α，则 m∥n', '若 m∥α，n⊂α，则 m∥n', '若 α⊥β，m⊂α，则 m⊥β', '若 m⊥n，n⊂α，则 m⊥α', '若 m∥α，α⊥β，则 m⊥β', '若 α⊥γ，β⊥γ，则 α∥β', '若 m⊂α，n⊂β，α∥β，则 m∥n', '若 m⊥n，m⊥α，则 n∥α'];
  G['solid-01'] = () => {
    const wantTrue = Math.random() < 0.6;
    const ans = pick(wantTrue ? LINE_TRUE : LINE_FALSE), ds = shuffle(wantTrue ? LINE_FALSE : LINE_TRUE).slice(0, 3);
    return choice(`设 m，n 是两条不同的直线，α，β，γ 是不同的平面，下列命题中${wantTrue ? '正确' : '错误'}的是（ ）`, ans, ds,
      wantTrue ? `“${ans}”是线面垂直/平行的性质定理或判定定理。其余三个都能举出反例（可以用教室墙角、桌面比划）。` : `“${ans}”可以举出反例；其余三个都是课本中的定理。`);
  };
  const CUBE_TRUE = ['AC⊥BD₁', 'A₁C⊥平面 BDC₁', 'AC₁⊥平面 A₁BD', '平面 A₁BD∥平面 CB₁D₁', 'B₁D₁∥平面 ABCD', 'BC₁∥平面 AA₁D₁D', 'A₁B⊥AB₁', '平面 ACC₁A₁⊥平面 BDD₁B₁', 'AB₁⊥BC'];
  const CUBE_FALSE = ['AC⊥平面 BCC₁B₁', 'A₁B∥平面 ABCD', 'AC∥BD₁', 'A₁C₁⊥AB', '平面 A₁BD⊥平面 ABCD', 'BD₁⊥平面 ACC₁A₁', 'AD₁∥BC'];
  G['solid-02'] = () => {
    const wantTrue = Math.random() < 0.6;
    const ans = pick(wantTrue ? CUBE_TRUE : CUBE_FALSE), ds = shuffle(wantTrue ? CUBE_FALSE : CUBE_TRUE).slice(0, 3);
    return choice(`在正方体 ABCD−A₁B₁C₁D₁ 中，下列结论${wantTrue ? '正确' : '错误'}的是（ ）`, ans, ds,
      `以 A 为原点，AB、AD、AA₁ 为 x、y、z 轴建立坐标系（棱长取 1），用方向向量的数量积判断垂直、用共线判断平行，可知“${ans}”${wantTrue ? '成立' : '不成立'}。`);
  };

  G['solid-03'] = () => {
    const a = int(1, 6);
    const pool = [
      ['异面直线 A₁B 与 AD₁ 所成的角为', 'π/3', ['π/4', 'π/2', 'π/6'], 'AD₁∥BC₁，△A₁BC₁ 是等边三角形，所成角 60°。'],
      ['异面直线 AC 与 BD₁ 所成的角为', 'π/2', ['π/3', 'π/4', 'π/6'], 'AC⊥平面 BDD₁B₁，所以 AC⊥BD₁。'],
      ['异面直线 AB₁ 与 BC₁ 所成的角为', 'π/3', ['π/2', 'π/4', 'π/6'], 'BC₁∥AD₁，△AB₁D₁ 是等边三角形，60°。'],
      ['直线 A₁B 与平面 ABCD 所成的角为', 'π/4', ['π/3', 'π/6', 'π/2'], '射影为 AB，∠A₁BA=45°。'],
      ['直线 BD₁ 与平面 ABCD 所成角的正弦值为', '√3/3', ['√6/3', '√2/2', '1/3'], `sinθ=DD₁/BD₁=a/(√3a)=√3/3。`],
      ['二面角 A₁−BD−A 的正切值为', '√2', ['√2/2', '1', '√3'], '取 BD 中点 O，∠A₁OA 为平面角，tan=AA₁/AO=a/(√2a/2)=√2。'],
      [`若棱长为 ${a}，点 A 到平面 A₁BD 的距离为`, rad(a, 3, 3), [rad(a, 2, 2), rad(a, 2, 3), rad(a, 3, 1)], `等体积法：V=⅙a³=⅓×(√3/2)a²×h，h=√3a/3=${rad(a, 3, 3)}。`],
      [`若棱长为 ${a}，异面直线 AA₁ 与 BD 的距离为`, rad(a, 2, 2), [String(a), rad(a, 1, 2), rad(a, 3, 3)], `公垂线是 A 到 BD 的垂线段，长 √2a/2=${rad(a, 2, 2)}。`],
      [`若棱长为 ${a}，体对角线 AC₁ 的长为`, rad(a, 1, 3), [rad(a, 1, 2), rad(a * 2, 1, 1), rad(a, 2, 3)], `√(a²+a²+a²)=√3a=${rad(a, 1, 3)}。`]
    ];
    const [c, ans, ds, e] = pick(pool);
    return choice(`在正方体 ABCD−A₁B₁C₁D₁ 中，${c}（ ）`, ans, ds, e);
  };

  const N3 = (() => { const out = []; const base = [[1, 2, 2], [2, 1, 2], [2, 2, 1], [0, 0, 3], [0, 3, 0], [3, 0, 0]]; base.forEach(b => { for (let s = 0; s < 8; s++) { const v = b.map((x, i) => (s >> i) & 1 ? -x : x); if (!out.some(o => o.join() === v.join())) out.push(v); } }); return out; })();
  const v3 = v => `(${v.map(m).join(',')})`;
  G['solid-04'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const a = [int(-3, 3), int(-3, 3), int(-3, 3)], b = [nz(-3, 3), int(-3, 3), int(-3, 3)];
      // a⊥b, 求 m（替换 a 的第一个分量）
      const rest = a[1] * b[1] + a[2] * b[2];
      if (rest % b[0]) return G['solid-04']();
      return fill(`已知向量 a=(m,${m(a[1])},${m(a[2])})，b=${v3(b)}，若 a⊥b，则 m=____。`, m(-rest / b[0]), `a·b=${m(b[0])}m${sg(rest)}=0，m=${m(-rest / b[0])}。`);
    }
    let u, v; do { u = pick(N3); v = pick(N3); } while (u.join() === v.join());
    const dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    if (t === 2) return fill(`已知 a=${v3(u)}，b=${v3(v)}，则 cos⟨a,b⟩=____。`, fr(dot, 9), `|a|=|b|=3，a·b=${m(dot)}，cos⟨a,b⟩=${fr(dot, 9)}。`);
    if (!dot) return G['solid-04']();
    return fill(`直线 l 的方向向量为 ${v3(u)}，平面 α 的法向量为 ${v3(v)}，则 l 与 α 所成角的正弦值为____。`, fr(Math.abs(dot), 9),
      `sinθ=|cos⟨u,n⟩|=|${m(dot)}|/(3×3)=${fr(Math.abs(dot), 9)}。`);
  };

  G['solid-05'] = () => {
    const t = int(1, 4);
    if (t === 1) { const r = int(1, 6), h = int(1, 9); return choice(`底面半径为 ${r}，高为 ${h} 的圆柱体积为（ ）`, piStr(r * r * h), [piStr(r * r * h, 3), piStr(2 * r * h), piStr(4 * r * r * h)], `V=πr²h=${piStr(r * r * h)}。`); }
    if (t === 2) { const r = int(1, 6), h = int(1, 9); return choice(`底面半径为 ${r}，高为 ${h} 的圆锥体积为（ ）`, piStr(r * r * h, 3), [piStr(r * r * h), piStr(r * h, 3), piStr(2 * r * r * h, 3)], `V=⅓πr²h=${piStr(r * r * h, 3)}。`); }
    if (t === 3) {
      const [r0, h0, l0] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10]]);
      return choice(`圆锥的底面半径为 ${r0}，高为 ${h0}，则其侧面积为（ ）`, piStr(r0 * l0), [piStr(r0 * h0), piStr(2 * r0 * l0), piStr(r0 * l0 + r0 * r0)],
        `母线 l=√(${r0}²+${h0}²)=${l0}，S侧=πrl=${piStr(r0 * l0)}。`);
    }
    const a = int(2, 6), h = int(2, 9);
    return fill(`底面边长为 ${a} 的正四棱锥高为 ${h}，则体积为____。`, fr(a * a * h, 3), `V=⅓Sh=⅓×${a * a}×${h}=${fr(a * a * h, 3)}。`);
  };

  G['solid-06'] = () => {
    const t = int(1, 4);
    if (t === 1) { const a = int(1, 6); return choice(`棱长为 ${a} 的正方体的顶点都在同一个球面上，则该球的表面积为（ ）`, piStr(3 * a * a), [piStr(a * a), piStr(2 * a * a), piStr(12 * a * a)], `外接球直径=体对角线 √3a，R²=3a²/4，S=4πR²=${piStr(3 * a * a)}。`); }
    if (t === 2) { const [a, b, c] = [int(1, 5), int(1, 5), int(1, 5)]; return choice(`长、宽、高分别为 ${a}，${b}，${c} 的长方体顶点都在同一球面上，则球的表面积为（ ）`, piStr(a * a + b * b + c * c), [piStr(4 * (a * a + b * b + c * c)), piStr(2 * (a * a + b * b + c * c)), piStr(a * b * c)], `(2R)²=${a * a}+${b * b}+${c * c}，S=4πR²=π(2R)²=${piStr(a * a + b * b + c * c)}。`); }
    if (t === 3) { const r = int(1, 6); return choice(`半径为 ${r} 的球的体积为（ ）`, piStr(4 * r ** 3, 3), [piStr(4 * r * r), piStr(r ** 3, 3), piStr(4 * r ** 3)], `V=4πr³/3=${piStr(4 * r ** 3, 3)}。`); }
    const a = int(1, 4) * 2; // 正四面体外接球 R=√6a/4，S=3πa²/2
    return choice(`棱长为 ${a} 的正四面体的外接球表面积为（ ）`, piStr(3 * a * a, 2), [piStr(a * a), piStr(3 * a * a), piStr(a * a, 2)], `正四面体外接球 R=√6a/4，S=4πR²=3πa²/2=${piStr(3 * a * a, 2)}。（可以看作棱长 √2a/2 的正方体的外接球）`);
  };

  // ================= 平面解析几何 =================
  G['analytic-01'] = () => {
    const t = int(1, 4);
    const [A_, B_, n] = pick([[3, 4, 5], [4, 3, 5], [3, -4, 5], [5, 12, 13], [12, -5, 13], [1, 0, 1], [0, 1, 1]]);
    const lineS = (a, b, c) => `${a ? (a === 1 ? '' : a === -1 ? '−' : m(a)) + 'x' : ''}${b ? (a ? (b > 0 ? '+' : '−') : (b < 0 ? '−' : '')) + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'y' : ''}${c ? sg(c) : ''}=0`;
    if (t === 1) {
      const x0 = int(-4, 4), y0 = int(-4, 4), c = int(-12, 12);
      return fill(`点 (${m(x0)},${m(y0)}) 到直线 ${lineS(A_, B_, c)} 的距离为____。`, fr(Math.abs(A_ * x0 + B_ * y0 + c), n), `d=|${A_}×${m(x0)}+${B_}×${m(y0)}${sg(c)}|/√(${A_ * A_}+${B_ * B_})=${fr(Math.abs(A_ * x0 + B_ * y0 + c), n)}。`);
    }
    if (t === 2) {
      const h = int(-4, 4), k = int(-4, 4), r = int(1, 5);
      const eq = `x²+y²${h ? sg(-2 * h) + 'x' : ''}${k ? sg(-2 * k) + 'y' : ''}${h * h + k * k - r * r ? sg(h * h + k * k - r * r) : ''}=0`;
      return choice(`圆 ${eq} 的圆心和半径分别是（ ）`, `(${m(h)},${m(k)})，${r}`,
        [`(${m(-h)},${m(-k)})，${r}`, `(${m(h)},${m(k)})，${r * r}`, `(${m(-h)},${m(-k)})，${r * r}`],
        `配方：(${xm(h)})²+(${xm(k, 'y')})²=${r * r}。`);
    }
    if (t === 3) {
      const h = int(-3, 3), k = int(-3, 3), r = int(1, 4);
      const base = 3 * h + 4 * k, m1 = 5 * r - base, m2 = -5 * r - base;
      return choice(`直线 3x+4y+c=0 与圆 (${xm(h)})²+(${xm(k, 'y')})²=${r * r} 相切，则 c=（ ）`, `${m(Math.min(m1, m2))} 或 ${m(Math.max(m1, m2))}`,
        [m(m1), m(m2), `${m(Math.min(-m1, -m2))} 或 ${m(Math.max(-m1, -m2))}`],
        `圆心 (${m(h)},${m(k)}) 到直线距离等于 ${r}：|${m(base)}+c|/5=${r}，c=${m(m1)} 或 ${m(m2)}。`);
    }
    const c1 = int(-10, 10), c2 = c1 + nz(-12, 12);
    return fill(`两平行直线 ${lineS(A_, B_, c1)} 与 ${lineS(A_, B_, c2)} 之间的距离为____。`, fr(Math.abs(c1 - c2), n), `d=|C₁−C₂|/√(A²+B²)=${Math.abs(c1 - c2)}/${n}=${fr(Math.abs(c1 - c2), n)}。`);
  };

  const ellE = (a2, b2, onY) => onY ? `y²/${a2}+x²/${b2}=1` : `x²/${a2}+y²/${b2}=1`;
  G['analytic-02'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const a = int(3, 8), c = int(1, a - 1), b2 = a * a - c * c, d = int(a - c, a + c);
      return fill(`椭圆 ${ellE(a * a, b2)} 上一点 P 到一个焦点的距离为 ${d}，则 P 到另一个焦点的距离为____。`, String(2 * a - d), `|PF₁|+|PF₂|=2a=${2 * a}，所以另一距离为 ${2 * a - d}。`);
    }
    if (t === 2) {
      const a = int(1, 5), b = int(1, 6), c = Math.sqrt(a * a + b * b);
      let d; do { d = int(Math.ceil(c - a), Math.floor(c + a + 2)); } while (d - 2 * a >= c - a || d < c - a);
      return fill(`双曲线 x²/${a * a}−y²/${b * b}=1 上一点 P 到左焦点的距离为 ${d}，则 P 到右焦点的距离为____。`, String(d + 2 * a),
        `||PF₁|−|PF₂||=2a=${2 * a}，|PF₂|=${d}±${2 * a}；而双曲线上点到焦点距离 ≥c−a≈${(c - a).toFixed(2)}，${d - 2 * a} 不合题意，所以为 ${d + 2 * a}。`);
    }
    const p2 = pick([1, 2, 3, 4, 6]), x0 = int(1, 9); // y²=4·p2·x, 焦点 (p2,0)
    return fill(`抛物线 y²=${4 * p2}x 上一点 P 的横坐标为 ${x0}，则 P 到焦点的距离为____。`, String(x0 + p2), `焦半径 = x₀+p/2=${x0}+${p2}=${x0 + p2}（到焦点距离 = 到准线 x=−${p2} 的距离）。`);
  };

  G['analytic-03'] = () => {
    const a = int(2, 7), c = int(1, a - 1), b2 = a * a - c * c, onY = Math.random() < 0.3;
    const E = ellE(a * a, b2, onY);
    const t = int(1, 3);
    if (t === 1) return fill(`椭圆 ${E} 的离心率为____。`, fr(c, a), `a²=${a * a}，b²=${b2}，c²=a²−b²=${c * c}，e=c/a=${fr(c, a)}。`);
    if (t === 2) return choice(`椭圆 ${E} 的焦点坐标为（ ）`, onY ? `(0,±${c})` : `(±${c},0)`,
      [onY ? `(±${c},0)` : `(0,±${c})`, onY ? `(0,±${sqrtStr(a * a + b2)})` : `(±${sqrtStr(a * a + b2)},0)`, onY ? `(0,±${a})` : `(±${a},0)`],
      `焦点在${onY ? ' y ' : ' x '}轴上（分母大的变量所在轴），c=√(${a * a}−${b2})=${c}。`);
    return choice(`焦点在 x 轴上，长轴长为 ${2 * a}，离心率为 ${fr(c, a)} 的椭圆的标准方程是（ ）`, ellE(a * a, b2),
      [ellE(a * a, a * a + c * c), ellE(b2, a * a, false), `x²/${a * a}+y²/${c * c}=1`], `a=${a}，c=ea=${c}，b²=a²−c²=${b2}。`);
  };

  G['analytic-04'] = () => {
    const a = int(1, 5), b = int(1, 6), onY = Math.random() < 0.3;
    const E = onY ? `y²/${a * a}−x²/${b * b}=1` : `x²/${a * a}−y²/${b * b}=1`;
    const t = int(1, 3);
    if (t === 1) {
      const k = onY ? fr(a, b) : fr(b, a);
      const kk = k === '1' ? '' : k;
      return choice(`双曲线 ${E} 的渐近线方程为（ ）`, `y=±${kk}x`, [`y=±${(onY ? fr(b, a) : fr(a, b)) === '1' ? '' : (onY ? fr(b, a) : fr(a, b))}x`, `y=±${fr(a * a, b * b) === '1' ? '2' : fr(a * a, b * b)}x`, `y=±${fr(b * b, a * a) === '1' ? '1/2' : fr(b * b, a * a)}x`],
        `令右边为 0：${onY ? `y²/${a * a}=x²/${b * b}` : `x²/${a * a}=y²/${b * b}`}，得 y=±${kk}x。`, () => `y=±${int(2, 9)}x`);
    }
    if (t === 2) return choice(`双曲线 ${E} 的离心率为（ ）`, rad(1, a, a * a + b * b), [rad(1, b, a * a + b * b), rad(1, a, Math.abs(a * a - b * b) || 2), fr(b, a) === '1' ? '2' : fr(b, a)],
      `c²=a²+b²=${a * a + b * b}，e=c/a=${rad(1, a, a * a + b * b)}。`, () => rad(1, a, a * a + b * b + nz(-3, 3)));
    const [p, q] = pick([[1, 1], [2, 1], [1, 2], [3, 1], [1, 3], [3, 4], [4, 3]]);
    return choice(`焦点在 x 轴上的双曲线一条渐近线为 y=${fr(p, q) === '1' ? '' : fr(p, q)}x，则其离心率为（ ）`, rad(1, q, p * p + q * q),
      [rad(1, p, p * p + q * q), rad(1, q, Math.abs(q * q - p * p) || 3), fr(p + q, q)], `b/a=${fr(p, q)}，e=√(1+(b/a)²)=${rad(1, q, p * p + q * q)}。`);
  };

  G['analytic-05'] = () => {
    const k = pick([1, 2, 4, 6, 8, 12, 16]) * pick([1, -1]), onX = Math.random() < 0.6;
    const E = onX ? `y²=${m(k)}x` : `x²=${m(k)}y`;
    const f = fr(k, 4), fneg = fr(-k, 4);
    if (Math.random() < 0.6) {
      return choice(`抛物线 ${E} 的焦点坐标为（ ）`, onX ? `(${f},0)` : `(0,${f})`,
        [onX ? `(0,${f})` : `(${f},0)`, onX ? `(${fneg},0)` : `(0,${fneg})`, onX ? `(${fr(k, 2)},0)` : `(0,${fr(k, 2)})`],
        `${E} 中 2p=${Math.abs(k)}，焦点在${onX ? ' x ' : ' y '}轴${k > 0 ? '正' : '负'}半轴，距原点 p/2=${fr(Math.abs(k), 4)}。`);
    }
    return choice(`抛物线 ${E} 的准线方程为（ ）`, onX ? `x=${fneg}` : `y=${fneg}`,
      [onX ? `x=${f}` : `y=${f}`, onX ? `y=${fneg}` : `x=${fneg}`, onX ? `x=${fr(-k, 2)}` : `y=${fr(-k, 2)}`],
      `准线与焦点关于原点对称：焦点在 ${fr(k, 4)}，准线为 ${onX ? 'x' : 'y'}=${fneg}。`);
  };

  G['analytic-06'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const c = int(1, 4), s = int(3, 12);
      return fill(`过抛物线 y²=${4 * c}x 焦点的直线交抛物线于 A(x₁,y₁)，B(x₂,y₂)，若 x₁+x₂=${s}，则 |AB|=____。`, String(s + 2 * c), `焦点弦 |AB|=x₁+x₂+p=${s}+${2 * c}=${s + 2 * c}。`);
    }
    if (t === 2) {
      const c = int(1, 3), [kp, kq] = pick([[1, 1], [2, 1], [1, 2], [3, 1]]); // k=kp/kq
      const ans = F.mul([4 * c, 1], F.n(kp * kp + kq * kq, kp * kp));
      return fill(`过抛物线 y²=${4 * c}x 的焦点作斜率为 ${fr(kp, kq)} 的直线，交抛物线于 A，B 两点，则 |AB|=____。`, F.s(ans),
        `焦点 (${c},0)，直线 y=${fr(kp, kq)}(x−${c})，代入得 x₁+x₂=${c * 2}+${F.s(F.n(4 * c * kq * kq, kp * kp))}，|AB|=x₁+x₂+${2 * c}=${F.s(ans)}。（也可用 |AB|=2p/sin²θ）`);
    }
    const r = int(2, 7), d = int(0, r - 1);
    return choice(`圆的半径为 ${r}，圆心到直线的距离为 ${d}，则直线被圆截得的弦长为（ ）`, rad(2, 1, r * r - d * d),
      [rad(1, 1, r * r - d * d), rad(2, 1, r * r + d * d), String(2 * (r - d))], `弦长 =2√(r²−d²)=2√${r * r - d * d}=${rad(2, 1, r * r - d * d)}。`, () => rad(2, 1, r * r - d * d + nz(-4, 4)));
  };

  G['analytic-07'] = () => {
    const t = int(1, 4);
    if (t === 1) {
      const a = int(1, 4), k = int(-a * a + 1, 9);
      return choice(`已知 A(−${a},0)，B(${a},0)，动点 P 满足向量 PA·PB=${m(k)}，则点 P 的轨迹方程是（ ）`, `x²+y²=${a * a + k}`,
        [`x²+y²=${Math.abs(k - a * a) || 1}`, `x²+y²=${Math.abs(k) || 2}`, `x²−y²=${a * a + k}`],
        `PA·PB=(−${a}−x)(${a}−x)+y²=x²−${a * a}+y²=${m(k)}，即 x²+y²=${a * a + k}。`);
    }
    if (t === 2) {
      const s = int(1, 3), a = 3 * s;
      return choice(`已知 A(−${a},0)，B(${a},0)，动点 P 满足 |PA|=2|PB|，则 P 的轨迹方程是（ ）`, `(x−${5 * s})²+y²=${16 * s * s}`,
        [`(x+${5 * s})²+y²=${16 * s * s}`, `(x−${5 * s})²+y²=${4 * s * s}`, `x²+y²=${a * a}`],
        `(x+${a})²+y²=4[(x−${a})²+y²]，化简 x²+y²−${10 * s}x+${a * a}=0，即 (x−${5 * s})²+y²=${16 * s * s}。（阿波罗尼斯圆）`);
    }
    if (t === 3) {
      const c = int(1, 4);
      return choice(`动点 P 到点 F(${c},0) 的距离等于它到直线 x=−${c} 的距离，则 P 的轨迹方程是（ ）`, `y²=${4 * c}x`, [`y²=${2 * c}x`, `x²=${4 * c}y`, `y²=−${4 * c}x`], `由抛物线定义，p/2=${c}，y²=2px=${4 * c}x。`);
    }
    const r = int(1, 4), h = int(1, 4);
    return choice(`点 P 在圆 x²+y²=${4 * r * r} 上运动，A(${2 * h},0)，则线段 AP 中点 M 的轨迹方程是（ ）`, `(x−${h})²+y²=${r * r}`,
      [`(x−${2 * h})²+y²=${r * r}`, `(x−${h})²+y²=${4 * r * r}`, `(x+${h})²+y²=${r * r}`],
      `设 M(x,y)，则 P(2x−${2 * h},2y)，代入圆方程 (2x−${2 * h})²+(2y)²=${4 * r * r}，化简 (x−${h})²+y²=${r * r}。`);
  };

  G['analytic-08'] = () => {
    if (Math.random() < 0.6) {
      const [a2, b2] = pick([[4, 3], [9, 4], [16, 12], [8, 4], [6, 3], [9, 5], [4, 2], [16, 4]]);
      let x0, y0; do { x0 = nz(-2, 2); y0 = nz(-2, 2); } while (x0 * x0 / a2 + y0 * y0 / b2 >= 1);
      return fill(`椭圆 x²/${a2}+y²/${b2}=1 的一条弦被点 M(${m(x0)},${m(y0)}) 平分，则这条弦所在直线的斜率为____。`, fr(-b2 * x0, a2 * y0),
        `点差法：(x₁²−x₂²)/${a2}+(y₁²−y₂²)/${b2}=0，得 k=−${b2}x₀/(${a2}y₀)=${fr(-b2 * x0, a2 * y0)}。`);
    }
    // 焦点三角形面积 S=b²tan(θ/2)
    const opts = [];
    for (let a = 2; a <= 6; a++) for (let c = 1; c < a; c++) opts.push([a, c]);
    const ang = pick([[60, 3, 3, 'π/3'], [90, 1, 1, 'π/2'], [120, 1, 3, '2π/3']]); // tan(θ/2)=p/q·√r ; 60→√3/3, 90→1, 120→√3
    const need = Math.sin(ang[0] / 2 * Math.PI / 180);
    const ok = opts.filter(([a, c]) => c / a >= need - 1e-9);
    const [a, c] = pick(ok), b2 = a * a - c * c;
    const [p, q, r] = ang[0] === 60 ? [1, 3, 3] : ang[0] === 90 ? [1, 1, 1] : [1, 1, 3];
    return choice(`椭圆 x²/${a * a}+y²/${b2}=1 的两个焦点为 F₁，F₂，点 P 在椭圆上且 ∠F₁PF₂=${ang[3]}，则 △F₁PF₂ 的面积为（ ）`, rad(b2 * p, q, r),
      [rad(b2, 2, 1), rad(b2 * 2, q, r), rad(b2 * p, q * 2, r === 1 ? 3 : 1)],
      `焦点三角形面积公式 S=b²·tan(θ/2)=${b2}×${rad(p, q, r)}=${rad(b2 * p, q, r)}。（由余弦定理和 |PF₁|+|PF₂|=2a 推出）`);
  };

  // ================= 计数原理 =================
  G['counting-01'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const a = int(2, 5), b = int(2, 5), c = int(1, 4);
      return fill(`从甲地到乙地有 ${a} 条路，从乙地到丙地有 ${b} 条路，从甲地直接到丙地有 ${c} 条路，则从甲地到丙地共有____种走法。`, String(a * b + c), `经乙地：分步相乘 ${a}×${b}=${a * b}；直达：${c}。分类相加 ${a * b + c}。`);
    }
    if (t === 2) {
      const n = int(3, 5), k = int(2, 4);
      return fill(`${n} 封不同的信投入 ${k} 个不同的邮箱，每封信只投一个邮箱，共有____种投法。`, String(k ** n), `每封信都有 ${k} 种选择，分 ${n} 步：${k}${sup(n)}=${k ** n}。`);
    }
    const d = int(4, 7); // 数字 0..d
    return fill(`用 0，1，2，…，${d} 这 ${d + 1} 个数字，可以组成____个没有重复数字的三位数。`, String(d * d * (d - 1)), `百位不能为 0：${d} 种；十位 ${d} 种；个位 ${d - 1} 种。共 ${d}×${d}×${d - 1}=${d * d * (d - 1)}。`);
  };

  G['counting-02'] = () => {
    const t = int(1, 4), n = int(4, 7);
    if (t === 1) {
      const k = int(2, Math.min(4, n)), isA = Math.random() < 0.5;
      return fill(`${isA ? `A(${n},${k})` : `C(${n},${k})`}（即 ${isA ? 'A' : 'C'}${sub(n)}${sup(k)}）=____。`, String(isA ? A(n, k) : C(n, k)), isA ? `A(${n},${k})=${Array.from({ length: k }, (_, i) => n - i).join('×')}=${A(n, k)}。` : `C(${n},${k})=A(${n},${k})/${k}!=${A(n, k)}/${fact(k)}=${C(n, k)}。`);
    }
    if (t === 2) return fill(`${n} 人站成一排，其中甲、乙两人必须相邻，共有____种排法。`, String(2 * fact(n - 1)), `捆绑法：把甲乙看作一个整体，与其余 ${n - 2} 人共 ${n - 1} 个元素全排列 ${fact(n - 1)}，甲乙内部 2 种，共 ${2 * fact(n - 1)}。`);
    if (t === 3) return fill(`${n} 人站成一排，其中甲、乙两人不相邻，共有____种排法。`, String(fact(n - 2) * A(n - 1, 2)), `插空法：先排其余 ${n - 2} 人 ${fact(n - 2)} 种，形成 ${n - 1} 个空，甲乙插空 A(${n - 1},2)=${A(n - 1, 2)}，共 ${fact(n - 2) * A(n - 1, 2)}。`);
    return fill(`${n} 人站成一排，甲不站在两端，共有____种排法。`, String((n - 2) * fact(n - 1)), `先排甲：中间 ${n - 2} 个位置选 1；其余 ${n - 1} 人全排列 ${fact(n - 1)}。共 ${(n - 2) * fact(n - 1)}。`);
  };

  G['counting-03'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const n = int(4, 7), k = int(1, n - 1), a = nz(-3, 3);
      const coef = C(n, k) * a ** (n - k);
      return fill(`(x${sg(a)})${sup(n)} 的展开式中 x${sup(k)} 的系数为____。`.replace('x¹ ', 'x '), m(coef), `通项 T=C(${n},r)x${sup(n)}⁻ʳ(${m(a)})ʳ，令 ${n}−r=${k}，r=${n - k}，系数 C(${n},${n - k})×(${m(a)})${sup(n - k)}=${m(coef)}。`);
    }
    if (t === 2) {
      const n = pick([4, 6, 8]), a = nz(-2, 2), r = n / 2;
      const v = C(n, r) * (-a) ** r;
      return fill(`(x−${a < 0 ? '(' + m(a) + ')' : a}/x)${sup(n)} 的展开式中常数项为____。`.replace('−(−', '+(').replace(/\+\((\d+)\)/, '+$1'), m(v), `通项 C(${n},r)x${sup(n)}⁻ʳ(${m(-a)}/x)ʳ=C(${n},r)(${m(-a)})ʳx${sup(n)}⁻²ʳ，令 ${n}−2r=0，r=${r}，常数项 ${m(v)}。`);
    }
    const a = nz(-3, 3), b = nz(-3, 3), n = int(3, 6);
    if (Math.random() < 0.5) return fill(`(${poly([a, b])})${sup(n)} 展开式中各项二项式系数之和为____。`, String(2 ** n), `二项式系数之和 C(${n},0)+…+C(${n},${n})=2${sup(n)}=${2 ** n}。`);
    return fill(`(${poly([a, b])})${sup(n)} 展开式中各项系数之和为____。`, m((a + b) ** n), `令 x=1：(${m(a)}${sg(b)})${sup(n)}=${m((a + b) ** n)}。`);
  };

  G['counting-04'] = () => {
    const t = int(1, 4);
    if (t === 1) {
      const b = int(3, 6), g = int(2, 5), k = int(2, 4);
      return fill(`从 ${b} 名男生和 ${g} 名女生中选 ${k} 人参加活动，至少有 1 名女生，共有____种选法。`, String(C(b + g, k) - C(b, k)), `间接法：C(${b + g},${k})−C(${b},${k})=${C(b + g, k)}−${C(b, k)}=${C(b + g, k) - C(b, k)}。`);
    }
    if (t === 2) {
      const n = int(4, 6);
      return fill(`把 ${n} 名志愿者分配到 3 个社区，每个社区至少 1 人，共有____种分配方案。`, String(3 ** n - 3 * 2 ** n + 3), `容斥：3${sup(n)}−3×2${sup(n)}+3=${3 ** n - 3 * 2 ** n + 3}。（也可先分组再分配）`);
    }
    if (t === 3) {
      const k = int(6, 12), n = int(3, 5);
      return fill(`把 ${k} 个相同的小球放入 ${n} 个不同的盒子，每个盒子至少 1 个，共有____种放法。`, String(C(k - 1, n - 1)), `隔板法：${k} 个球之间有 ${k - 1} 个空，插 ${n - 1} 块板：C(${k - 1},${n - 1})=${C(k - 1, n - 1)}。`);
    }
    const n = int(3, 7);
    return fill(`把 ${n} 本不同的书分给甲、乙两人，每人至少 1 本，共有____种分法。`, String(2 ** n - 2), `每本书 2 种去向共 2${sup(n)} 种，去掉全给一个人的 2 种：${2 ** n - 2}。`);
  };

  // ================= 概率与统计 =================
  G['probability-01'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const s = int(2, 12); let cnt = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === s) cnt++;
      return fill(`同时掷两枚质地均匀的骰子，点数之和为 ${s} 的概率为____。`, fr(cnt, 36), `共 36 种等可能结果，和为 ${s} 的有 ${cnt} 种，P=${fr(cnt, 36)}。`);
    }
    if (t === 2) {
      const r = int(2, 5), w = int(2, 5), n = r + w, both = Math.random() < 0.5;
      return both ? fill(`袋中有 ${r} 个红球和 ${w} 个白球，从中任取 2 个，取到的都是红球的概率为____。`, fr(C(r, 2), C(n, 2)), `P=C(${r},2)/C(${n},2)=${C(r, 2)}/${C(n, 2)}=${fr(C(r, 2), C(n, 2))}。`)
        : fill(`袋中有 ${r} 个红球和 ${w} 个白球，从中任取 2 个，恰好一红一白的概率为____。`, fr(r * w, C(n, 2)), `P=C(${r},1)C(${w},1)/C(${n},2)=${r * w}/${C(n, 2)}=${fr(r * w, C(n, 2))}。`);
    }
    const n = int(5, 10), e = Math.floor(n / 2), o = n - e;
    return fill(`从 1，2，…，${n} 中任取两个不同的数，其和为偶数的概率为____。`, fr(C(e, 2) + C(o, 2), C(n, 2)), `和为偶数：两偶 C(${e},2) 或两奇 C(${o},2)，共 ${C(e, 2) + C(o, 2)} 种，总数 C(${n},2)=${C(n, 2)}，P=${fr(C(e, 2) + C(o, 2), C(n, 2))}。`);
  };

  G['probability-02'] = () => {
    const t = int(1, 3);
    const P1 = F.n(int(1, 4), 5), P2 = F.n(int(1, 3), 4);
    if (t === 1) {
      const ans = F.sub([1, 1], F.mul(F.sub([1, 1], P1), F.sub([1, 1], P2)));
      return fill(`甲、乙两人独立地解同一道题，甲解出的概率为 ${F.s(P1)}，乙解出的概率为 ${F.s(P2)}，则这道题被解出的概率为____。`, F.s(ans), `至少一人解出 =1−(1−${F.s(P1)})(1−${F.s(P2)})=${F.s(ans)}。`);
    }
    if (t === 2) {
      const ans = F.add(F.mul(P1, F.sub([1, 1], P2)), F.mul(F.sub([1, 1], P1), P2));
      return fill(`甲、乙两人独立射击，命中率分别为 ${F.s(P1)} 和 ${F.s(P2)}，各射击一次，恰有一人命中的概率为____。`, F.s(ans), `P=${F.s(P1)}×${F.s(F.sub([1, 1], P2))}+${F.s(F.sub([1, 1], P1))}×${F.s(P2)}=${F.s(ans)}。`);
    }
    const p = F.n(int(1, 2), 3), n = int(2, 4), miss = F.sub([1, 1], p);
    const ans = F.sub([1, 1], F.n(miss[0] ** n, miss[1] ** n));
    return fill(`某人每次投篮命中的概率为 ${F.s(p)}，各次相互独立，投篮 ${n} 次至少命中 1 次的概率为____。`, F.s(ans), `对立事件“全不中”的概率 (${F.s(miss)})${sup(n)}，所求 =1−${F.s(F.n(miss[0] ** n, miss[1] ** n))}=${F.s(ans)}。`);
  };

  G['probability-03'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const r = int(2, 6), w = int(1, 5), n = r + w;
      return fill(`袋中有 ${r} 个红球、${w} 个白球，不放回地依次取 2 个，已知第一次取到红球，则第二次也取到红球的概率为____。`, fr(r - 1, n - 1), `第一次取走 1 个红球后，剩 ${n - 1} 个球，其中红球 ${r - 1} 个，P=${fr(r - 1, n - 1)}。`);
    }
    if (t === 2) {
      const PB = F.n(int(2, 5), 10); const PAB = F.mul(PB, F.n(int(1, 3), 4));
      return fill(`已知 P(B)=${F.s(PB)}，P(AB)=${F.s(PAB)}，则 P(A|B)=____。`, F.s(F.div(PAB, PB)), `P(A|B)=P(AB)/P(B)=${F.s(F.div(PAB, PB))}。`);
    }
    const p = pick([30, 40, 50, 60, 70]), d1 = pick([1, 2, 3, 4, 5]), d2 = pick([1, 2, 3, 4, 5]);
    const tot = F.add(F.mul(F.n(p, 100), F.n(d1, 100)), F.mul(F.n(100 - p, 100), F.n(d2, 100)));
    if (Math.random() < 0.5) return fill(`甲、乙两厂生产同一种零件，分别占总量的 ${p}% 和 ${100 - p}%，次品率分别为 ${d1}% 和 ${d2}%。任取一个零件，它是次品的概率为____。`, F.s(tot), `全概率公式：${p}%×${d1}%+${100 - p}%×${d2}%=${F.s(tot)}。`);
    const ans = F.div(F.mul(F.n(p, 100), F.n(d1, 100)), tot);
    return fill(`甲、乙两厂生产同一种零件，分别占总量的 ${p}% 和 ${100 - p}%，次品率分别为 ${d1}% 和 ${d2}%。任取一个零件发现是次品，它来自甲厂的概率为____。`, F.s(ans), `贝叶斯公式：P=${p}%×${d1}%÷(${p}%×${d1}%+${100 - p}%×${d2}%)=${F.s(ans)}。`);
  };

  G['probability-04'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const k = int(3, 6);
      return fill(`随机变量 X 的分布列为 P(X=i)=ai（i=1，2，…，${k}），则 a=____。`, fr(2, k * (k + 1)), `概率之和为 1：a(1+2+…+${k})=${k * (k + 1) / 2}a=1，a=${fr(2, k * (k + 1))}。`);
    }
    if (t === 2) {
      const n = int(3, 5), k = int(0, n), [pp, pq] = pick([[1, 2], [1, 3], [2, 3]]);
      const num = C(n, k) * pp ** k * (pq - pp) ** (n - k), den = pq ** n;
      return fill(`X~B(${n},${fr(pp, pq)})，则 P(X=${k})=____。`, fr(num, den), `P(X=${k})=C(${n},${k})(${fr(pp, pq)})${sup(k)}(${fr(pq - pp, pq)})${sup(n - k)}=${fr(num, den)}。`);
    }
    const N = int(6, 10), M = int(2, 4), n = int(2, 3), k = int(1, Math.min(n, M));
    return fill(`${N} 件产品中有 ${M} 件次品，从中任取 ${n} 件，恰有 ${k} 件次品的概率为____。`, fr(C(M, k) * C(N - M, n - k), C(N, n)), `超几何分布：C(${M},${k})C(${N - M},${n - k})/C(${N},${n})=${fr(C(M, k) * C(N - M, n - k), C(N, n))}。`);
  };

  G['probability-05'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const n = int(3, 20), [pp, pq] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]]);
      if (Math.random() < 0.5) return fill(`X~B(${n},${fr(pp, pq)})，则 E(X)=____。`, fr(n * pp, pq), `E(X)=np=${fr(n * pp, pq)}。`);
      return fill(`X~B(${n},${fr(pp, pq)})，则 D(X)=____。`, fr(n * pp * (pq - pp), pq * pq), `D(X)=np(1−p)=${n}×${fr(pp, pq)}×${fr(pq - pp, pq)}=${fr(n * pp * (pq - pp), pq * pq)}。`);
    }
    if (t === 2) {
      const E = int(-3, 6), D = int(1, 6), a = nz(-3, 4), b = int(-5, 5);
      if (Math.random() < 0.5) return fill(`已知 E(X)=${m(E)}，则 E(${poly([a, b], 'X')})=____。`, m(a * E + b), `E(aX+b)=aE(X)+b=${m(a * E + b)}。`);
      return fill(`已知 D(X)=${D}，则 D(${poly([a, b], 'X')})=____。`, String(a * a * D), `D(aX+b)=a²D(X)=${a * a}×${D}=${a * a * D}。（常数 b 不影响方差）`);
    }
    const den = pick([6, 8, 10, 12]), vals = [0, 1, 2, 3];
    let ps; do { ps = [int(1, den - 3), 0, 0, 0]; ps[1] = int(1, den - ps[0] - 2); ps[2] = int(1, den - ps[0] - ps[1] - 1); ps[3] = den - ps[0] - ps[1] - ps[2]; } while (ps[3] < 1);
    const E = vals.reduce((s, v, i) => s + v * ps[i], 0);
    return fill(`随机变量 X 的分布列：P(X=0)=${fr(ps[0], den)}，P(X=1)=${fr(ps[1], den)}，P(X=2)=${fr(ps[2], den)}，P(X=3)=${fr(ps[3], den)}，则 E(X)=____。`, fr(E, den),
      `E(X)=0×${fr(ps[0], den)}+1×${fr(ps[1], den)}+2×${fr(ps[2], den)}+3×${fr(ps[3], den)}=${fr(E, den)}。`);
  };

  G['probability-06'] = () => {
    const t = int(1, 4);
    if (t === 1) {
      const n = pick([5, 6, 8, 10]);
      let data; do { data = Array.from({ length: n }, () => int(1, 12)); } while (data.reduce((a, b) => a + b, 0) % n);
      const mean = data.reduce((a, b) => a + b, 0) / n, v = data.reduce((s, x) => s + (x - mean) ** 2, 0);
      if (Math.random() < 0.5) return fill(`数据 ${data.join('，')} 的平均数为____。`, String(mean), `总和 ${mean * n}÷${n}=${mean}。`);
      return fill(`数据 ${data.join('，')} 的方差为____。`, fr(v, n), `平均数 ${mean}，方差 =Σ(xᵢ−${mean})²/${n}=${v}/${n}=${fr(v, n)}。`);
    }
    if (t === 2) {
      const n = pick([8, 10, 12, 15]), p = pick([25, 30, 40, 50, 60, 75, 80, 90]);
      const data = Array.from({ length: n }, () => int(1, 40)).sort((a, b) => a - b);
      const i = n * p / 100;
      const ans = Number.isInteger(i) ? fr(data[i - 1] + data[i], 2) : String(data[Math.ceil(i) - 1]);
      return fill(`一组数据从小到大排列为：${data.join('，')}，则这组数据的第 ${p} 百分位数是____。`, ans,
        `${n}×${p}%=${i}，${Number.isInteger(i) ? `是整数，取第 ${i} 项和第 ${i + 1} 项的平均数 (${data[i - 1]}+${data[i]})/2=${ans}` : `不是整数，取第 ${Math.ceil(i)} 项 ${ans}`}。`);
    }
    if (t === 3) {
      const a = int(2, 6) * 10, b = int(2, 6) * 10, c = int(2, 6) * 10, tot = a + b + c;
      const sz = tot / 10;
      return fill(`某校高一、高二、高三分别有学生 ${a * 10}，${b * 10}，${c * 10} 人，用分层抽样抽取 ${sz * 10} 人的样本，则高二应抽取____人。`, String(b), `抽样比 ${sz * 10}/${tot * 10}=1/10，高二抽 ${b * 10}×1/10=${b} 人。`);
    }
    const mean = int(2, 10), v = int(1, 6), k = nz(-3, 4), b = int(-5, 5);
    const tx = sb => `${k === 1 ? '' : k === -1 ? '−' : m(k)}x${sb}${b ? sg(b) : ''}`;
    if (Math.random() < 0.5) return fill(`已知数据 x₁，x₂，…，xₙ 的平均数为 ${mean}，则 ${tx('₁')}，${tx('₂')}，…，${tx('ₙ')} 的平均数为____。`, m(k * mean + b), `新平均数 =${m(k)}×${mean}${b ? sg(b) : ''}=${m(k * mean + b)}。`);
    return fill(`已知数据 x₁，x₂，…，xₙ 的方差为 ${v}，则 ${tx('₁')}，${tx('₂')}，…，${tx('ₙ')} 的方差为____。`, String(k * k * v), `方差变为 k² 倍：${k * k}×${v}=${k * k * v}。`);
  };

  G['probability-07'] = () => {
    const mu = int(-2, 100), c = int(1, 10), p = pick([0.1, 0.15, 0.2, 0.3, 0.05, 0.25, 0.35]);
    const t = int(1, 3);
    const f2 = x => String(+x.toFixed(2));
    if (t === 1) return fill(`X~N(${mu},σ²)，若 P(X>${mu + c})=${p}，则 P(${mu - c}<X<${mu + c})=____。`, f2(1 - 2 * p), `由对称性 P(X<${mu - c})=${p}，所求 =1−2×${p}=${f2(1 - 2 * p)}。`);
    if (t === 2) return fill(`X~N(${mu},σ²)，若 P(X>${mu + c})=${p}，则 P(${mu}<X<${mu + c})=____。`, f2(0.5 - p), `P(X>${mu})=0.5，所以 P(${mu}<X<${mu + c})=0.5−${p}=${f2(0.5 - p)}。`);
    const a = mu - c, b = mu + c + 2 * int(0, 3);
    return fill(`X~N(μ,σ²)，若 P(X<${a})=P(X>${b})，则 μ=____。`, fr(a + b, 2), `正态曲线关于 x=μ 对称，μ=(${a}+${b})/2=${fr(a + b, 2)}。`);
  };

  // ================= 导数 =================
  G['derivative-01'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const a = nz(-3, 3), b = int(-4, 4), c = int(-5, 5), d = int(-5, 5), x0 = int(-3, 3);
      const v = 3 * a * x0 * x0 + 2 * b * x0 + c;
      return fill(`已知 f(x)=${poly([a, b, c, d])}，则 f′(${m(x0)})=____。`, m(v), `f′(x)=${poly([3 * a, 2 * b, c])}，代入 x=${m(x0)} 得 ${m(v)}。`);
    }
    if (t === 2) {
      const pool = [['f(x)=x·eˣ', "f′(0)", '1', ['0', 'e', '2']], ['f(x)=x·ln x', "f′(e)", '2', ['1', 'e', '0']], ['f(x)=eˣ/x', "f′(1)", '0', ['e', '1', '−e']],
        ['f(x)=x·sin x', "f′(π/2)", '1', ['0', 'π/2', '−1']], ['f(x)=ln(2x+1)', "f′(0)", '2', ['1', '1/2', '0']], ['f(x)=e²ˣ', "f′(0)", '2', ['1', 'e²', '0']],
        ['f(x)=cos2x', "f′(π/4)", '−2', ['2', '0', '−1']], ['f(x)=(x+1)/(x−1)', "f′(2)", '−2', ['2', '−1', '3']], ['f(x)=x²·ln x', "f′(1)", '1', ['0', '2', '3']],
        ['f(x)=sin x·cos x', "f′(0)", '1', ['0', '−1', '2']], ['f(x)=√x', "f′(4)", '1/4', ['1/2', '2', '1/8']]];
      const [f, at, ans, ds] = pick(pool);
      return choice(`已知 ${f}，则 ${at}=（ ）`, ans, ds, `用求导法则（积、商、复合）求 f′(x)，再代入。`);
    }
    const a = nz(-3, 3), k = pick([2, 3, -1, -2, 3]);
    if (k === 1) return G['derivative-01']();
    return fill(`已知 f(x)=${poly([a, 0, 0])}${k > 0 ? '+' : '−'}${Math.abs(k) === 1 ? '' : Math.abs(k)}x·f′(1)，则 f′(1)=____。`, fr(2 * a, 1 - k), `f′(1) 是常数。求导 f′(x)=${2 * a}x${sg(k)}f′(1)，令 x=1：f′(1)=${2 * a}${sg(k)}f′(1)，解得 f′(1)=${fr(2 * a, 1 - k)}。`);
  };

  G['derivative-02'] = () => {
    if (Math.random() < 0.7) {
      const a = pick([1, -1, 2]), b = int(-3, 3), c = int(-3, 3), d = int(-3, 3), x0 = int(-2, 2);
      const f = x => a * x ** 3 + b * x * x + c * x + d, s = 3 * a * x0 * x0 + 2 * b * x0 + c, y0 = f(x0), bb = y0 - s * x0;
      return choice(`曲线 y=${poly([a, b, c, d])} 在点 (${m(x0)},${m(y0)}) 处的切线方程为（ ）`, line(s, bb),
        [line(s, y0), line(-s || 1, bb), line(s + 1, bb - x0), line(s, bb + 2)],
        `y′=${poly([3 * a, 2 * b, c])}，斜率 k=${m(s)}，切线 y−${y0 < 0 ? '(' + m(y0) + ')' : y0}=${m(s)}(x−${x0 < 0 ? '(' + m(x0) + ')' : x0})，即 ${line(s, bb)}。`);
    }
    const pool = [['y=eˣ 在 x=0 处', 'y=x+1', ['y=x', 'y=ex', 'y=x−1']], ['y=ln x 在 x=1 处', 'y=x−1', ['y=x', 'y=x+1', 'y=2x−2']], ['y=x·ln x 在 x=1 处', 'y=x−1', ['y=x', 'y=2x−2', 'y=−x+1']],
      ['y=2eˣ 在 x=0 处', 'y=2x+2', ['y=2x', 'y=x+2', 'y=2x+1']], ['y=sin x 在 x=0 处', 'y=x', ['y=x+1', 'y=−x', 'y=0']], ['过原点作 y=eˣ 的切线，切线方程', 'y=ex', ['y=x', 'y=x+1', 'y=e²x']],
      ['过原点作 y=ln x 的切线，切线方程', 'y=x/e', ['y=x', 'y=ex', 'y=x−1']]];
    const [c, ans, ds] = pick(pool);
    return choice(`${c}的切线方程为（ ）`.replace('切线方程的切线方程', '切线方程'), ans, ds, `先求导得斜率，再用点斜式；过原点的切线要先设切点 (x₀,y₀)，由 y₀/x₀=f′(x₀) 解出切点。`);
  };

  G['derivative-03'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      let r1, r2; do { r1 = int(-4, 3); r2 = r1 + 2 * int(1, 3); } while (false);
      const b = -3 * (r1 + r2) / 2, c = 3 * r1 * r2;
      const fx = `f(x)=${poly([1, b, c, 0])}`;
      const ask = pick(['dec', 'max', 'min']);
      if (ask === 'dec') return choice(`${fx} 的单调递减区间是（ ）`, `(${m(r1)},${m(r2)})`, [`(−∞,${m(r1)})`, `(${m(r2)},+∞)`, `(−∞,${m(r1)})∪(${m(r2)},+∞)`], `f′(x)=3(${xm(r1)})(${xm(r2)})<0 ⇔ ${m(r1)}<x<${m(r2)}。`);
      return fill(`${fx} 的极${ask === 'max' ? '大' : '小'}值点是 x=____。`, m(ask === 'max' ? r1 : r2), `f′(x)=3(${xm(r1)})(${xm(r2)})，在 x=${m(r1)} 处先增后减（极大），在 x=${m(r2)} 处先减后增（极小）。`);
    }
    if (t === 2) {
      const k = int(1, 3), c = int(-5, 5), max = Math.random() < 0.5;
      return fill(`函数 f(x)=${poly([1, 0, -3 * k * k, c])} 的极${max ? '大' : '小'}值为____。`, m(max ? 2 * k ** 3 + c : c - 2 * k ** 3), `f′(x)=3x²−${3 * k * k}=3(x+${k})(x−${k})，极大值 f(−${k})=${m(2 * k ** 3 + c)}，极小值 f(${k})=${m(c - 2 * k ** 3)}。`);
    }
    const v = 2 * nz(-3, 3);
    return fill(`若函数 f(x)=ax³+bx 在 x=1 处取得极值 ${m(v)}，则 a=____。`, m(-v / 2), `f′(1)=3a+b=0，f(1)=a+b=${m(v)}，解得 a=${m(-v / 2)}，b=${m(3 * v / 2)}。`);
  };

  G['derivative-04'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const k = int(1, 2), lo = int(-4, 0), hi = int(1, 4), max = Math.random() < 0.5;
      const f = x => x ** 3 - 3 * k * k * x;
      const cand = [lo, hi, -k, k].filter(x => x >= lo && x <= hi), vals = cand.map(f);
      const ans = max ? Math.max(...vals) : Math.min(...vals);
      return fill(`函数 f(x)=${poly([1, 0, -3 * k * k, 0])} 在区间 [${m(lo)},${hi}] 上的最${max ? '大' : '小'}值为____。`, m(ans), `比较端点和区间内的极值点：${cand.map((x, i) => `f(${m(x)})=${m(vals[i])}`).join('，')}，最${max ? '大' : '小'}值 ${m(ans)}。`);
    }
    if (t === 2) {
      const k = int(1, 3);
      return choice(`若函数 f(x)=x³−ax 在 [${k},+∞) 上单调递增，则 a 的取值范围是（ ）`, `(−∞,${3 * k * k}]`, [`(−∞,${3 * k * k})`, `[${3 * k * k},+∞)`, `(−∞,${k * k}]`], `f′(x)=3x²−a≥0 在 [${k},+∞) 上恒成立 ⇔ a≤3x² 的最小值 ${3 * k * k}。`);
    }
    const k = int(2, 5);
    return choice(`函数 f(x)=x−${k}ln x 的最小值为（ ）`, `${k}−${k}ln${k}`, [`${k}+${k}ln${k}`, '1', `${k}ln${k}`], `f′(x)=1−${k}/x，x=${k} 时取最小值 f(${k})=${k}−${k}ln${k}。`);
  };

  G['derivative-05'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const k = int(1, 2), B = 2 * k ** 3;
      return choice(`若函数 f(x)=x³−${3 * k * k}x+m 有三个零点，则 m 的取值范围是（ ）`, `(${m(-B)},${B})`, [`[${m(-B)},${B}]`, `(${m(-k)},${k})`, `(−∞,${m(-B)})∪(${B},+∞)`], `极大值 f(−${k})=${B}+m>0，极小值 f(${k})=m−${B}<0，得 ${m(-B)}<m<${B}。`);
    }
    if (t === 2) {
      const mm = pick([0, 0.5, 1, 2, 3, -1]);
      const cnt = mm < 1 ? 0 : mm === 1 ? 1 : 2;
      return fill(`函数 f(x)=eˣ−x−${mm < 0 ? '(' + mm + ')' : mm} 的零点个数为____。`.replace('−(-1)', '+1').replace('−0 ', ' '), String(cnt), `f′(x)=eˣ−1，f 在 x=0 取最小值 f(0)=1−${mm < 0 ? '(' + mm + ')' : mm}=${1 - mm}，${1 - mm > 0 ? '恒正，没有零点' : 1 - mm === 0 ? '只有一个零点 x=0' : '最小值为负，左右各一个零点'}。`);
    }
    return choice('若 ln x≤x+a 对任意 x>0 恒成立，则实数 a 的取值范围是（ ）', '[−1,+∞)', ['(−1,+∞)', '[1,+∞)', '[0,+∞)'], '令 g(x)=ln x−x，g′(x)=1/x−1，在 x=1 处取最大值 −1，所以 a≥−1。');
  };

  G['derivative-06'] = () => {
    const a = int(1, 4), A_ = a === 1 ? '' : String(a), c = x => (a === 1 ? x : a + x);
    const pool = [
      [`f(x)=${A_}x·ln x`, '最小值', `−${a}/e`, [`−${c('e')}`, `${a}/e`, '0'], `f′(x)=${A_}(ln x+1)，x=1/e 时取最小值 −${a}/e。`],
      [`f(x)=${A_}ln x/x`, '最大值', `${a}/e`, [c('e'), `−${a}/e`, String(a)], `f′(x)=${A_}(1−ln x)/x²，x=e 时取最大值 ${a}/e。`],
      [`f(x)=${A_}x·eˣ`, '最小值', `−${a}/e`, [`−${c('e')}`, `${a}/e`, '0'], `f′(x)=${A_}(x+1)eˣ，x=−1 时取最小值 −${a}/e。`],
      [`f(x)=${A_}eˣ/x（x>0）`, '最小值', c('e'), [`${a}/e`, String(a), c('e²')], `f′(x)=${A_}eˣ(x−1)/x²，x=1 时取最小值 ${c('e')}。`]];
    const [f, w, ans, ds, e] = pick(pool);
    return choice(`函数 ${f} 的${w}为（ ）`, ans, ds, e);
  };

  // ================= 数学建模 =================
  G['modeling-01'] = () => {
    if (Math.random() < 0.6) {
      const c = int(2, 10), xs = c + int(2, 10), k = int(1, 5), Acoef = k * (2 * xs - c);
      return fill(`某商品进价为每件 ${c} 元，售价为 x 元时，每天可卖出 (${Acoef}−${k === 1 ? '' : k}x) 件。为使每天利润最大，售价应定为____元。`, String(xs),
        `利润 L=(x−${c})(${Acoef}−${k === 1 ? '' : k}x)，是开口向下的二次函数，两根为 ${c} 和 ${Acoef / k}，对称轴 x=(${c}+${Acoef / k})/2=${xs}。`);
    }
    const b = int(8, 14), r = int(2, 3), d = int(4, 15);
    return fill(`某城市出租车 3 km 以内收费 ${b} 元，超过 3 km 的部分每千米 ${r} 元（不足 1 km 按 1 km 计）。乘车 ${d} km 应付____元。`, String(d <= 3 ? b : b + (d - 3) * r), d <= 3 ? `不超过 3 km，付起步价 ${b} 元。` : `${b}+(${d}−3)×${r}=${b + (d - 3) * r}。`);
  };

  G['modeling-02'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const T = pick([10, 15, 20, 30]), k = int(2, 6), N0 = pick([100, 200, 500, 1000]);
      return fill(`某细菌每 ${T} 分钟分裂一次（1 个变 2 个），开始有 ${N0} 个，经过 ${T * k} 分钟后有____个。`, String(N0 * 2 ** k), `分裂 ${k} 次：${N0}×2${sup(k)}=${N0 * 2 ** k}。`);
    }
    if (t === 2) {
      const h = pick([5, 8, 10, 30]), k = int(1, 4), m0 = pick([64, 128, 256, 80, 160]);
      return fill(`某放射性物质的半衰期为 ${h} 天，现有 ${m0} 克，经过 ${h * k} 天后剩余____克。`, fr(m0, 2 ** k), `经过 ${k} 个半衰期：${m0}×(1/2)${sup(k)}=${fr(m0, 2 ** k)}。`);
    }
    const [r, lr] = pick([[5, 0.0212], [10, 0.0414], [20, 0.0792], [25, 0.0969], [8, 0.0334], [12, 0.0492]]);
    const [T, lT] = pick([[2, 0.3010], [3, 0.4771], [5, 0.6990]]);
    const n = Math.ceil(lT / lr);
    return fill(`某公司年利润每年增长 ${r}%，至少经过____年利润能超过现在的 ${T} 倍。（参考数据：lg${T}≈${lT}，lg${(1 + r / 100).toFixed(2).replace(/0$/, '')}≈${lr}）`, String(n),
      `(1+${r}%)ⁿ>${T}，n>lg${T}/lg${(1 + r / 100).toFixed(2).replace(/0$/, '')}≈${(lT / lr).toFixed(2)}，最小 n=${n}。`);
  };

  G['modeling-03'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const w = int(2, 12), c = int(1, 3);
      return fill(`玩一个游戏：每次付 ${c} 元，掷一枚骰子，掷出 6 点得 ${w} 元，否则无奖。玩一次的期望收益（得到的钱减去付出的钱）为____元。`, fr(w - 6 * c, 6), `E=${w}×1/6−${c}=${fr(w - 6 * c, 6)}。`);
    }
    if (t === 2) {
      const N = int(8, 20), M = int(2, 5), n = int(2, 5);
      return fill(`${N} 件产品中有 ${M} 件次品，从中任取 ${n} 件，次品件数 X 的数学期望为____。`, fr(n * M, N), `超几何分布 E(X)=n·M/N=${n}×${M}/${N}=${fr(n * M, N)}。`);
    }
    const g1 = int(2, 9) * 10, l1 = int(1, 5) * 10, p1 = pick([[1, 2], [2, 3], [3, 4], [3, 5]]);
    const g2 = int(2, 9) * 10, l2 = int(1, 5) * 10, p2 = pick([[1, 2], [2, 3], [3, 4], [2, 5]]);
    const E1 = F.sub(F.mul([g1, 1], p1), F.mul([l1, 1], F.n(p1[1] - p1[0], p1[1]))), E2 = F.sub(F.mul([g2, 1], p2), F.mul([l2, 1], F.n(p2[1] - p2[0], p2[1])));
    const d = E1[0] * E2[1] - E2[0] * E1[1];
    if (!d) return G['modeling-03']();
    const ans = d > 0 ? '项目甲' : '项目乙';
    return choice(`项目甲：成功概率 ${fr(...p1)}，成功赚 ${g1} 万元，失败亏 ${l1} 万元；项目乙：成功概率 ${fr(...p2)}，成功赚 ${g2} 万元，失败亏 ${l2} 万元。按期望收益应选择（ ）`, ans,
      [d > 0 ? '项目乙' : '项目甲', '两个一样', '无法判断'], `E(甲)=${F.s(E1)} 万元，E(乙)=${F.s(E2)} 万元，选期望较大的${ans}。`);
  };

  G['modeling-04'] = () => {
    const t = int(1, 3);
    if (t === 1) { const L = 4 * int(5, 30); return fill(`用长为 ${L} m 的篱笆靠墙围一个矩形菜园（靠墙一边不用篱笆），菜园面积的最大值为____m²。`, String(L * L / 8), `设垂直墙的边为 x，面积 S=x(${L}−2x)，x=${L / 4} 时最大，S=${L / 4}×${L / 2}=${L * L / 8}。`); }
    if (t === 2) { const P = 4 * int(2, 25); return fill(`周长为 ${P} 的矩形，面积的最大值为____。`, String(P * P / 16), `长+宽=${P / 2}，当长=宽=${P / 4} 时面积最大，为 ${P * P / 16}。`); }
    const s = int(1, 5), a = 6 * s;
    return fill(`用边长为 ${a} cm 的正方形铁皮，在四角各剪去一个边长为 x cm 的小正方形，做成无盖盒子。容积最大时 x=____cm。`, String(s), `V=x(${a}−2x)²，V′=(${a}−2x)(${a}−6x)=0，得 x=${s}（x=${a / 2} 舍去），此时最大容积 ${16 * s ** 3} cm³。`);
  };

  G['modeling-05'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const p = nz(-3, 3), q = nz(-3, 3), x = int(-4, 4), y = int(-4, 4), z = int(-4, 4);
      const op = (a, b) => p * a + q * b - a * b;
      const opS = `a⊕b=${m(p)}a${sg(q)}b−ab`.replace('=1a', '=a').replace('=−1a', '=−a').replace(/([+−])1b/, '$1b');
      const r1 = op(x, y), r2 = op(r1, z);
      return fill(`定义新运算 ${opS}，则 (${m(x)}⊕${m(y)})⊕${m(z)}=____。`, m(r2), `先算 ${m(x)}⊕${m(y)}=${m(r1)}，再算 ${m(r1)}⊕${m(z)}=${m(r2)}。`);
    }
    if (t === 2) {
      const [a, b, c, d] = [int(-5, 5), int(-5, 5), int(-5, 5), int(-5, 5)];
      return fill(`定义行列式 |a b; c d|=ad−bc，则 |${m(a)} ${m(b)}; ${m(c)} ${m(d)}|=____。`, m(a * d - b * c), `${m(a)}×${m(d)}−${m(b)}×${m(c)}=${m(a * d - b * c)}。`);
    }
    const N = int(5, 20); let s = 0; for (let k = 1; k <= N; k++) s += Math.floor(Math.log2(k) + 1e-9);
    return fill(`[x] 表示不超过 x 的最大整数，则 [log₂1]+[log₂2]+[log₂3]+…+[log₂${N}]=____。`, String(s), `按区间分组：1 →0；2~3 →1；4~7 →2；8~15 →3；16~31 →4。逐段相加得 ${s}。`);
  };

  // ================= 代数与多项式 =================
  G['algebra-01'] = () => {
    const t = int(1, 3);
    if (t === 1) {
      const a = nz(-4, 4), b = nz(-4, 4), c = nz(-4, 4);
      return fill(`(${xm(-a)})(${xm(-b)})(${xm(-c)}) 展开后 x 的系数为____。`, m(a * b + b * c + c * a), `x 的系数 = 任取两个常数相乘再相加：${par(a)}×${par(b)}+${par(b)}×${par(c)}+${par(c)}×${par(a)}=${m(a * b + b * c + c * a)}。`);
    }
    if (t === 2) {
      const a = nz(-3, 3);
      return choice(`(${xm(-a)})³=（ ）`, poly([1, 3 * a, 3 * a * a, a ** 3]), [poly([1, a, a * a, a ** 3]), poly([1, 3 * a, 3 * a * a, 3 * a ** 3]), poly([1, -3 * a, 3 * a * a, -(a ** 3)])],
        `(x+a)³=x³+3ax²+3a²x+a³，a=${m(a)}。`);
    }
    const p = int(-4, 4), q = int(-4, 4), r = nz(-4, 4);
    return fill(`(${poly([1, p, q])})(${xm(-r)}) 展开后 x² 的系数为____。`, m(r + p), `x² 项来自 x²·${m(r)} 和 ${m(p)}x·x，系数 ${m(r)}${sg(p)}=${m(r + p)}。`);
  };

  G['algebra-02'] = () => {
    const t = int(1, 3);
    const cs = [1, int(-4, 4), int(-5, 5), int(-6, 6)], f = x => cs[0] * x ** 3 + cs[1] * x * x + cs[2] * x + cs[3];
    if (t === 1) { const a = nz(-3, 3); return fill(`多项式 f(x)=${poly(cs)} 除以 ${xm(a)} 的余数为____。`, m(f(a)), `余数定理：余数 =f(${m(a)})=${m(f(a))}。`); }
    if (t === 2) {
      const a = nz(-3, 3), b = int(-4, 4), k = int(-5, 5);
      const cst = -(a ** 3 + k * a * a + b * a);
      return fill(`若 ${xm(a)} 是多项式 x³+kx²${b ? sg(b) + 'x' : ''}${cst ? sg(cst) : ''} 的一个因式，则 k=____。`, m(k), `因式定理：f(${m(a)})=0，即 ${m(a ** 3)}+${a * a === 1 ? '' : a * a}k${b * a ? sg(b * a) : ''}${cst ? sg(cst) : ''}=0，k=${m(k)}。`);
    }
    const r1 = f(1), r2 = f(2);
    return choice(`多项式 f(x)=${poly(cs)} 除以 (x−1)(x−2) 的余式为（ ）`, poly([r2 - r1, 2 * r1 - r2]) , [poly([r1 - r2, 2 * r2 - r1]), poly([r2 - r1, r1]), poly([r1, r2])],
      `设余式 px+q：f(1)=p+q=${m(r1)}，f(2)=2p+q=${m(r2)}，得 p=${m(r2 - r1)}，q=${m(2 * r1 - r2)}。`);
  };

  G['algebra-03'] = () => {
    let x1, x2; do { x1 = int(-5, 6); x2 = int(-5, 6); } while (x1 === 0 || x2 === 0);
    const s = x1 + x2, p = x1 * x2, eq = `${poly([1, -s, p])}=0`;
    const t = int(1, 4);
    if (t === 1) return fill(`设 x₁，x₂ 是方程 ${eq} 的两根，则 x₁²+x₂²=____。`, String(s * s - 2 * p), `x₁+x₂=${m(s)}，x₁x₂=${m(p)}，x₁²+x₂²=(x₁+x₂)²−2x₁x₂=${s * s - 2 * p}。`);
    if (t === 2) return fill(`设 x₁，x₂ 是方程 ${eq} 的两根，则 1/x₁+1/x₂=____。`, fr(s, p), `1/x₁+1/x₂=(x₁+x₂)/(x₁x₂)=${m(s)}/${m(p)}=${fr(s, p)}。`);
    if (t === 3) return fill(`设 x₁，x₂ 是方程 ${eq} 的两根，则 |x₁−x₂|=____。`, String(Math.abs(x1 - x2)), `|x₁−x₂|=√((x₁+x₂)²−4x₁x₂)=√${(x1 - x2) ** 2}=${Math.abs(x1 - x2)}。`);
    return fill(`设 x₁，x₂ 是方程 ${eq} 的两根，则 (x₁−1)(x₂−1)=____。`, m(p - s + 1), `(x₁−1)(x₂−1)=x₁x₂−(x₁+x₂)+1=${m(p)}−${s < 0 ? '(' + m(s) + ')' : s}+1=${m(p - s + 1)}。`);
  };

  // ---------- 对外接口 ----------
  let serial = 0;
  function make(kpId) {
    const fn = G[kpId];
    if (!fn) return null;
    for (let tries = 0; tries < 20; tries++) {
      try {
        const q = fn();
        if (!q) continue;
        const fix = t => (typeof t === 'string' ? t.replace(/(^|[^\w])-(?=\d)/g, '$1−') : t);
        q.content = fix(q.content); q.answer = fix(q.answer); q.explanation = fix(q.explanation);
        if (q.options) q.options = q.options.map(fix);
        q.id = `g:${kpId}:${Date.now().toString(36)}${(serial++).toString(36)}`;
        q.knowledgePointId = kpId;
        q.generated = true;
        return q;
      } catch (e) { if (tries === 19) console.warn('生成失败', kpId, e); }
    }
    return null;
  }
  const api = { make, has: id => !!G[id], ids: () => Object.keys(G) };
  if (typeof window !== 'undefined') window.QGen = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
