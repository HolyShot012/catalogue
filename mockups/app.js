// Shared header/footer and the small bits of behaviour the mockups need.
// Each page sets <body data-page="home|products|product|about|warranty|faq|contact">.

const IMG = {
  logo: '../frontend/public/logo.png',
  showcase: '../frontend/src/assets/parts-showcase.webp',
  banner: '../frontend/src/assets/parts-banner.webp',
  piston: '../frontend/src/assets/product-piston.webp',
  inox: '../frontend/src/assets/product-xi-lanh-inox.webp',
  photo: (name) => `../backend/seed/photos/${name}.webp`,
};

const NAV = [
  ['home', 'index.html', 'Trang chủ'],
  ['products', 'san-pham.html', 'Sản phẩm'],
  ['about', 'gioi-thieu.html', 'Giới thiệu'],
  ['warranty', 'bao-hanh.html', 'Bảo hành'],
  ['faq', 'hoi-dap.html', 'Hỏi đáp'],
  ['contact', 'lien-he.html', 'Liên hệ'],
];

const ICON = {
  search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5E5A53" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
};

function renderChrome() {
  const page = document.body.dataset.page;
  const nav = NAV.map(([id, href, label]) =>
    `<a href="${href}"${id === page ? ' class="active" aria-current="page"' : ''}>${label}</a>`).join('');

  document.body.insertAdjacentHTML('afterbegin', `
    <div class="topbar"><div class="wrap">
      <span>149 Bùi Thanh Khiết, Tân Túc, Bình Chánh, TP.HCM · Giao hàng toàn quốc</span>
      <span class="phones"><a href="tel:0903902070">0903 902 070 (Mr. Phong)</a><a href="tel:0918727816">0918 727 816 (Mr. Vũ)</a></span>
    </div></div>
    <header class="header"><div class="wrap">
      <a class="brand" href="index.html"><img src="${IMG.logo}" alt="Logo Đại Lộc Phát"><span class="brand-name"><b>ĐẠI LỘC PHÁT</b><small>Phụ tùng động cơ xe tải</small></span></a>
      <nav class="nav" id="nav" aria-label="Chính">${nav}</nav>
      <form class="search" action="san-pham.html" role="search">${ICON.search}<input type="search" name="q" aria-label="Tìm phụ tùng" placeholder="Tìm: piston, xi lanh, Hino…"></form>
      <a class="btn btn-accent" href="https://zalo.me/0903902070" target="_blank" rel="noopener">Báo giá qua Zalo</a>
      <button class="menu-btn" type="button" aria-label="Mở menu" aria-expanded="false" aria-controls="nav">${ICON.menu}</button>
    </div></header>`);

  document.body.insertAdjacentHTML('beforeend', `
    <section class="cta-band"><div class="wrap">
      <div><h2>Cần phụ tùng gấp? Gọi ngay.</h2><p>Mr. Phong 0903 902 070 · Mr. Vũ 0918 727 816 · Bàn 028 3760 0348</p></div>
      <div class="actions"><a class="btn btn-lg btn-dark" href="tel:0903902070">Gọi điện</a><a class="btn btn-lg btn-light" href="https://zalo.me/0903902070" target="_blank" rel="noopener">Nhắn Zalo</a></div>
    </div></section>
    <footer class="footer">
      <div class="wrap cols">
        <div class="brand-txt"><b>ĐẠI LỘC PHÁT</b>Công Ty Sản Xuất Thương Mại Đại Lộc Phát. Hơn 31 năm sản xuất và phân phối phụ tùng động cơ xe tải.<br>149 Bùi Thanh Khiết, Tân Túc, Bình Chánh, TP.HCM.</div>
        <div><h4>Sản phẩm</h4><ul><li><a href="san-pham.html?c=Xi lanh">Xi lanh</a></li><li><a href="san-pham.html?c=Piston">Piston</a></li><li><a href="san-pham.html?c=Séc măng">Séc măng</a></li><li><a href="san-pham.html?c=Bộ hơi">Bộ hơi SLK</a></li></ul></div>
        <div><h4>Hỗ trợ</h4><ul><li><a href="bao-hanh.html">Chính sách bảo hành</a></li><li><a href="hoi-dap.html">Câu hỏi thường gặp</a></li><li><a href="lien-he.html">Liên hệ</a></li><li><a href="gioi-thieu.html">Giới thiệu</a></li></ul></div>
        <div><h4>Liên hệ</h4><ul><li><a href="mailto:dailocphat1991@gmail.com">dailocphat1991@gmail.com</a></li><li><a href="tel:02837600348">028 3760 0348</a></li><li><a href="https://facebook.com/phutungdailocphat" target="_blank" rel="noopener">Facebook</a></li><li><a href="https://zalo.me/0903902070" target="_blank" rel="noopener">Zalo</a></li></ul></div>
      </div>
      <div class="wrap legal">© Đại Lộc Phát</div>
    </footer>
    <nav class="quickbar" aria-label="Liên hệ nhanh">
      <a class="btn btn-accent" href="tel:0903902070">Gọi ngay</a>
      <a class="btn btn-dark" href="https://zalo.me/0903902070" target="_blank" rel="noopener">Zalo</a>
      <a class="btn btn-outline" href="https://www.google.com/maps/search/?api=1&query=149+B%C3%B9i+Thanh+Khi%E1%BA%BFt+B%C3%ACnh+Ch%C3%A1nh" target="_blank" rel="noopener">Chỉ đường</a>
    </nav>`);

  const btn = document.querySelector('.menu-btn');
  const navEl = document.getElementById('nav');
  btn.addEventListener('click', () => {
    const open = navEl.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  });
}

