(function () {
	// Robust helper to escape HTML
	function escapeHTML(s) {
		return String(s).replace(/[&<>"']/g, function (m) {
			return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
		});
	}

	function getAuthTargets() {
		return Array.from(document.querySelectorAll('#authArea, .auth-area'));
	}

	function buildIconsHTML() {
		return ''
			+ '<a href="#" class="text-success fs-5"><i class="bi bi-android2"></i></a>'
			+ '<a href="#" class="text-white fs-5"><i class="bi bi-moon"></i></a>'
			+ '<a href="#" class="text-white fs-5"><i class="bi bi-search"></i></a>'
			+ '<a href="#" class="text-white fs-5" title="Qidiruv"><i class="fa-solid fa-magnifying-glass"></i></a>';
	}

	function renderAuthAreaElement(el, user) {
		const icons = buildIconsHTML();
		const role = localStorage.getItem('signedInRole');
		if (user) {
			// avoid fixed IDs; use classes so multiple navbars are safe
		el.innerHTML = icons
			+ ((role === 'ustoz' || role === 'admin') ? '<a href="users.html" class="btn btn-outline-light me-2 nav-users-btn">Users</a>' : '')
			+ (role === 'ustoz' ? '<a href="admin.html" class="btn btn-outline-light me-2 nav-admin-btn">Admin panel</a>' : '')
				+ '<button class="btn btn-danger me-2 nav-logout-btn">Profildan chiqish</button>'
				+ '<span class="text-white fw-semibold nav-username">' + escapeHTML(user) + '</span>';
			const btn = el.querySelector('.nav-logout-btn');
			if (btn) {
				// remove previous handlers by replacing the node reference with a cloned node
				const newBtn = btn.cloneNode(true);
				btn.parentNode.replaceChild(newBtn, btn);
				newBtn.addEventListener('click', function () {
					localStorage.removeItem('signedInUser');
					localStorage.removeItem('signedInRole');
					// notify other scripts/pages
					window.dispatchEvent(new Event('authChanged'));
				});
			}
		} else {
			el.innerHTML = icons
				+ '<div class="auth-default">'
				+ '<button class="btn btn-primary px-4 fw-semibold auth-login-btn">'
				+ '<a href="signin.html" style="text-decoration: none; color: white;">Kirish</a>'
				+ '</button>'
				+ '</div>'
				+ '<span class="text-white fw-semibold ms-2 nav-username-placeholder" style="display:none;"></span>';
		}
	}

	function updateAuthAreas() {
		const user = localStorage.getItem('signedInUser');
		const targets = getAuthTargets();
		if (!targets.length) return;
		targets.forEach(el => {
			try {
				renderAuthAreaElement(el, user);
			} catch (err) {
				// fail silently per-element to avoid breaking other navbars
				/* eslint-disable no-console */
				console.error('nav-user update error:', err);
				/* eslint-enable no-console */
			}
		});
		// after updating navbars, attach private-card handlers
		attachPrivateCardHandlers();
	}

	// auth-guard: protect elements with class 'private-card'
	function attachPrivateCardHandlers() {
		const cards = Array.from(document.querySelectorAll('.private-card'));
		if (!cards.length) return;
		cards.forEach(card => {
			// avoid multiple bindings
			if (card.dataset.authHandled === '1') return;
			card.dataset.authHandled = '1';
			card.addEventListener('click', function (e) {
				// if user clicked a link inside the card, allow natural navigation handling below
				const user = localStorage.getItem('signedInUser');
				const target = card.getAttribute('data-href') || card.querySelector('a')?.getAttribute('href') || null;
				if (!user) {
					// redirect to signin with redirectTo param so after login user returns to target
					const redirectUrl = target ? encodeURI(target) : encodeURIComponent(window.location.pathname);
					window.location.href = 'signin.html?redirectTo=' + redirectUrl;
					return;
				}
				// signed in: if target exists navigate there, otherwise do nothing (or show content)
				if (target) {
					window.location.href = target;
				} else {
					// show simple unlocked message (non-blocking)
					alert('Siz akkauntga kirdingiz: ' + (user || '') + '. Tarkib ochildi.');
				}
			});
		});
	}

	// initial render and subscribe to auth changes
	document.addEventListener('DOMContentLoaded', updateAuthAreas);
	window.addEventListener('authChanged', updateAuthAreas);
	// also support immediate invocation if script loaded after DOM ready
	if (document.readyState === 'interactive' || document.readyState === 'complete') {
		updateAuthAreas();
	}
})();
