(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const html = document.documentElement, giam = matchMedia('(prefers-reduced-motion:reduce)').matches, TINH = giam && !html.classList.contains('bat');
const ng = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.min(b, Math.max(a, v));

/* màn mở đầu: tự hết bằng CSS, chạm hoặc bấm phím thì bỏ qua */
const moDau = $('#mo-dau'); if (html.classList.contains('mo')) { const boQua = () => { html.classList.remove('mo'); moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); }; ['pointerdown', 'keydown', 'wheel'].forEach(k => addEventListener(k, boQua, { passive: true })); moDau.addEventListener('animationend', e => { if (e.target === moDau) { moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); } }); }

/* hiệu ứng luôn chạy; máy đang tắt hoạt ảnh thì có thêm nút để tắt */
if (giam) { const n = $('#hieuUng'); n.hidden = false; n.textContent = TINH ? 'Bật hiệu ứng' : 'Tắt hiệu ứng';
  n.onclick = () => { try { localStorage.setItem('hieu-ung', TINH ? '1' : '0') } catch (e) {} const u = new URL(location.href); u.searchParams.delete('hieuung'); if (TINH) u.searchParams.set('hieuung', '1'); u.hash = ''; location.href = u.href; }; }

/* đọc báo cáo ngay trong trang */
const hop = $('#hop'), kho = $('#hopTrang'); let nho = null, quaVT = false;
const tenTep = TEN.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/ /g, '-');
const moBai = (n, tr = 1) => { const [, ten, so] = BAI[n - 1]; $('#hopTen').textContent = `Bài ${n}. ${ten}`; const p = $('#hopPdf'); p.href = `assets/pdf/bai-${n}.pdf`; p.setAttribute('download', `${tenTep}-Bai-${n}.pdf`);
  $$('.hop-bai button').forEach(b => { const d = +b.dataset.bai === n; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); });
  kho.replaceChildren(...Array.from({ length: so }, (_, i) => { const m = new Image(1240, 1754); m.loading = Math.abs(i + 1 - tr) < 2 ? 'eager' : 'lazy'; m.src = `assets/trang/b${n}-${i + 1}.webp`; m.alt = `Bài ${n}, trang ${i + 1} trên ${so}`; return m; }));
  if (!hop.open) { hop.showModal(); html.style.overflow = 'hidden'; if (!TINH && !quaVT) hop.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  kho.scrollTop = tr > 1 ? kho.children[tr - 1].offsetTop - kho.offsetTop - 6 : 0; };
document.addEventListener('click', e => { const b = e.target.closest('[data-bai]'); if (!b) return; if (!hop.contains(b)) nho = b; const mo = () => moBai(+b.dataset.bai, +(b.dataset.trang || 1));
  if (TINH || hop.open || !document.startViewTransition) return mo();
  /* trang nhỏ lớn dần thành báo cáo */
  const o = b.closest('.bai'), tu = b.matches('.nho') ? b : o && $('.nho', o); if (!tu) return mo(); quaVT = true; tu.style.viewTransitionName = 'bao-cao';
  const t = document.startViewTransition(() => { tu.style.viewTransitionName = ''; hop.style.viewTransitionName = 'bao-cao'; mo(); }); t.finished.finally(() => { hop.style.viewTransitionName = tu.style.viewTransitionName = ''; quaVT = false; }); });
$('#hopDong').onclick = () => hop.close(); hop.addEventListener('close', () => { html.style.overflow = ''; kho.replaceChildren(); nho && nho.focus({ preventScroll: true }); });
hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
const xem = $('#xem'); $$('[data-anh]').forEach(b => b.onclick = () => { const m = $('img', xem); m.src = b.dataset.anh; m.alt = $('img', b).alt; xem.showModal(); }); $('#xemDong').onclick = () => xem.close(); xem.addEventListener('click', e => { if (e.target === xem) xem.close(); });