// The 13 products currently in the database.
const PRODUCTS = [
  { name: 'Xi lanh kết hợp inox SUS304 – Dongfeng 375, NT855, KTA19', cat: 'Xi lanh', img: IMG.inox, desc: 'Đúc kết hợp inox SUS304 và gang xám hợp kim, chống thủng lưng. Bảo hành 2 năm.', featured: true },
  { name: 'Bộ hơi SLK', cat: 'Bộ hơi', img: IMG.photo('so-mi-slk-1'), desc: 'Không cần chạy rô-đa khi mới lắp. Bảo hành chính hãng 6 tháng qua QR.', featured: true },
  { name: 'Xi lanh (sơ mi) xe tải', cat: 'Xi lanh', img: IMG.photo('xi-lanh-7'), desc: 'Xi lanh kiếng hoặc gang, nhận làm theo kích thước hoặc mẫu của khách.' },
  { name: 'Piston xe tải', cat: 'Piston', img: IMG.piston, desc: 'Nhôm hoặc gang tùy dòng. Có sẵn để giao ngay.' },
  { name: 'Séc măng (bạc séc măng) xe tải', cat: 'Séc măng', img: IMG.photo('sec-mang-1'), desc: 'Hai loại thép và gang, cho xe tải nặng và nhẹ.' },
  { name: 'Miểng dên và ba lê', cat: 'Miểng', img: IMG.photo('mieng-1'), desc: 'Hai loại nhôm và đồng, gồm miểng dên và ba lê.' },
  { name: 'Trục cam và trục cơ', cat: 'Trục cam - Trục cơ', img: IMG.photo('truc-cam-truc-co-1'), desc: 'Thép đúc. Giá cạnh tranh, chất lượng tốt.' },
  { name: 'Ron bộ', cat: 'Ron bộ', img: IMG.photo('ron-bo-1'), desc: 'Hai loại ron giấy và ron thép.' },
  { name: 'Valve và git', cat: 'Valve - Git', img: IMG.photo('valve-git-1'), desc: 'Đa dạng các dòng xe, hàng chuẩn đẹp.' },
  { name: 'Nắp sinh hàn', cat: 'Sinh hàn', img: '', desc: 'Liên hệ để được tư vấn đúng dòng xe.' },
  { name: 'Ruột sinh hàn', cat: 'Sinh hàn', img: '', desc: 'Liên hệ để được tư vấn đúng dòng xe.' },
  { name: 'Bơm nhớt', cat: 'Bơm', img: '', desc: 'Liên hệ để được tư vấn đúng dòng xe.' },
  { name: 'Bơm nước', cat: 'Bơm', img: '', desc: 'Liên hệ để được tư vấn đúng dòng xe.' },
];
const CATEGORIES = ['Xi lanh', 'Bộ hơi', 'Piston', 'Séc măng', 'Miểng', 'Trục cam - Trục cơ', 'Ron bộ', 'Valve - Git', 'Sinh hàn', 'Bơm'];
const CAT_IMG = {
  'Xi lanh': IMG.photo('xi-lanh-7'), 'Bộ hơi': IMG.photo('so-mi-slk-1'), Piston: IMG.piston,
  'Séc măng': IMG.photo('sec-mang-1'), Miểng: IMG.photo('mieng-1'), 'Trục cam - Trục cơ': IMG.photo('truc-cam-truc-co-1'),
  'Ron bộ': IMG.photo('ron-bo-1'), 'Valve - Git': IMG.photo('valve-git-1'),
};
const NO_PHOTO = '<span class="no-photo"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#9C978E" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/></svg>Ảnh đang cập nhật</span>';
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const count = (cat) => PRODUCTS.filter((p) => p.cat === cat).length;

