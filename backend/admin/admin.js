// Admin dashboard. All data calls need a login session (HttpOnly cookie set by
// POST /api/auth/login); a 401 answer sends the user back to the login screen.
'use strict';

const MAX_NEW_PHOTOS = 10; // per save, same limit as the server
const MAX_PHOTOS = 30; // per product, same limit as the server
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const $ = (id) => document.getElementById(id);

// Build elements without innerHTML, so product and message text can never run as HTML.
function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
        if (value === undefined || value === false) continue;
        if (key === 'class') node.className = value;
        else if (key === 'dataset') Object.assign(node.dataset, value);
        else node.setAttribute(key, value);
    }
    node.append(...children.filter((child) => child !== null && child !== undefined && child !== false));
    return node;
}

// Search ignores Vietnamese accents: "xi lanh", "sec mang".
const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

let toastTimer;
function toast(text) {
    $('toast').textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').textContent = ''; }, 4500);
}

// fetch wrapper: JSON answer, and back to the login screen on 401.
async function api(url, options = {}) {
    let res;
    try {
        res = await fetch(url, { credentials: 'same-origin', ...options });
    } catch {
        throw new Error('Không kết nối được máy chủ.');
    }
    const body = await res.json().catch(() => ({}));
    if (res.status === 401) {
        showLogin('Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.');
        throw new Error('Vui lòng đăng nhập lại.');
    }
    if (!res.ok || body.result === 'error') throw new Error(body.errors?.[0]?.details || `Lỗi ${res.status}`);
    return body;
}

// A yes/no question in our own dialog. Resolves to true only for "yes".
function ask({ title, text, yes, no }) {
    const box = $('confirm');
    $('confirm-title').textContent = title;
    $('confirm-text').textContent = text;
    $('confirm-yes').textContent = yes;
    $('confirm-no').textContent = no;
    box.returnValue = '';
    box.showModal();
    $('confirm-no').focus();
    return new Promise((resolve) => {
        box.addEventListener('close', () => resolve(box.returnValue === 'yes'), { once: true });
    });
}
$('confirm-yes').addEventListener('click', () => $('confirm').close('yes'));
$('confirm-no').addEventListener('click', () => $('confirm').close());

// ---------------------------------------------------------------- login
let resumeEditor = false; // the session ran out while a product was being edited

function showLogin(message = '') {
    if ($('confirm').open) $('confirm').close();
    if ($('editor').open) {
        resumeEditor = true;
        $('editor').close();
    }
    $('app-view').hidden = true;
    $('login-view').hidden = false;
    $('login-error').textContent = message;
    $('login-password').value = '';
    ($('login-username').value ? $('login-password') : $('login-username')).focus();
}

function showApp(displayName) {
    $('who').textContent = displayName || 'Quản trị';
    $('login-view').hidden = true;
    $('app-view').hidden = false;
    showPage();
    loadCategories();
    loadProducts();
    loadMessages();
    if (resumeEditor) {
        resumeEditor = false;
        $('editor').showModal();
    }
}

$('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const button = e.submitter ?? $('login-form').querySelector('[type="submit"]');
    button.disabled = true;
    $('login-error').textContent = '';
    try {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: $('login-username').value, password: $('login-password').value }),
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.errors?.[0]?.details || 'Đăng nhập thất bại.');
        const who = await fetch('/api/auth/me').then((r) => r.json()).catch(() => ({}));
        $('login-password').value = '';
        showApp(who.displayName);
    } catch (err) {
        $('login-error').textContent = err instanceof TypeError ? 'Không kết nối được máy chủ.' : err.message;
        $('login-password').select();
    } finally {
        button.disabled = false;
    }
});

document.querySelectorAll('[data-logout]').forEach((button) => button.addEventListener('click', async () => {
    try {
        await api('/api/auth/logout', { method: 'POST' });
    } catch (err) {
        return toast('Chưa đăng xuất được: ' + err.message);
    }
    // Leave nothing behind for the next person at this computer.
    products = [];
    messages = [];
    currentMessage = null;
    drawProducts();
    drawMessages();
    showLogin();
    toast('Đã đăng xuất.');
}));

// ---------------------------------------------------------------- pages
function showPage() {
    const page = location.hash === '#tin-nhan' ? 'messages' : 'products';
    $('page-products').hidden = page !== 'products';
    $('page-messages').hidden = page !== 'messages';
    document.querySelectorAll('[data-page]').forEach((link) => {
        if (link.dataset.page === page) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    });
}
window.addEventListener('hashchange', () => {
    if ($('app-view').hidden) return;
    showPage();
    window.scrollTo(0, 0);
    if (location.hash === '#tin-nhan') loadMessages(); // new ones may have arrived
});

