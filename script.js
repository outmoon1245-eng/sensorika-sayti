document.addEventListener("DOMContentLoaded", () => {
  Students.forEach(student => {
    let col5 = document.createElement("div")
    col5.classList.add("col-5")
    // show full card only when signed in; otherwise show a locked placeholder guiding to signin
    const signed = localStorage.getItem('signedInUser');
    if (signed) {
      const href = `singlePage.html?id=${student.id}`;
      col5.innerHTML = `
      <a style="text-decoration:none;" href="${href}">
        <div class="card mb-3" style="max-width: 540px;">
          <div class="row g-0">
            <div class="col-md-4 d-flex align-items-center">
              <img src="${student.rasm}" class="img-fluid rounded-start" alt="...">
            </div>
            <div class="col-md-8">
              <div class="card-body">
                <h5 class="card-title">${student.kurs}</h5>
                <p class="card-text">${student.fio}</p>
                <p class="card-text">${student.group}</p>
                <p class="card-text text-primary fw-bold">O'quvchi haqida →</p>
              </div>
            </div>
          </div>
        </div>
      `
    } else {
      const signinHref = `signin.html?redirectTo=${encodeURIComponent('singlePage.html?id=' + student.id)}`;
      col5.innerHTML = `
      <a style="text-decoration:none;" href="${signinHref}">
        <div class="card mb-3" style="max-width: 540px; opacity:0.85;">
          <div class="row g-0">
            <div class="col-md-4 d-flex align-items-center">
              <img src="${student.rasm}" class="img-fluid rounded-start" alt="...">
            </div>
            <div class="col-md-8">
              <div class="card-body">
                <h5 class="card-title">${student.kurs}</h5>
                <p class="card-text text-muted">Kirish qilinganidan keyin batafsil ma'lumot ko'rsatiladi.</p>
                <p class="card-text text-primary fw-bold">Kirish →</p>
              </div>
            </div>
          </div>
        </div>
      `
    }

    document.querySelector(".row").append(col5)
  })
})