function renderCategoryGrid(el) {
  el.innerHTML = CATEGORIES.map((c) => `
    <a class="card cat-card" href="san-pham.html?c=${encodeURIComponent(c)}">
      <div class="thumb">${CAT_IMG[c] ? `<img src="${CAT_IMG[c]}" alt="" loading="lazy">` : NO_PHOTO}</div>
      <div class="meta"><b>${esc(c)}</b><span>${count(c)} sản phẩm</span></div>
    </a>`).join('');
}

function productCard(p) {
  return `
    <article class="card product">
      <a class="thumb" href="chi-tiet.html" aria-label="${esc(p.name)}">
        ${p.img ? `<img src="${p.img}" alt="${esc(p.name)}" loading="lazy">` : NO_PHOTO}
        ${p.featured ? '<span class="badge badge-solid">Độc quyền</span>' : ''}
      </a>
      <div class="body">
        <span class="cat">${esc(p.cat)}</span>
        <h3><a href="chi-tiet.html">${esc(p.name)}</a></h3>
        <p>${esc(p.desc)}</p>
        <div class="btns"><a class="btn btn-outline" href="chi-tiet.html">Chi tiết</a><a class="btn btn-dark" href="https://zalo.me/0903902070" target="_blank" rel="noopener">Hỏi giá</a></div>
      </div>
    </article>`;
}

function setupCatalog() {
  const list = document.getElementById('product-grid');
  const filters = document.getElementById('filters');
  const summary = document.getElementById('summary');
  const search = document.getElementById('catalog-search');
  const params = new URLSearchParams(location.search);
  let picked = CATEGORIES.includes(params.get('c')) ? params.get('c') : 'Tất cả';
  search.value = params.get('q') || '';

  const draw = () => {
    const q = search.value.trim().toLowerCase();
    const items = PRODUCTS.filter((p) => (picked === 'Tất cả' || p.cat === picked) && (!q || (p.name + ' ' + p.desc + ' ' + p.cat).toLowerCase().includes(q)));
    filters.innerHTML = ['Tất cả', ...CATEGORIES].map((c) => `
      <button type="button" class="filter-btn${c === picked ? ' active' : ''}" aria-pressed="${c === picked}" data-cat="${esc(c)}">
        ${esc(c)}<small>${c === 'Tất cả' ? PRODUCTS.length : count(c)}</small>
      </button>`).join('');
    summary.innerHTML = `<strong style="color:var(--ink)">${items.length}</strong> sản phẩm · ${esc(picked)}${q ? ` · “${esc(q)}”` : ''}`;
    list.innerHTML = items.length ? items.map(productCard).join('') : '<div class="card empty">Không tìm thấy. Nhắn Zalo 0903 902 070, chúng tôi tìm giúp.</div>';
  };
  filters.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    picked = b.dataset.cat;
    draw();
  });
  search.addEventListener('input', draw);
  draw();
}

function setupGallery() {
  const main = document.getElementById('gallery-main');
  document.querySelectorAll('.gallery-thumbs button').forEach((b, i, all) => {
    b.addEventListener('click', () => {
      main.src = b.querySelector('img').src;
      all.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
  });
}

function renderRelated(el) {
  el.innerHTML = PRODUCTS.slice(3, 7).map(productCard).join('');
}

renderChrome();
document.querySelectorAll('[data-cat-grid]').forEach(renderCategoryGrid);
document.querySelectorAll('[data-related]').forEach(renderRelated);
if (document.getElementById('product-grid')) setupCatalog();
if (document.getElementById('gallery-main')) setupGallery();
// Mockup only: the contact form does not send anything.
document.querySelectorAll('form[data-demo]').forEach((f) => f.addEventListener('submit', (e) => {
  e.preventDefault();
  f.querySelector('[role="status"]').textContent = 'Cảm ơn bạn! Chúng tôi sẽ liên hệ lại sớm. (Bản mẫu – chưa gửi đi)';
}));