/* mục đang xem */
const muc = $$('#nav nav a'), phan = muc.map(a => $(a.hash)), ket = $('#ket'); let DO = null, cho = false, cuV = -2;
const doc = () => { cho = false; if (!DO) DO = [...phan, ket].map(e => e.getBoundingClientRect().top + scrollY); const g = scrollY + innerHeight * .5, v = g > DO[3] ? -1 : g > DO[2] ? 2 : g > DO[1] ? 1 : g > DO[0] ? 0 : -1; html.classList.toggle('da-cuon', scrollY > 40);
  if (v !== cuV) { cuV = v; muc.forEach((a, k) => a.classList.toggle('dang', k === v)); } };
const goi = () => { if (!cho) { cho = true; requestAnimationFrame(doc); } }; addEventListener('scroll', goi, { passive: true }); new ResizeObserver(() => { DO = null; goi(); }).observe(document.body); addEventListener('resize', () => { DO = null; goi(); }); doc();
$$('[data-tre] > *').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));
/* đồ thị cung cầu bằng dây đèn: kéo thanh trượt, điểm cân bằng tính lại */
const NSVG = 'http://www.w3.org/2000/svg', vs = (t, a, cha) => { const e = document.createElementNS(NSVG, t); for (const k in a) e.setAttribute(k, a[k]); cha.append(e); return e; };
const SO_DEN = 24, oDen = $('#dayDen'), taoDay = mau => { const d = vs('path', { fill: 'none', stroke: mau, 'stroke-width': 3, 'stroke-linecap': 'round' }, oDen); const b = Array.from({ length: SO_DEN }, () => { const n = vs('g', {}, oDen); vs('circle', { r: 25, fill: 'url(#sang)' }, n); vs('circle', { r: 4.6, fill: '#fff9e2' }, n); return n; }); return { d, b }; };
const dCau = taoDay('#e2626a'), dCung = taoDay('#5fb596'), kCau = $('#kCau'), kCung = $('#kCung');
/* x: lượng 0..1, trả về giá 0..1 */
const giaCau = (x, k) => .1 + .82 * Math.pow(1 - kep((x - k) / 1.12 + .06, 0, 1), 1.7), giaCung = (x, k) => .1 + .8 * Math.pow(kep((x - k) / 1.12 + .06, 0, 1), 1.7);
const X = x => 90 + x * 800, Y = y => 420 - y * 390;
const canBang = (a, b) => { let l = 0, h = 1; for (let i = 0; i < 30; i++) { const m = (l + h) / 2; giaCau(m, a) > giaCung(m, b) ? l = m : h = m; } return [l, giaCau(l, a)]; };
const veDay = (o, f, k) => { let s = ''; for (let i = 0; i <= 40; i++) s += (i ? 'L' : 'M') + X(i / 40).toFixed(1) + ' ' + Y(f(i / 40, k)).toFixed(1); o.d.setAttribute('d', s); o.b.forEach((n, i) => { const x = (i + .5) / SO_DEN; n.setAttribute('transform', `translate(${X(x).toFixed(1)} ${Y(f(x, k)).toFixed(1)})`); }); };
const [Q0, P0] = canBang(0, 0);
const veCb = () => { const a = kCau.value / 420, b = kCung.value / 420, [q, p] = canBang(a, b); veDay(dCau, giaCau, a); veDay(dCung, giaCung, b);
  $('#saoCb').setAttribute('transform', `translate(${X(q)} ${Y(p)})`); $('#giong').setAttribute('d', `M${X(q)} ${Y(p) + 34}V420M${X(q) - 34} ${Y(p)}H70`);
  const c1 = $('#chuCau'), c2 = $('#chuCung'); c1.setAttribute('x', 908); c1.setAttribute('y', Y(giaCau(1, a)) + 8); c2.setAttribute('x', 908); c2.setAttribute('y', Y(giaCung(1, b)) + 8);
  const n = (v, m) => Math.abs(v) < .012 ? `${m} gần như giữ nguyên` : `${m} ${v > 0 ? 'tăng' : 'giảm'}`; $('#loiCb').textContent = a || b ? `${n(p - P0, 'Giá')}, ${n(q - Q0, 'lượng')}.` : 'Kéo thanh cầu hoặc cung để xem điểm cân bằng dịch chuyển.'; };
