// Admin dashboard. All data calls need a login session (HttpOnly cookie set by
// POST /api/auth/login); a 401 answer sends the user back to the login screen.
'use strict';

const API_URL = '/api/items';
let CATEGORIES = [];
let itemsById = {};

const $ = (id) => document.getElementById(id);

// Small helper to build elements without innerHTML (no HTML injection).
function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
        if (key === 'class') node.className = value;
        else if (key === 'dataset') Object.assign(node.dataset, value);
        else node.setAttribute(key, value);
    }
    for (const child of children) node.append(child ?? '');
    return node;
}

function showError(message) {
    const box = $('error');
    box.textContent = message;
    box.classList.add('show');
    setTimeout(() => box.classList.remove('show'), 5000);
}

// fetch wrapper: JSON answer, and back to the login screen on 401.
async function api(url, options = {}) {
    const res = await fetch(url, { credentials: 'same-origin', ...options });
    let body = {};
    try { body = await res.json(); } catch { /* empty body */ }
    if (res.status === 401) {
        showLogin();
        throw new Error(body.errors?.[0]?.details || 'Vui lòng đăng nhập.');
    }
    if (!res.ok || body.result === 'error') {
        throw new Error(body.errors?.[0]?.details || `Lỗi ${res.status}`);
    }
    return body;
}

// ---------------------------------------------------------------- login
function showLogin(message = '') {
    $('app-view').classList.add('hidden');
    $('login-view').classList.remove('hidden');
    $('login-error').textContent = message;
    $('login-password').value = '';
    ($('login-username').value ? $('login-password') : $('login-username')).focus();
}

function showApp(displayName) {
    $('who').textContent = displayName ? `Xin chào, ${displayName}` : '';
    $('login-view').classList.add('hidden');
    $('app-view').classList.remove('hidden');
    loadCategories();
    fetchItems();
    fetchMessages();
}

$('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const button = e.submitter;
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
        showApp(who.displayName);
    } catch (err) {
        $('login-error').textContent = err.message;
        $('login-password').select();
    } finally {
        button.disabled = false;
    }
});

$('logout').addEventListener('click', async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    showLogin('Đã đăng xuất.');
});

// ---------------------------------------------------------------- data
async function loadCategories() {
    try {
        const body = await api('/api/categories');
        CATEGORIES = body.data || [];
        const select = $('add-category');
        select.length = 1;
        CATEGORIES.forEach((c) => select.add(new Option(c, c)));
    } catch (err) {
        showError('Không tải được danh mục: ' + err.message);
    }
}

async function fetchMessages() {
    try {
        const body = await api('/api/contact');
        const messages = body.data || [];
        $('messages-body').replaceChildren(
            ...messages.map((m) =>
                el('tr', {},
                    el('td', {}, new Date(m.createdAt).toLocaleString('vi-VN')),
                    el('td', {}, m.name),
                    el('td', {}, m.email),
                    el('td', {}, m.phone),
                    el('td', { class: 'desc' }, m.message),
                ),
            ),
        );
        $('no-messages').classList.toggle('hidden', messages.length > 0);
    } catch (err) {
        showError('Không tải được tin nhắn: ' + err.message);
    }
}

function itemRow(item) {
    return el('tr', { dataset: { id: item.id } },
        el('td', {}, String(item.id)),
        el('td', { class: 'name' }, item.name),
        el('td', { class: 'desc' }, item.description),
        el('td', { class: 'cat' }, item.category || '—'),
        el('td', {}, el('img', { src: item.image, alt: item.name, loading: 'lazy' })),
        el('td', { class: 'actions' },
            el('button', { type: 'button', class: 'btn btn-sm btn-yellow', dataset: { action: 'edit' } }, 'Sửa'),
            el('button', { type: 'button', class: 'btn btn-sm btn-red', dataset: { action: 'delete' } }, 'Xóa'),
        ),
    );
}

