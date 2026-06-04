// database.js - exposes Students (persisted) and addStudent()

(function () {
  const INITIAL_STUDENTS = [
    { id: 1, fio: "XUDOYBERDIYEV SHAXZOD FAXRIDDINOVICH", group: "Fullstack kursi bitiruvchisi", kurs: "Frontend dasturlash", rasm: "https://sensorika.academy/uploads/posts/2025-12/1765945792_photo_2_2025-12-17_09-26-40.jpg" },
    { id: 2, fio: "JURAYEV DIYORBEK ILXOMOVICH", group: "Fullstack kursi bitiruvchisi", kurs: "Frontend dasturlash", rasm: "https://sensorika.academy/uploads/posts/2025-09/1758780270_photo_3_2025-09-25_11-00-47.jpg" },
    { id: 3, fio: "ABDUXAKIMOV BEXRUZ BOBOMURODOVICH", group: "Fullstack kursi bitiruvchisi", kurs: "Frontend dasturlash", rasm: "https://sensorika.academy/uploads/posts/2025-05/1748701478_photo_46_2025-05-31_19-12-24.jpg" },
    { id: 4, fio: "BOZOROVA SEVARA RUSTAM QIZI", group: "Fullstack kursi bitiruvchisi", kurs: "Frontend dasturlash", rasm: "https://sensorika.academy/uploads/posts/2025-02/1740029970_photo_42_2025-02-20_10-03-41.jpg" },
    { id: 5, fio: "FAYZULLAYEV JAVOHIR SARDOR O`G`LI", group: "Fullstack kursi bitiruvchisi", kurs: "Backend (Python)", rasm: "https://sensorika.academy/uploads/posts/2025-06/1749539693_photo_1_2025-06-10_12-13-33.jpg" },
    { id: 6, fio: "MUKIMOV AMIRBEK ALISHEROVICH", group: "Fullstack kursi bitiruvchisi", kurs: "Backend (Node.js)", rasm: "https://sensorika.academy/uploads/posts/2025-02/1740552071_photo_34_2025-02-26_11-28-31.jpg" },
    { id: 7, fio: "NURULLAYEV ASLIDDIN NODIR O`G`LI", group: "Fullstack kursi bitiruvchisi", kurs: "Backend (Python)", rasm: "https://sensorika.academy/uploads/posts/2025-05/medium/1748088531_photo_5_2025-05-24_17-07-04.jpg" },
{ id: 8, fio: "ERKINOV TEMUR O`TKIROVICH", group: "Fullstack kursi bitiruvchisi", kurs: "Backend (PHP)", rasm: "https://sensorika.academy/uploads/posts/2025-08/medium/1755155047_photo_2_2025-08-14_12-02-06.jpg" },
{ id: 9, fio: "SAIDOV ANVAR TOXIRJONOVICH", group: "Fullstack kursi bitiruvchisi", kurs: "Kompyuter Savodxonlik", rasm: "https://sensorika.academy/uploads/posts/2025-12/medium/1764669213_photo_3_2025-12-02_14-49-53.jpg" },
{ id: 10, fio: "KAMOLOVA RUXSHONA SHAVKAT QIZI", group: "Fullstack kursi bitiruvchisi", kurs: "Kompyuter Savodxonlik", rasm: "https://sensorika.academy/uploads/posts/2025-05/medium/1748322959_photo_1_2025-05-27_10-14-01.jpg" },
{ id: 11, fio: "TURDIYEVA MAFTUNA OLMASOVNA", group: "Fullstack kursi bitiruvchisi", kurs: "Kompyuter Savodxonlik", rasm: "https://sensorika.academy/uploads/posts/2025-08/medium/1756357951_photo_5_2025-08-28_10-09-06.jpg" }
  ];

  let students;
  try {
    const persisted = localStorage.getItem('students');
    students = persisted ? JSON.parse(persisted) : INITIAL_STUDENTS.slice();
  } catch (e) {
    students = INITIAL_STUDENTS.slice();
  }

  window.Students = students;
  // maintain global bare identifier for existing code that references `Students`
  Students = window.Students;

  window.saveStudents = function saveStudents() {
    try {
      localStorage.setItem('students', JSON.stringify(window.Students));
    } catch (e) {
      console.error('Failed to save students to localStorage', e);
    }
  };

  window.addStudent = function addStudent(payload) {
    const item = Object.assign({}, payload);
    const maxId = window.Students.reduce((m, s) => Math.max(m, Number(s.id) || 0), 0);
    item.id = maxId + 1;
    item.fio = item.fio || '';
    item.group = item.group || '';
    item.kurs = item.kurs || '';
    item.rasm = item.rasm || '';
    item.tiniq = item.tiniq || item.rasm || '';
    item.narsa = item.narsa || '';
    window.Students.push(item);
    window.saveStudents();
    return item;
  };

  // Update existing student by id. Returns updated student or null if not found.
  window.updateStudent = function updateStudent(id, payload) {
    const idx = window.Students.findIndex(s => Number(s.id) === Number(id));
    if (idx === -1) return null;
    const existing = window.Students[idx];
    // merge allowed fields
    existing.fio = payload.fio !== undefined ? payload.fio : existing.fio;
    existing.kurs = payload.kurs !== undefined ? payload.kurs : existing.kurs;
    existing.group = payload.group !== undefined ? payload.group : existing.group;
    existing.rasm = payload.rasm !== undefined ? payload.rasm : existing.rasm;
    existing.narsa = payload.narsa !== undefined ? payload.narsa : existing.narsa;
    existing.tiniq = payload.tiniq !== undefined ? payload.tiniq : existing.tiniq;
    window.Students[idx] = existing;
    window.saveStudents();
    return existing;
  };

  // Users: load from localStorage if available, otherwise use defaults
  const DEFAULT_USERS = [
    { username: 'ustoz', password: 'ustoz123', role: 'ustoz' },
    { username: 'admin', password: 'admin123', role: 'admin' },
    { username: 'user1', password: 'pass1', role: 'student' }
  ];

  try {
    const persistedUsers = localStorage.getItem('db_users');
    window.DB_USERS = persistedUsers ? JSON.parse(persistedUsers) : DEFAULT_USERS.slice();
  } catch (e) {
    window.DB_USERS = DEFAULT_USERS.slice();
  }

  window.saveUsersToLocal = function () {
    try { localStorage.setItem('db_users', JSON.stringify(window.DB_USERS)); } catch (e) { console.error('saveUsersToLocal error', e); }
  };

  // Add a new user. Returns the new user object or null if username already exists.
  window.addUser = function addUser(payload) {
    const username = String(payload.username || '').trim();
    const password = String(payload.password || '');
    const role = String(payload.role || 'student');
    if (!username || !password) return null;
    const exists = window.DB_USERS.find(u => String(u.username) === username);
    if (exists) return null;
    const user = { username, password, role };
    window.DB_USERS.push(user);
    window.saveUsersToLocal();
    return user;
  };

  // Update existing user by username. Returns updated object or null if not found.
  window.updateUser = function updateUser(username, payload) {
    const idx = window.DB_USERS.findIndex(u => String(u.username) === String(username));
    if (idx === -1) return null;
    const u = window.DB_USERS[idx];
    if (payload.password !== undefined) u.password = String(payload.password);
    if (payload.role !== undefined) u.role = String(payload.role);
    // Note: changing username is not supported to keep identifier stable
    window.DB_USERS[idx] = u;
    window.saveUsersToLocal();
    return u;
  };

  // Delete user by username. Returns true if deleted, false otherwise.
  window.deleteUser = function deleteUser(username) {
    const idx = window.DB_USERS.findIndex(u => String(u.username) === String(username));
    if (idx === -1) return false;
    window.DB_USERS.splice(idx, 1);
    window.saveUsersToLocal();
    return true;
  };
})();