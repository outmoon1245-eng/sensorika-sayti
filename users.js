document.addEventListener('DOMContentLoaded', function () {
  const userForm = document.getElementById('userForm');
  const usersTableBody = document.querySelector('#usersTable tbody');
  const result = document.getElementById('userResult');

  const currentRole = localStorage.getItem('signedInRole');
  if (!currentRole || (currentRole !== 'ustoz' && currentRole !== 'admin')) {
    if (result) result.innerHTML = '<div class="alert alert-danger">Sizda ruxsat yo\'q. Sahifaga kirish uchun admin yoki ustoz bo\'lish kerak.</div>';
    setTimeout(() => { window.location.href = 'signin.html?redirectTo=users.html'; }, 800);
    return;
  }

  function renderUsers() {
    usersTableBody.innerHTML = '';
    (window.DB_USERS || []).forEach(u => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${u.username}</td>
        <td>${u.role || ''}</td>
        <td>
          <button class="btn btn-sm btn-outline-secondary edit-user" data-username="${u.username}">Edit</button>
          <button class="btn btn-sm btn-outline-danger ms-2 delete-user" data-username="${u.username}">Delete</button>
        </td>
      `;
      usersTableBody.appendChild(tr);
    });

    Array.from(document.querySelectorAll('.delete-user')).forEach(btn => {
      btn.addEventListener('click', function () {
        const username = this.getAttribute('data-username');
        if (!username) return;
        if (!confirm('Foydalanuvchini o\'chirilsinmi: ' + username + '?')) return;
        const ok = window.deleteUser(username);
        if (ok) {
          renderUsers();
          if (result) result.innerHTML = '<div class="alert alert-success">Foydalanuvchi o\'chirildi.</div>';
        } else {
          if (result) result.innerHTML = '<div class="alert alert-danger">O\'chirishda xatolik yuz berdi.</div>';
        }
      });
    });

    Array.from(document.querySelectorAll('.edit-user')).forEach(btn => {
      btn.addEventListener('click', function () {
        const username = this.getAttribute('data-username');
        const u = (window.DB_USERS || []).find(x => x.username === username);
        if (!u) return;
        document.getElementById('username').value = u.username;
        document.getElementById('username').disabled = true; // don't allow renaming
        document.getElementById('password').value = u.password || '';
        document.getElementById('role').value = u.role || 'student';
      });
    });
  }

  if (userForm) {
    userForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value;
      const role = document.getElementById('role').value;
      if (!username || !password) {
        if (result) result.innerHTML = '<div class="alert alert-warning">Iltimos foydalanuvchi nomi va parol kiriting.</div>';
        return;
      }
      // if username exists, treat as update
      const existing = (window.DB_USERS || []).find(u => u.username === username);
      if (existing) {
        const updated = window.updateUser(username, { password, role });
        if (updated) {
          if (result) result.innerHTML = '<div class="alert alert-success">Foydalanuvchi yangilandi.</div>';
        } else {
          if (result) result.innerHTML = '<div class="alert alert-danger">Yangilashda xatolik.</div>';
        }
      } else {
        const added = window.addUser({ username, password, role });
        if (added) {
          if (result) result.innerHTML = '<div class="alert alert-success">Yangi foydalanuvchi qo\'shildi.</div>';
        } else {
          if (result) result.innerHTML = '<div class="alert alert-danger">Foydalanuvchi mavjud yoki xato.</div>';
        }
      }
      // reset
      document.getElementById('username').disabled = false;
      userForm.reset();
      renderUsers();
    });
  }

  renderUsers();
});
