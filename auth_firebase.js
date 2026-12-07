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
const auth = firebase.auth();
const db = firebase.database();

let currentRole = 'user';
let usersData = [];
let sortAsc = true;

function signUpEmail() {
  const email = document.getElementById('auth-email').value;
  const password = document.getElementById('auth-password').value;
  const role = document.getElementById('auth-role').value;

  auth.createUserWithEmailAndPassword(email, password)
    .then(function(cred) {
      return db.ref('roles/' + cred.user.uid).set(role);
    })
    .catch(function(err) {
      alert('Ошибка регистрации: ' + err.message);
    });
}

function signInEmail() {
  const email = document.getElementById('auth-email').value;
  const password = document.getElementById('auth-password').value;

  auth.signInWithEmailAndPassword(email, password)
    .catch(function(err) {
      alert('Ошибка входа: ' + err.message);
    });
}

function signInGoogle() {
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider)
    .catch(function(err) {
      alert('Ошибка Google: ' + err.message);
    });
}

function signOut() {
  auth.signOut();
}

auth.onAuthStateChanged(function(user) {
  if (user) {
    db.ref('roles/' + user.uid).once('value').then(function(snap) {
      // Для Google-входа по умолчанию даём роль admin
      currentRole = snap.val() || 'admin';
      document.getElementById('current-user').textContent = user.displayName || user.email;
      document.getElementById('current-role').textContent = currentRole;
      document.getElementById('auth-box').classList.add('hidden');
      document.getElementById('user-box').classList.remove('hidden');
      document.getElementById('app-box').classList.remove('hidden');
      loadTable();
    });
  } else {
    document.getElementById('auth-box').classList.remove('hidden');
    document.getElementById('user-box').classList.add('hidden');
    document.getElementById('app-box').classList.add('hidden');
  }
});

function loadTable() {
  db.ref('users').on('value', function(snapshot) {
    const raw = snapshot.val() || {};
    usersData = Object.keys(raw).map(function(key) {
      return Object.assign({ id: key }, raw[key]);
    });
    renderTable();
  });
}

function renderTable() {
  const tbody = document.getElementById('table-body');
  tbody.innerHTML = '';

  usersData.forEach(function(row) {
    const tr = document.createElement('tr');
    const deleteBtn = currentRole === 'admin'
      ? '<button onclick="deleteRecord(\'' + row.id + '\')">Удалить</button>'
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

function addRecord() {
  const username = document.getElementById('new-username').value;
  const password = document.getElementById('new-password').value;
  const role = document.getElementById('new-role').value;
  if (!username || !password) return alert('Заполни поля!');

  db.ref('users').push({ username: username, password: password, role: role })
    .then(function() {
      document.getElementById('new-username').value = '';
      document.getElementById('new-password').value = '';
    })
    .catch(function(err) {
      alert('Ошибка: ' + err.message);
    });
}

function deleteRecord(id) {
  if (currentRole !== 'admin') return alert('Удалять может только администратор!');
  db.ref('users/' + id).remove()
    .catch(function(err) {
      alert('Ошибка удаления: ' + err.message);
    });
}