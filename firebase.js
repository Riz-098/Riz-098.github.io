const firebaseConfig = {
  apiKey: "AIzaSyAhjKW6D6K1cQx4nKBZGkLWEa8IQKxS830",
  authDomain: "mobile-lab-aa150.firebaseapp.com",
  databaseURL: "https://mobile-lab-aa150-default-rtdb.firebaseio.com",
  projectId: "mobile-lab-aa150",
  storageBucket: "mobile-lab-aa150.firebasestorage.app",
  messagingSenderId: "799013616790",
  appId: "1:799013616790:web:081ab2d55370513e7b96b7",
  measurementId: "G-GBVF2YSD6E"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

function registerUser() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  if (!username || !password) {
    alert('Заполни оба поля!');
    return;
  }

  db.ref('users').push({
    username: username,
    password: password,
    role: 'user'
  }).then(function() {
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    loadUsers();
  }).catch(function(error) {
    alert('Ошибка: ' + error.message);
  });
}

function loadUsers() {
  db.ref('users').once('value').then(function(snapshot) {
    const list = document.getElementById('users-list');
    list.innerHTML = '';
    const data = snapshot.val();

    if (!data) {
      list.innerHTML = '<li>Пользователей пока нет</li>';
      return;
    }

    Object.values(data).forEach(function(user) {
      const li = document.createElement('li');
      li.textContent = 'Логин: ' + user.username + ' | Пароль: ' + user.password + ' | Роль: ' + (user.role || 'user');
      list.appendChild(li);
    });
  }).catch(function(error) {
    document.getElementById('users-list').innerHTML = '<li>Ошибка: ' + error.message + '</li>';
  });
}

loadUsers();