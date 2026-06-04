document.addEventListener("DOMContentLoaded", () => {
  Students.forEach(student => {
  if(student.kurs == "Kompyuter Savodxonlik"){
    let col5 = document.createElement("div")
    col5.classList.add("col-5")
    col5.innerHTML = `
    <a style="text-decoration:none;" href="singlePage.html?id=${student.id}">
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

    document.querySelector(".row").append(col5)
  }
  })
})