// ---------------------------------------------------------------- product list
let products = [];

function setOptions(select, names) {
    const value = select.value;
    select.length = 1; // keep the first, "all" / "choose" option
    names.forEach((name) => select.add(new Option(name, name)));
    select.value = value;
}

async function loadCategories() {
    try {
        const { data } = await api('/api/categories');
        setOptions($('cat'), data);
        setOptions($('e-cat'), data);
    } catch (err) {
        toast('Không tải được danh mục: ' + err.message);
    }
}

async function loadProducts() {
    try {
        products = (await api('/api/items/all')).data;
        drawProducts();
    } catch (err) {
        $('summary').textContent = 'Không tải được sản phẩm';
        $('table').hidden = true;
        $('empty').hidden = false;
        $('empty').textContent = err.message;
    }
}

function productRow(p) {
    const cover = p.photos[0];
    return el('tr', {},
        el('td', {}, el('div', { class: 'adm-prod' },
            el('span', { class: 'adm-pic' }, cover && el('img', { src: cover.url, alt: '', loading: 'lazy' })),
            el('span', {}, el('b', {}, p.name), p.featured && el('small', {}, 'Sản phẩm đặc biệt')))),
        el('td', {}, p.category || 'Chưa chọn'),
        el('td', {}, p.photos.length ? `${p.photos.length} ảnh` : el('span', { class: 'adm-warn' }, 'Chưa có ảnh')),
        el('td', {}, el('span', { class: p.published ? 'tag tag-on' : 'tag tag-off' }, p.published ? 'Đang hiện' : 'Đang ẩn')),
        el('td', {}, el('div', { class: 'adm-actions' },
            el('button', { class: 'btn btn-s btn-plain', type: 'button', dataset: { edit: p.id }, 'aria-label': `Sửa ${p.name}` }, 'Sửa'))));
}

function drawProducts() {
    const q = plain($('q').value.trim());
    const cat = $('cat').value;
    const state = $('state').value;
    const shown = products.filter((p) =>
        (!q || plain(p.name).includes(q))
        && (!cat || p.category === cat)
        && (!state || (state === 'on' && p.published) || (state === 'off' && !p.published) || (state === 'nophoto' && !p.photos.length)));
    $('summary').textContent = shown.length === products.length
        ? `${products.length} sản phẩm`
        : `${shown.length} trong ${products.length} sản phẩm`;
    $('rows').replaceChildren(...shown.map(productRow));
    $('table').hidden = !shown.length;
    $('empty').hidden = shown.length > 0;
    $('empty').textContent = products.length ? 'Không có sản phẩm nào khớp. Thử bỏ bớt bộ lọc.' : 'Chưa có sản phẩm.';
}

['q', 'cat', 'state'].forEach((id) => $(id).addEventListener('input', drawProducts));
$('add').addEventListener('click', () => openEditor(null));
$('rows').addEventListener('click', (e) => {
    const button = e.target.closest('[data-edit]');
    if (button) openEditor(products.find((p) => p.id === Number(button.dataset.edit)));
});

// ---------------------------------------------------------------- add / edit a product
let editing = null; // product being edited, null when adding
let photos = []; // in order, cover first: { path, url } when stored, { file, url } when new
let before = ''; // the form as it was opened, to notice unsaved changes
let busy = false;

const formState = () => JSON.stringify([
    $('e-name').value, $('e-cat').value, $('e-desc').value, $('e-on').checked, $('e-featured').checked, photos.map((p) => p.url),
]);

function openEditor(product) {
    editing = product;
    photos = product ? [...product.photos] : [];
    $('editor-title').textContent = product ? 'Sửa sản phẩm' : 'Thêm sản phẩm';
    $('e-save').textContent = product ? 'Lưu thay đổi' : 'Thêm sản phẩm';
    $('e-delete').hidden = !product;
    $('e-name').value = product?.name ?? '';
    // If the category list has not loaded, still offer the product's own one: saving must not clear it.
    if (product?.category && ![...$('e-cat').options].some((o) => o.value === product.category)) {
        $('e-cat').add(new Option(product.category, product.category));
    }
    $('e-cat').value = product?.category ?? '';
    $('e-desc').value = product?.description ?? '';
    $('e-on').checked = product?.published ?? true;
    $('e-featured').checked = product?.featured ?? false;
    $('editor-error').textContent = '';
    drawPhotos();
    before = formState();
    $('editor').showModal();
    $('editor').querySelector('.drawer-body').scrollTop = 0;
    $('e-name').focus();
}

function closeEditor() {
    $('editor').close();
    photos.forEach((p) => p.file && URL.revokeObjectURL(p.url));
    photos = [];
}

