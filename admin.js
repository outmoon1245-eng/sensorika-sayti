document.addEventListener('DOMContentLoaded', function () {
  try {
    const user = localStorage.getItem('signedInUser');
    const role = localStorage.getItem('signedInRole');
    const notice = document.getElementById('adminNotice');

    if (!user || role !== 'ustoz') {
      if (notice) notice.innerText = 'Siz admin emassiz yoki tizimga kirmagansiz. Kirish sahifasiga yo‘naltirilmoqda...';
      // redirect to signin page with return
      setTimeout(() => { window.location.href = 'signin.html?redirectTo=admin.html'; }, 700);
      return;
    }

    if (notice) notice.innerText = `Hozirgi foydalanuvchi: ${user} (role: ${role})`;

    const form = document.getElementById('addStudentForm');
    const result = document.getElementById('result');

    if (!form) {
      if (result) result.innerHTML = '<div class="alert alert-danger">Form topilmadi.</div>';
      console.error('admin.js: addStudentForm not found');
      return;
    }

    // render students table
    function escapeHtml(s) { return String(s || '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
    function escapeAttr(s) { return String(s || '').replace(/"/g, '&quot;'); }

    function renderStudentsTable() {
      const tbody = document.querySelector('#studentsTable tbody');
      if (!tbody) return;
      tbody.innerHTML = '';
      (window.Students || []).forEach((s) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${s.id}</td>
          <td>${escapeHtml(s.fio)}</td>
          <td>${escapeHtml(s.kurs)}</td>
          <td>${escapeHtml(s.group)}</td>
          <td>${escapeHtml(s.narsa || '')}</td>
          <td><img src="${escapeAttr(s.rasm)}" alt="" style="height:40px;max-width:120px;object-fit:cover;"></td>
          <td><button class="btn btn-sm btn-outline-primary edit-btn" data-id="${s.id}">Edit</button></td>
        `;
        tbody.appendChild(tr);
      });

      Array.from(document.querySelectorAll('.edit-btn')).forEach(btn => {
        btn.addEventListener('click', function () {
          const id = this.getAttribute('data-id');
          startEdit(id);
        });
      });
    }

    function startEdit(id) {
      const student = (window.Students || []).find(x => String(x.id) === String(id));
      if (!student) return;
      document.getElementById('studentId').value = student.id;
      document.getElementById('fio').value = student.fio || '';
      document.getElementById('kurs').value = student.kurs || '';
      document.getElementById('group').value = student.group || '';
  document.getElementById('rasm').value = student.rasm || '';
  const narsaEl = document.getElementById('narsa');
  if (narsaEl) narsaEl.value = student.narsa || '';
      if (result) result.innerHTML = `<div class="alert alert-info">Tahrir rejimi: id ${student.id} — o'zgartiring va saqlang.</div>`;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      try {
        const fioEl = document.getElementById('fio');
        const kursEl = document.getElementById('kurs');
        const groupEl = document.getElementById('group');
  const rasmEl = document.getElementById('rasm');
  const narsaEl = document.getElementById('narsa');
        const studentIdEl = document.getElementById('studentId');

        const fio = fioEl ? fioEl.value.trim() : '';
        const kurs = kursEl ? kursEl.value.trim() : '';
        const group = groupEl ? groupEl.value.trim() : '';
  const rasm = rasmEl ? rasmEl.value.trim() : '';
  const narsa = narsaEl ? narsaEl.value.trim() : '';
        const sid = studentIdEl ? studentIdEl.value : '';

        if (!fio || !kurs) {
          if (result) result.innerHTML = '<div class="alert alert-warning">Iltimos, FIO va kursni kiriting.</div>';
          return;
        }

        if (sid) {
          if (typeof window.updateStudent !== 'function') {
            if (result) result.innerHTML = '<div class="alert alert-danger">updateStudent mavjud emas.</div>';
            return;
          }
          const updated = window.updateStudent(sid, { fio, kurs, group, rasm, narsa });
          if (updated) {
            if (result) result.innerHTML = `<div class="alert alert-success">O'quvchi yangilandi (id: ${updated.id}).</div>`;
            studentIdEl.value = '';
            form.reset();
            renderStudentsTable();
            return;
          } else {
            if (result) result.innerHTML = "<div class=\"alert alert-danger\">O'quvchi topilmadi.</div>";
            return;
          }
        }

        if (typeof window.addStudent !== 'function') {
          if (result) result.innerHTML = '<div class="alert alert-danger">addStudent funksiyasi mavjud emas.</div>';
          console.error('admin.js: window.addStudent is not defined');
          return;
        }

  const newItem = window.addStudent({ fio, kurs, group, rasm, narsa });
        if (result) result.innerHTML = `<div class="alert alert-success">Yangi o'quvchi qo'shildi (id: ${newItem.id}).</div>`;
        form.reset();
        renderStudentsTable();
      } catch (err) {
        console.error('admin.js submit error', err);
        if (result) result.innerHTML = '<div class="alert alert-danger">Xatolik yuz berdi. Konsolni tekshiring.</div>';
      }
    });

    // initial render
    renderStudentsTable();
  } catch (err) {
    console.error('admin.js initialization error', err);
  }
});