let choCb = false; [kCau, kCung].forEach(k => { k.value = 0; k.addEventListener('input', () => { if (!choCb) { choCb = true; requestAnimationFrame(() => { choCb = false; veCb(); }); } }); }); veCb();

if (TINH) return;

/* chuyển động chỉ chạy ở phần đang trên màn hình */
html.classList.add('cd');
const xemVung = new IntersectionObserver(ds => ds.forEach(d => { d.target.classList.toggle('song', d.isIntersecting); if (d.intersectionRatio > .2 || d.intersectionRect.height > innerHeight * .34) d.target.classList.add('da'); }), { threshold: [0, .1, .21, .35] });
const vung = $$('.vung'); vung.forEach(e => xemVung.observe(e));
/* chuột: --mx --my của phần đang xem, từ -1 tới 1 */
let choC = false, mx = 0, my = 0; const theoChuot = []; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!choC && theoChuot.length) { choC = true; requestAnimationFrame(() => { choC = false; theoChuot.forEach(f => f(mx, my)); }); } }, { passive: true });
/* nghiêng theo chuột: đặt --rx --ry --px --py */
const nghieng = (e, q, k) => { e.addEventListener('pointermove', v => { if (v.pointerType === 'touch') return; const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width * 2 - 1, y = (v.clientY - r.top) / r.height * 2 - 1, s = q.style; s.setProperty('--ry', (x * k).toFixed(2) + 'deg'); s.setProperty('--rx', (-y * k).toFixed(2) + 'deg'); s.setProperty('--px', x.toFixed(3)); s.setProperty('--py', y.toFixed(3)); }); e.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(n => q.style.removeProperty(n))); };
/* tuyết trong quả cầu ảnh, phần tử DOM */
const oRoi = $('.kinh-anh .roi'), binh = $('.binh'), tuyetRoi = (n, nhanh) => { const D = oRoi.offsetWidth; for (let i = 0; i < n; i++) { const e = document.createElement('i'), w = ng(.007, .017) * D, d = nhanh ? ng(1400, 2800) : ng(7000, 14000), k = ng(-.09, .09) * D; e.className = 'bt'; e.style.cssText = `width:${w}px;height:${w}px;left:${ng(0, 100)}%;opacity:${ng(.6, .95)}`; oRoi.append(e);
  const a = e.animate(nhanh ? [{ transform: `translate(0,${D * 1.05}px)` }, { transform: `translate(${k * 3}px,${D * ng(.05, .5)}px)`, offset: .35, easing: 'ease-in' }, { transform: `translate(${-k}px,${D * 1.08}px)` }] : [{ transform: 'translate(0,0)' }, { transform: `translate(${k}px,${D * .5}px)` }, { transform: `translate(${-k * .5}px,${D * 1.08}px)` }], nhanh ? { duration: d, easing: 'ease-out' } : { duration: d, delay: -ng(0, d), iterations: Infinity });
  if (nhanh) a.onfinish = () => e.remove(); else tr.push(a); } }, tr = [];
tuyetRoi(26); new IntersectionObserver(d => tr.forEach(a => d[0].isIntersecting ? a.play() : a.pause())).observe(oRoi);
const rung = e => { if (e.classList.contains('rung')) return; e.classList.add('rung'); setTimeout(() => e.classList.remove('rung'), 920); };
$('.lac').onclick = () => { rung(binh); if (oRoi.childElementCount < 130) tuyetRoi(60, true); };
/* rê chuột vào quả cầu của từng bài thì lắc */
$$('.khung-cau').forEach(b => b.addEventListener('pointerenter', () => rung($('.cau', b))));

/* quả cầu nghiêng theo chuột, cảnh bên trong lệch lớp tạo chiều sâu */
$$('.khung-cau').forEach(k => nghieng(k, k, 8)); nghieng($('#dau'), $('.qua'), 7); nghieng($('.treo'), $('.the-qua'), 7);
theoChuot.push((x, y) => { if (!$('#dau').classList.contains('song')) return; const b = $('.bokeh').style; b.setProperty('--px', (x / innerWidth * 2 - 1).toFixed(3)); b.setProperty('--py', (y / innerHeight * 2 - 1).toFixed(3)); });