async function tryCloseEditor() {
    if (busy) return;
    if (formState() !== before) {
        const leave = await ask({
            title: 'Bỏ thay đổi?', text: 'Những thay đổi chưa lưu sẽ mất.', yes: 'Bỏ thay đổi', no: 'Tiếp tục sửa',
        });
        if (!leave || !$('editor').open) return;
    }
    closeEditor();
}
$('e-close').addEventListener('click', tryCloseEditor);
$('e-cancel').addEventListener('click', tryCloseEditor);
$('editor').addEventListener('cancel', (e) => { // Esc key
    if (e.target !== $('editor')) return;
    e.preventDefault();
    tryCloseEditor();
});

function drawPhotos() {
    const cards = photos.map((p, i) => el('div', { class: i ? 'photo' : 'photo cover' },
        el('img', { src: p.url, alt: `Ảnh ${i + 1}` }),
        el('div', {},
            i ? el('button', { type: 'button', dataset: { cover: i }, 'aria-label': `Đặt ảnh ${i + 1} làm bìa` }, 'Làm bìa') : 'Ảnh bìa',
            el('button', { type: 'button', dataset: { remove: i }, 'aria-label': `Bỏ ảnh ${i + 1}` }, 'Bỏ'))));
    $('photos').replaceChildren(...cards, $('photo-add'));
}

$('photos').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button || busy) return;
    if (button.dataset.cover) photos.unshift(...photos.splice(Number(button.dataset.cover), 1));
    if (button.dataset.remove) {
        const [removed] = photos.splice(Number(button.dataset.remove), 1);
        if (removed.file) URL.revokeObjectURL(removed.url);
    }
    drawPhotos();
    $('e-files').focus({ preventScroll: true });
});

$('e-files').addEventListener('change', () => {
    const files = [...$('e-files').files];
    $('e-files').value = ''; // so the same file can be chosen again
    const valid = files.filter((f) => /\.(jpe?g|png|gif|webp)$/i.test(f.name) && f.size <= MAX_PHOTO_BYTES);
    const room = Math.max(0, Math.min(MAX_NEW_PHOTOS - photos.filter((p) => p.file).length, MAX_PHOTOS - photos.length));
    photos.push(...valid.slice(0, room).map((file) => ({ file, url: URL.createObjectURL(file) })));
    drawPhotos();

    const problems = [];
    if (valid.length < files.length) problems.push(`Bỏ qua ${files.length - valid.length} file: sai định dạng hoặc quá 5MB.`);
    if (valid.length > room) problems.push(`Mỗi lần lưu thêm tối đa ${MAX_NEW_PHOTOS} ảnh, mỗi sản phẩm tối đa ${MAX_PHOTOS} ảnh.`);
    $('editor-error').textContent = problems.join(' ');
});

function setBusy(value, label) {
    busy = value;
    $('editor').querySelectorAll('button, input, select, textarea').forEach((node) => { node.disabled = value; });
    if (label) $('e-save').textContent = label;
}

$('editor-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    const name = $('e-name').value.trim();
    const description = $('e-desc').value.trim();
    if (!name || !description) {
        $('editor-error').textContent = 'Vui lòng nhập tên và mô tả.';
        return;
    }
    const data = new FormData();
    data.append('name', name);
    data.append('description', description);
    data.append('category', $('e-cat').value);
    data.append('published', $('e-on').checked);
    data.append('featured', $('e-featured').checked);
    // The order of all photos; "new:0" is the first file sent below.
    let n = 0;
    data.append('photos', JSON.stringify(photos.map((p) => (p.file ? `new:${n++}` : p.path))));
    photos.forEach((p) => p.file && data.append('files', p.file));

    const label = $('e-save').textContent;
    $('editor-error').textContent = '';
    setBusy(true, 'Đang lưu...');
    try {
        await api(editing ? `/api/items/${editing.id}` : '/api/items', { method: editing ? 'PUT' : 'POST', body: data });
        closeEditor();
        toast(editing ? 'Đã lưu thay đổi.' : 'Đã thêm sản phẩm.');
        await loadProducts();
    } catch (err) {
        $('editor-error').textContent = 'Chưa lưu được: ' + err.message;
    } finally {
        setBusy(false, label);
    }
});

$('e-delete').addEventListener('click', async () => {
    const yes = await ask({
        title: 'Xóa sản phẩm?',
        text: `“${editing.name}” sẽ bị xóa khỏi trang web. Không thể hoàn tác. Nếu chỉ muốn tạm ngưng, hãy bỏ chọn “Hiện trên trang web”.`,
        yes: 'Xóa sản phẩm',
        no: 'Giữ lại',
    });
    if (!yes || !$('editor').open) return;
    setBusy(true);
    try {
        await api(`/api/items/${editing.id}`, { method: 'DELETE' });
        closeEditor();
        toast('Đã xóa sản phẩm.');
        await loadProducts();
    } catch (err) {
        $('editor-error').textContent = 'Chưa xóa được: ' + err.message;
    } finally {
        setBusy(false);
    }
});

