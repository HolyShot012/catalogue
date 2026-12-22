// Admin mockup: everything lives in memory, a reload brings the sample data back.
'use strict';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Search ignores Vietnamese accents: "xi lanh", "sec mang".
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const seed = (prefix, from, to) => Array.from({ length: to - from + 1 }, (_, i) => `../backend/seed/photos/${prefix}-${from + i}.webp`);

const CATEGORIES = ['Xi lanh', 'Bộ hơi', 'Piston', 'Séc măng', 'Miểng', 'Trục cam - Trục cơ', 'Ron bộ', 'Valve - Git', 'Sinh hàn', 'Bơm'];
let products = [
  ['Xi lanh kết hợp inox SUS304 – Dongfeng 375, NT855, KTA19', 'Xi lanh', seed('xi-lanh', 11, 14), 'Chất liệu: đúc kết hợp inox SUS304 và gang xám hợp kim.\nƯu điểm:\n- Chống thủng lưng\n- Bảo hành chống thủng lưng 2 năm, theo dõi bằng mã QR', true],
  ['Bộ hơi SLK', 'Bộ hơi', seed('so-mi-slk', 1, 3), 'Không cần chạy rô-đa khi mới lắp vào động cơ.\nBảo hành chính hãng 6 tháng bằng mã QR.', true],
  ['Xi lanh (sơ mi) xe tải', 'Xi lanh', seed('xi-lanh', 7, 10), 'Xi lanh kiếng hoặc xi lanh gang, nhận làm theo kích thước yêu cầu.'],
  ['Piston xe tải', 'Piston', seed('piston', 1, 11), 'Chất liệu: nhôm hoặc gang tùy từng dòng.'],
  ['Séc măng (bạc séc măng) xe tải', 'Séc măng', seed('sec-mang', 1, 15), 'Chất liệu: có hai loại thép và gang.'],
  ['Miểng dên và ba lê', 'Miểng', seed('mieng', 1, 14), 'Chất liệu: có hai loại nhôm và đồng.'],
  ['Trục cam và trục cơ', 'Trục cam - Trục cơ', seed('truc-cam-truc-co', 1, 2), 'Chất liệu: thép đúc.'],
  ['Ron bộ', 'Ron bộ', seed('ron-bo', 1, 3), 'Chất liệu: có hai loại ron giấy và ron thép.'],
  ['Valve và git', 'Valve - Git', seed('valve-git', 1, 1), 'Đa dạng các dòng xe.'],
  ['Nắp sinh hàn', 'Sinh hàn', [], 'Liên hệ để được tư vấn đúng dòng xe.'],
  ['Ruột sinh hàn', 'Sinh hàn', [], 'Liên hệ để được tư vấn đúng dòng xe.'],
  ['Bơm nhớt', 'Bơm', [], 'Liên hệ để được tư vấn đúng dòng xe.'],
  ['Bơm nước', 'Bơm', [], 'Liên hệ để được tư vấn đúng dòng xe.'],
].map(([name, cat, photos, desc, featured = false], i) => ({ id: i + 1, name, cat, photos, desc, featured, on: true }));

// Invented samples, not real customers.
const messages = [
  { name: 'Khách mẫu 1', phone: '0900 000 001', email: '', time: '09:12 hôm nay', text: 'Cho hỏi giá bộ hơi SLK, lấy 10 bộ cho garage.', unread: true },
  { name: 'Khách mẫu 2', phone: '0900 000 002', email: 'khach2@example.com', time: '08:40 hôm nay', text: 'Bên mình có làm xi lanh theo số đo không?\nTôi có mẫu cũ, có thể gửi ảnh qua Zalo.', unread: true },
  { name: 'Khách mẫu 3', phone: '', email: 'khach3@example.com', time: 'Hôm qua', text: 'Xin báo giá piston và séc măng, giao ra tỉnh.', unread: false },
];