/* ông già Noel và ba tuần lộc bay quanh trang, mỗi chuyến một đường khác, rải quà dọc đường */
const doanN = $('#doanNoel'), xeBay = document.createElement('div'), xeS = $('.xe', doanN); xeBay.className = 'xe-bay'; doanN.append(xeBay); xeBay.append(xeS);
/* điểm theo tỉ lệ màn hình: tâm xe đi qua lần lượt */
const DUONG = [[[-.3, .62], [.2, .3], [.55, .2], [.85, .36], [1.3, .1]], [[-.3, .25], [.2, .5], [.5, .74], [.8, .5], [1.3, .3]], [[-.3, .85], [.25, .72], [.5, .35], [.75, .2], [1.3, -.1]], [[-.3, .14], [.3, .2], [.6, .5], [.8, .78], [1.3, .7]]];
const cong = (p, t) => { const n = p.length - 1, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n, i + 2)]; return [0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u)); };
const HOP = ['#c62836,#f0c56a', '#2f7462,#f0c56a', '#e2b04c,#a81b2c'];
const thaQua = (x, y) => { const [m, n] = HOP[Math.floor(Math.random() * 3)].split(','), e = document.createElement('div'); e.className = 'qua-roi'; e.innerHTML = `<svg viewBox="0 -16 40 56" style="display:block;overflow:visible"><rect width="40" height="38" rx="4" fill="${m}"/><path d="M16 0h8v38h-8zM0 14h40v7H0z" fill="${n}"/><path d="M20 0q-17 -17 -19 -5q2 7 19 5q17 -17 19 -5q-2 7 -19 5z" fill="${n}"/></svg>`; doanN.append(e);
  const k = ng(-60, 60), g = ng(-160, 160); e.animate([{ transform: `translate(${x}px,${y}px) rotate(0) scale(.4)` }, { transform: `translate(${x + k * .4}px,${y + 40}px) rotate(${g * .2}deg) scale(1)`, offset: .14, easing: 'cubic-bezier(.5,0,.9,.7)' }, { transform: `translate(${x + k}px,${innerHeight + 80}px) rotate(${g}deg) scale(1)` }], { duration: ng(2300, 3300) }).onfinish = () => e.remove(); };
let chuyen = 0; const bayQuanh = () => { if (document.hidden || hop.open || xem.open) return setTimeout(bayQuanh, 3000);
  const p = DUONG[chuyen % 4], nguoc = chuyen % 2, W = innerWidth, H = innerHeight, r = xeBay.offsetWidth, c = xeBay.offsetHeight, co = [1, .8, 1.12, .7][chuyen % 4], T = W < 760 ? 7500 : 10500, K = [], N = 40; chuyen++;
  const o = t => { const [x, y] = cong(p, t), nx = (nguoc ? 1 - x : x) * (W + r * .9) - r * .45; return [nx, y * H]; };
  for (let i = 0; i <= N; i++) { const t = i / N, [x, y] = o(t), [x1, y1] = o(Math.max(0, t - .012)), [x2, y2] = o(Math.min(1, t + .012)), g = Math.atan2(y2 - y1, Math.abs(x2 - x1)) * 57.3; K.push({ transform: `translate(${(x - r / 2).toFixed(1)}px,${(y - c / 2).toFixed(1)}px) scale(${nguoc ? -co : co},${co}) rotate(${kep(g, -28, 28).toFixed(2)}deg)` }); }
  xeBay.style.visibility = 'visible'; const a = xeBay.animate(K, { duration: T, fill: 'both' });
  const hen = [.3, .43, .56, .7].map(t => setTimeout(() => { if (hop.open || document.hidden) return; const [x, y] = o(t); thaQua(x + (nguoc ? 1 : -1) * r * co * .22, y); }, t * T));
  a.onfinish = () => { a.cancel(); xeBay.style.visibility = 'hidden'; setTimeout(bayQuanh, ng(3500, 6000)); }; };
setTimeout(bayQuanh, html.classList.contains('mo') ? 3000 : 900);

})();