// ---------------------------------------------------------------- messages
let messages = [];
let currentMessage = null; // id of the open message

async function loadMessages() {
    try {
        messages = (await api('/api/contact')).data;
        drawMessages();
    } catch (err) {
        $('msg-summary').textContent = 'Không tải được tin nhắn: ' + err.message;
    }
}

const timeText = (iso) => new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

// Zalo wants the number in international form: 0903... -> 84903...
const zaloUrl = (phone) => `https://zalo.me/${phone.replace(/\D/g, '').replace(/^0/, '84')}`;

function messageView(m) {
    if (!m) return [el('p', { class: 'empty' }, messages.length ? 'Chọn một tin nhắn để đọc.' : 'Tin khách gửi từ trang Liên hệ sẽ hiện ở đây.')];
    const hasPhone = m.phone && /\d{6}/.test(m.phone.replace(/\D/g, ''));
    return [
        el('button', { class: 'btn btn-s btn-plain back', type: 'button', id: 'back' }, '← Tất cả tin nhắn'),
        el('h2', {}, m.name),
        el('dl', {},
            el('dt', {}, 'Thời gian'), el('dd', {}, timeText(m.createdAt)),
            ...(m.phone ? [el('dt', {}, 'Điện thoại'), el('dd', {}, m.phone)] : []),
            ...(m.email ? [el('dt', {}, 'Email'), el('dd', {}, m.email)] : [])),
        el('p', { class: 'text' }, m.message),
        el('div', { class: 'inbox-actions' },
            hasPhone && el('a', { class: 'btn btn-accent', href: `tel:${m.phone.replace(/[^\d+]/g, '')}` }, 'Gọi lại'),
            hasPhone && el('a', { class: 'btn btn-dark', href: zaloUrl(m.phone), target: '_blank', rel: 'noopener noreferrer' }, 'Nhắn Zalo'),
            m.email && el('a', { class: 'btn btn-plain', href: `mailto:${encodeURIComponent(m.email).replace('%40', '@')}` }, 'Trả lời email')),
    ];
}

function drawMessages() {
    const unread = messages.filter((m) => !m.readAt).length;
    $('unread').textContent = unread;
    $('unread').hidden = unread === 0;
    $('unread').setAttribute('aria-label', `${unread} chưa đọc`);
    $('msg-summary').textContent = !messages.length ? 'Chưa có tin nhắn' : unread ? `${unread} tin chưa đọc` : 'Đã đọc hết';

    $('msg-list').replaceChildren(...messages.map((m) =>
        el('button', { class: m.readAt ? 'msg' : 'msg unread', type: 'button', dataset: { id: m.id }, 'aria-current': m.id === currentMessage && 'true' },
            el('span', {}, el('span', { class: 'who' }, m.name), el('small', {}, timeText(m.createdAt))),
            el('p', {}, m.message))));
    const open = messages.find((m) => m.id === currentMessage);
    $('inbox').classList.toggle('reading', Boolean(open));
    $('inbox').classList.toggle('none', !messages.length);
    $('msg-view').replaceChildren(...messageView(open));
}

$('msg-list').addEventListener('click', async (e) => {
    const button = e.target.closest('[data-id]');
    if (!button) return;
    const message = messages.find((m) => m.id === Number(button.dataset.id));
    const wasUnread = !message.readAt;
    currentMessage = message.id;
    if (wasUnread) message.readAt = new Date().toISOString();
    drawMessages();
    $('msg-view').focus({ preventScroll: true });
    if (!wasUnread) return;
    try {
        await api(`/api/contact/${message.id}/read`, { method: 'POST' });
    } catch (err) {
        message.readAt = null;
        drawMessages();
        toast('Chưa đánh dấu đã đọc được: ' + err.message);
    }
});

$('msg-view').addEventListener('click', (e) => {
    if (!e.target.closest('#back')) return;
    const id = currentMessage;
    currentMessage = null;
    drawMessages();
    $('msg-list').querySelector(`[data-id="${id}"]`)?.focus();
});

// ---------------------------------------------------------------- start
fetch('/api/auth/me', { credentials: 'same-origin' })
    .then((res) => res.json())
    .then((body) => {
        if (body.siteUrl) {
            document.querySelectorAll('[data-site-link]').forEach((link) => {
                link.href = body.siteUrl;
                link.hidden = false;
            });
        }
        if (body.loggedIn) showApp(body.displayName);
        else showLogin();
    })
    .catch(() => showLogin('Không kết nối được máy chủ.'));