function renderSide() {
  const page = document.body.dataset.page;
  // Remember which sample messages were read when moving between the two pages.
  let read = [];
  try { read = JSON.parse(sessionStorage.getItem('adm-read')) || []; } catch { /* storage off */ }
  read.forEach((i) => { if (messages[i]) messages[i].unread = false; });
  const link = (id, href, label, path, extra = '') => `<a href="${href}"${id === page ? ' aria-current="page"' : ''}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${path}</svg>${label}${extra}</a>`;
  document.querySelector('.adm-shell').insertAdjacentHTML('afterbegin', `
    <aside class="adm-side">
      <a class="adm-brand" href="admin.html"><img src="../frontend/public/logo.png" alt=""><span><b>Đại Lộc Phát</b><small>Quản trị</small></span></a>
      <nav class="adm-nav" aria-label="Quản trị">
        ${link('products', 'admin.html', 'Sản phẩm', '<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>')}
        ${link('messages', 'admin-tin-nhan.html', 'Tin nhắn', '<path d="M4 5h16v12H9l-5 4z"/>', '<span class="adm-count" id="unread"></span>')}
        <a class="only-small" href="admin-dang-nhap.html">Đăng xuất</a>
      </nav>
      <div class="adm-side-foot adm-nav"><a href="index.html">Xem trang web</a><a href="admin-dang-nhap.html">Đăng xuất</a></div>
    </aside>`);
  updateUnread();
}
function updateUnread() {
  const n = messages.filter((m) => m.unread).length;
  $('unread').textContent = n;
  $('unread').hidden = n === 0;
  $('unread').setAttribute('aria-label', `${n} chưa đọc`);
  return n;
}

function setupProducts() {
  const editor = $('editor');
  const confirmBox = $('confirm');
  let editing = null; // product being edited, null when adding
  let photos = [];
  let toastTimer;
  const toast = (text) => {
    $('toast').textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').textContent = ''; }, 3500);
  };

  CATEGORIES.forEach((c) => { $('cat').add(new Option(c, c)); $('e-cat').add(new Option(c, c)); });

  const draw = () => {
    const q = plain($('q').value.trim());
    const cat = $('cat').value;
    const state = $('state').value;
    const list = products.filter((p) => (!q || plain(p.name).includes(q)) && (!cat || p.cat === cat)
      && (!state || (state === 'on' && p.on) || (state === 'off' && !p.on) || (state === 'nophoto' && !p.photos.length)));
    $('summary').textContent = list.length === products.length ? `${products.length} sản phẩm` : `${list.length} trong ${products.length} sản phẩm`;
    $('rows').innerHTML = list.map((p) => `
      <tr>
        <td><div class="adm-prod"><span class="adm-pic">${p.photos[0] ? `<img src="${esc(p.photos[0])}" alt="" loading="lazy">` : ''}</span><span><b>${esc(p.name)}</b>${p.featured ? '<small>Sản phẩm đặc biệt</small>' : ''}</span></div></td>
        <td>${esc(p.cat || 'Chưa chọn')}</td>
        <td>${p.photos.length ? `${p.photos.length} ảnh` : '<span class="adm-warn">Chưa có ảnh</span>'}</td>
        <td><span class="tag ${p.on ? 'tag-on">Đang hiện' : 'tag-off">Đang ẩn'}</span></td>
        <td><div class="adm-actions"><button class="btn btn-s btn-plain" type="button" data-edit="${p.id}" aria-label="Sửa ${esc(p.name)}">Sửa</button></div></td>
      </tr>`).join('');
    $('table').hidden = !list.length;
    $('empty').hidden = !!list.length;
  };

  const drawPhotos = () => {
    $('photos').innerHTML = photos.map((src, i) => `
      <div class="photo${i ? '' : ' cover'}"><img src="${esc(src)}" alt="Ảnh ${i + 1}">
        <div>${i ? `<button type="button" data-cover="${i}" aria-label="Đặt ảnh ${i + 1} làm bìa">Làm bìa</button>` : 'Ảnh bìa'}<button type="button" data-remove="${i}" aria-label="Bỏ ảnh ${i + 1}">Bỏ</button></div>
      </div>`).join('') + '<label class="photo-add">Thêm ảnh<input id="e-files" type="file" multiple accept="image/jpeg,image/png,image/gif,image/webp"></label>';
  };

  const open = (product) => {
    editing = product;
    photos = product ? [...product.photos] : [];
    $('editor-title').textContent = product ? 'Sửa sản phẩm' : 'Thêm sản phẩm';
    $('e-save').textContent = product ? 'Lưu thay đổi' : 'Thêm sản phẩm';
    $('e-delete').hidden = !product;
    $('e-name').value = product?.name ?? '';
    $('e-cat').value = product?.cat ?? '';
    $('e-desc').value = product?.desc ?? '';
    $('e-on').checked = product?.on ?? true;
    $('e-featured').checked = product?.featured ?? false;
    drawPhotos();
    editor.showModal();
    editor.querySelector('.drawer-body').scrollTop = 0;
    $('e-name').focus();
  };

  $('add').addEventListener('click', () => open(null));
  $('rows').addEventListener('click', (e) => {
    const b = e.target.closest('[data-edit]');
    if (b) open(products.find((p) => p.id === Number(b.dataset.edit)));
  });
  ['q', 'cat', 'state'].forEach((id) => $(id).addEventListener('input', draw));
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));

  $('photos').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.cover) photos.unshift(...photos.splice(Number(b.dataset.cover), 1));
    if (b.dataset.remove) photos.splice(Number(b.dataset.remove), 1);
    drawPhotos();
    $('e-files').focus();
  });
  $('photos').addEventListener('change', (e) => {
    const files = [...e.target.files];
    const ok = files.filter((f) => /^image\/(jpeg|png|gif|webp)$/.test(f.type) && f.size <= 5 * 1024 * 1024);
    photos.push(...ok.map((f) => URL.createObjectURL(f)));
    drawPhotos();
    if (ok.length < files.length) toast(`Bỏ qua ${files.length - ok.length} file: sai định dạng hoặc quá 5MB.`);
    $('e-files').focus();
  });

  $('editor-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = { name: $('e-name').value.trim(), cat: $('e-cat').value, desc: $('e-desc').value.trim(), photos, on: $('e-on').checked, featured: $('e-featured').checked };
    if (!data.name || !data.desc) return toast('Vui lòng nhập tên và mô tả.');
    if (editing) Object.assign(editing, data);
    else products.unshift({ id: Math.max(0, ...products.map((p) => p.id)) + 1, ...data });
    editor.close();
    draw();
    toast(editing ? 'Đã lưu thay đổi.' : 'Đã thêm sản phẩm.');
  });
  $('e-delete').addEventListener('click', () => {
    $('confirm-text').textContent = `“${editing.name}” sẽ bị xóa khỏi trang web. Không thể hoàn tác. Nếu chỉ muốn tạm ngưng, hãy bỏ chọn “Hiện trên trang web”.`;
    confirmBox.showModal();
  });
  $('confirm-yes').addEventListener('click', () => {
    products = products.filter((p) => p !== editing);
    confirmBox.close();
    editor.close();
    draw();
    toast('Đã xóa sản phẩm.');
  });
  draw();
}

