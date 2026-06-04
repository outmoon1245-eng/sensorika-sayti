// legacy handler removed; modern signin form handled below

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('signinForm');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const alertBox = document.getElementById('signinAlert');
  const authArea = document.getElementById('authArea');

  const FALLBACK_USERS = [{ username: 'admin', password: 'admin123' }];
  const USERS = Array.isArray(window.DB_USERS) ? window.DB_USERS : FALLBACK_USERS;

  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  }

  function showAlert(message, type = 'danger') {
    if (!alertBox) return;
    alertBox.innerHTML = `<div class="alert alert-${type}" role="alert">${escapeHTML(message)}</div>`;
  }

  function renderAuthArea() {
    if (!authArea) return;
    const signed = localStorage.getItem('signedInUser');
    // ensure icons stay present
    const iconsHTML = `
      <a href="#" class="text-success fs-5"><i class="bi bi-android2"></i></a>
      <a href="#" class="text-white fs-5"><i class="bi bi-moon"></i></a>
      <a href="#" class="text-white fs-5"><i class="bi bi-search"></i></a>
      <a href="#" class="text-white fs-5" title="Qidiruv"><i class="fa-solid fa-magnifying-glass"></i></a>
    `;

    if (signed) {
      authArea.innerHTML = iconsHTML + `
        <button id="logoutBtn" class="btn btn-danger me-2">Profildan chiqish</button>
        <span id="navUsername" class="text-white fw-semibold align-self-center">${escapeHTML(signed)}</span>
      `;
      const logoutBtn = document.getElementById('logoutBtn');
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('signedInUser');
        localStorage.removeItem('signedInRole');
        // notify other scripts/pages about auth change
        window.dispatchEvent(new Event('authChanged'));
        renderAuthArea();
      });
    } else {
      authArea.innerHTML = iconsHTML + `
        <div id="authDefault">
          <button id="loginBtn" class="btn btn-primary px-4 fw-semibold">
            <a href="signin.html" style="text-decoration: none; color: white;">Kirish</a>
          </button>
        </div>
        <span id="navUsername" class="text-white fw-semibold ms-2" style="display:none;"></span>
      `;
    }
  }

  // helper: read redirectTo param
  function getRedirectTo() {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get('redirectTo');
      return raw ? decodeURIComponent(raw) : null;
    } catch (e) {
      return null;
    }
  }

  // initial render (shows username if already signed in)
  renderAuthArea();

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = usernameInput.value.trim();
    const password = passwordInput.value || '';

    if (!username || !password) {
      showAlert('Iltimos, foydalanuvchi nomi va parolni kiriting.', 'warning');
      return;
    }

    const matched = USERS.find(u => String(u.username) === username && String(u.password) === password);

    if (matched) {
      localStorage.setItem('signedInUser', username);
      // persist role so other scripts can conditionally render admin UI
      localStorage.setItem('signedInRole', matched.role || 'student');
      // notify other scripts/pages about auth change
      window.dispatchEvent(new Event('authChanged'));
      showAlert('Muvaffaqiyatli! Sahifaga yo‘naltirilmoqda...', 'success');
      // update navbar immediately
      renderAuthArea();
      // if redirect target provided, go there; otherwise go to index.html
      const redirectTo = getRedirectTo();
      setTimeout(() => {
        if (redirectTo) {
          window.location.href = redirectTo;
        } else {
          window.location.href = 'index.html';
        }
      }, 600);
    } else {
      showAlert('Foydalanuvchi nomi yoki parol noto‘g‘ri. Qaytadan urinib ko‘ring.', 'danger');
      passwordInput.value = '';
      passwordInput.focus();
    }
  });
});