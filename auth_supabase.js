const supabaseUrl = 'https://rtgaesheakdqjsmthmrt.supabase.co';
const supabaseKey = 'sb_publishable_bxwUCfDUgSYSOYebLyHg1Q_Sx4cywzA';
const db = window.supabase.createClient(supabaseUrl, supabaseKey);

let currentRole = 'user';
let usersData = [];
let sortAsc = true;

async function signUpEmail() {
  const email = document.getElementById('auth-email').value;
  const password = document.getElementById('auth-password').value;
  const role = document.getElementById('auth-role').value;

  const { error } = await db.auth.signUp({
    email: email,
    password: password,
    options: { data: { role: role } }
  });

  if (error) alert('Ошибка регистрации: ' + error.message);
  else alert('Регистрация успешна!');
}

async function signInEmail() {
  const email = document.getElementById('auth-email').value;
  const password = document.getElementById('auth-password').value;

  const { error } = await db.auth.signInWithPassword({ email: email, password: password });
  if (error) alert('Ошибка входа: ' + error.message);
}

async function signInGitHub() {
  const { error } = await db.auth.signInWithOAuth({
    provider: 'github',
    options: { redirectTo: window.location.href }
  });
  if (error) alert('Ошибка GitHub: ' + error.message);
}

async function signOut() {
  await db.auth.signOut();
}

db.auth.onAuthStateChange(function(event, session) {
  if (session && session.user) {
    const user = session.user;
    const name = user.user_metadata.user_name || user.email;
    // Для входа через GitHub даём роль admin, для Email берём выбранную при регистрации
    currentRole = user.user_metadata.role || 'admin';

    document.getElementById('current-user').textContent = name;
    document.getElementById('current-role').textContent = currentRole;
    document.getElementById('auth-box').classList.add('hidden');
    document.getElementById('user-box').classList.remove('hidden');
    document.getElementById('app-box').classList.remove('hidden');
    loadTable();
  } else {
    document.getElementById('auth-box').classList.remove('hidden');
    document.getElementById('user-box').classList.add('hidden');
    document.getElementById('app-box').classList.add('hidden');
  }
});

async function loadTable() {
  const { data, error } = await db.from('users').select('*');
  if (error) {
    alert('Ошибка загрузки: ' + error.message);
    return;
  }
  usersData = data || [];
  renderTable();
}

function renderTable() {
  const tbody = document.getElementById('table-body');
  tbody.innerHTML = '';

  usersData.forEach(function(row) {
    const tr = document.createElement('tr');
    const deleteBtn = currentRole === 'admin'
      ? '<button onclick="deleteRecord(' + row.id + ')">Удалить</button>'
      : 'Нет прав';

    tr.innerHTML =
      '<td>' + (row.username || '') + '</td>' +
      '<td>' + (row.password || '') + '</td>' +
      '<td>' + (row.role || 'user') + '</td>' +
      '<td>' + deleteBtn + '</td>';
    tbody.appendChild(tr);
  });
}

function sortData(field) {
  sortAsc = !sortAsc;
  usersData.sort(function(a, b) {
    const valA = (a[field] || '').toString().toLowerCase();
    const valB = (b[field] || '').toString().toLowerCase();
    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });
  renderTable();
}

async function addRecord() {
  const username = document.getElementById('new-username').value;
  const password = document.getElementById('new-password').value;
  const role = document.getElementById('new-role').value;
  if (!username || !password) return alert('Заполни поля!');

  const { error } = await db.from('users').insert([{ username: username, password: password, role: role }]);
  if (error) alert('Ошибка: ' + error.message);
  else {
    document.getElementById('new-username').value = '';
    document.getElementById('new-password').value = '';
    loadTable();
  }
}

async function deleteRecord(id) {
  if (currentRole !== 'admin') return alert('Удалять может только администратор!');
  const { error } = await db.from('users').delete().eq('id', id);
  if (error) alert('Ошибка удаления: ' + error.message);
  else loadTable();
}