async function fetchItems() {
    $('loading').classList.remove('hidden');
    $('items-table').classList.add('hidden');
    $('no-items').classList.add('hidden');
    try {
        const body = await api(`${API_URL}?limit=100`);
        const items = body.data || [];
        itemsById = Object.fromEntries(items.map((i) => [i.id, i]));
        $('items-body').replaceChildren(...items.map(itemRow));
        $('items-table').classList.toggle('hidden', items.length === 0);
        $('no-items').classList.toggle('hidden', items.length > 0);
    } catch (err) {
        showError('Không tải được sản phẩm: ' + err.message);
    } finally {
        $('loading').classList.add('hidden');
    }
}

// Name, description, category and (optionally) the file chosen in the add form.
function buildForm(name, description, category) {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    if (category) formData.append('category', category);
    const imageFile = $('add-imageFile').files[0];
    if (imageFile) {
        const imageName = $('add-imageName').value.trim();
        const extension = imageFile.name.split('.').pop();
        formData.append('image', imageName ? `${imageName}.${extension}` : imageFile.name);
        formData.append('imageFile', imageFile);
    }
    return formData;
}

$('add-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        await api(API_URL, {
            method: 'POST',
            body: buildForm($('add-name').value, $('add-description').value, $('add-category').value),
        });
        $('add-form').reset();
        fetchItems();
    } catch (err) {
        showError('Không thêm được sản phẩm: ' + err.message);
    }
});

function startEditing(row) {
    const item = itemsById[row.dataset.id];
    const select = el('select', { class: 'edit-category' }, new Option('Chọn danh mục', ''));
    CATEGORIES.forEach((c) => select.add(new Option(c, c, false, item.category === c)));

    row.querySelector('.name').replaceChildren(el('input', { type: 'text', class: 'edit-name', value: item.name }));
    const textarea = el('textarea', { class: 'edit-desc', rows: '6' });
    textarea.value = item.description;
    row.querySelector('.desc').replaceChildren(textarea);
    row.querySelector('.cat').replaceChildren(select, el('p', { class: 'hint' }, 'Đổi hình: chọn file ở form "Thêm sản phẩm" trước khi bấm Lưu'));
    row.querySelector('.actions').replaceChildren(
        el('button', { type: 'button', class: 'btn btn-sm btn-green', dataset: { action: 'save' } }, 'Lưu'),
        el('button', { type: 'button', class: 'btn btn-sm btn-gray', dataset: { action: 'cancel' } }, 'Hủy'),
    );
}

async function saveEdit(row) {
    const id = row.dataset.id;
    try {
        await api(`${API_URL}/${id}`, {
            method: 'PUT',
            body: buildForm(row.querySelector('.edit-name').value, row.querySelector('.edit-desc').value, row.querySelector('.edit-category').value),
        });
        $('add-form').reset();
        fetchItems();
    } catch (err) {
        showError('Không lưu được: ' + err.message);
    }
}

async function deleteItem(row) {
    const item = itemsById[row.dataset.id];
    if (!confirm(`Xóa sản phẩm "${item.name}"?`)) return;
    try {
        await api(`${API_URL}/${item.id}`, { method: 'DELETE' });
        fetchItems();
    } catch (err) {
        showError('Không xóa được: ' + err.message);
    }
}

// One click handler for all row buttons.
$('items-body').addEventListener('click', (e) => {
    const button = e.target.closest('button[data-action]');
    if (!button) return;
    const row = button.closest('tr');
    const action = button.dataset.action;
    if (action === 'edit') startEditing(row);
    else if (action === 'save') saveEdit(row);
    else if (action === 'cancel') fetchItems();
    else if (action === 'delete') deleteItem(row);
});

// ---------------------------------------------------------------- start
fetch('/api/auth/me', { credentials: 'same-origin' })
    .then((res) => res.json())
    .then((body) => {
        if (body.loggedIn) showApp(body.displayName);
        else showLogin();
    })
    .catch(() => showLogin('Không kết nối được máy chủ.'));
