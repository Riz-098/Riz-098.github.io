const supabaseUrl = 'https://rtgaesheakdqjsmthmrt.supabase.co';
const supabaseKey = 'sb_publishable_bxwUCfDUgSYSOYebLyHg1Q_Sx4cywzA';
const db = window.supabase.createClient(supabaseUrl, supabaseKey);

async function registerUser() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  if (!username || !password) {
    alert('Заполни оба поля!');
    return;
  }

  const { error } = await db
    .from('users')
    .insert([{ username: username, password: password, role: 'user' }]);

  if (error) {
    alert('Ошибка: ' + error.message);
  } else {
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
  }
}

async function loadUsers() {
  const { data, error } = await db.from('users').select('*');
  const list = document.getElementById('users-list');
  list.innerHTML = '';

  if (error) {
    list.innerHTML = '<li>Ошибка: ' + error.message + '</li>';
    return;
  }

  data.forEach(function(user) {
    const li = document.createElement('li');
    li.textContent = 'Логин: ' + user.username + ' | Пароль: ' + user.password + ' | Роль: ' + (user.role || 'user');
    list.appendChild(li);
  });
}

db
  .channel('users-changes')
  .on(
    'postgres_changes',
    { event: '*', schema: 'public', table: 'users' },
    function() {
      loadUsers();
    }
  )
  .subscribe();

loadUsers();