function setupMessages() {
  const inbox = $('inbox');
  let current = -1;
  const draw = () => {
    const n = updateUnread();
    $('msg-summary').textContent = n ? `${n} tin chưa đọc` : 'Đã đọc hết';
    $('msg-list').innerHTML = messages.map((m, i) => `
      <button class="msg${m.unread ? ' unread' : ''}" type="button" data-i="${i}"${i === current ? ' aria-current="true"' : ''}>
        <span><span class="who">${esc(m.name)}</span><small>${esc(m.time)}</small></span><p>${esc(m.text)}</p>
      </button>`).join('');
    const m = messages[current];
    $('msg-view').innerHTML = !m ? '<p class="empty">Chọn một tin nhắn để đọc.</p>' : `
      <button class="btn btn-s btn-plain back" type="button" id="back">← Tất cả tin nhắn</button>
      <h2>${esc(m.name)}</h2>
      <dl><dt>Thời gian</dt><dd>${esc(m.time)}</dd>${m.phone ? `<dt>Điện thoại</dt><dd>${esc(m.phone)}</dd>` : ''}${m.email ? `<dt>Email</dt><dd>${esc(m.email)}</dd>` : ''}</dl>
      <p class="text">${esc(m.text)}</p>
      <div class="inbox-actions">
        ${m.phone ? '<a class="btn btn-accent" href="#" data-demo>Gọi lại</a><a class="btn btn-dark" href="#" data-demo>Nhắn Zalo</a>' : ''}
        ${m.email ? '<a class="btn btn-plain" href="#" data-demo>Trả lời email</a>' : ''}
      </div>`;
  };
  $('msg-list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (!b) return;
    current = Number(b.dataset.i);
    messages[current].unread = false;
    try { sessionStorage.setItem('adm-read', JSON.stringify(messages.flatMap((m, i) => (m.unread ? [] : [i])))); } catch { /* storage off */ }
    inbox.classList.add('reading');
    draw();
    $('msg-view').focus({ preventScroll: true });
  });
  $('msg-view').addEventListener('click', (e) => {
    if (e.target.closest('#back')) {
      inbox.classList.remove('reading');
      $('msg-list').querySelector(`[data-i="${current}"]`).focus();
    }
    // The sample customers do not exist, so these links go nowhere.
    if (e.target.closest('[data-demo]')) e.preventDefault();
  });
  draw();
}

renderSide();
if (document.body.dataset.page === 'products') setupProducts();
else setupMessages();
