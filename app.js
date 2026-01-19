let students = JSON.parse(localStorage.getItem("students")) || [];
let editIndex = null;

// FORM INPUT REFERENCES  ✅ REQUIRED
const idNumber = document.getElementById("idNumber");
const lastName = document.getElementById("lastName");
const firstName = document.getElementById("firstName");
const middleName = document.getElementById("middleName");
const birthdate = document.getElementById("birthdate");
const course = document.getElementById("course");
const yearLevel = document.getElementById("yearLevel");
const submitBtn = document.getElementById("submitBtn");
const form = document.getElementById("studentForm");

// Load edit data if coming from list page
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.has("edit")) {
  const editId = urlParams.get("edit");
  editIndex = students.findIndex(s => s.id === editId);

  if (editIndex !== -1) {
    loadStudentForEdit(editIndex);
  }
}

// FORM PAGE
if (form) {
  form.addEventListener("submit", e => {
    e.preventDefault();

    const student = {
      id: idNumber.value.trim(),
      lastName: lastName.value.trim(),
      firstName: firstName.value.trim(),
      middleName: middleName.value.trim(),
      birthdate: birthdate.value,
      course: course.value,
      yearLevel: yearLevel.value
    };

    if (!student.id || !student.lastName || !student.firstName ||
        !student.birthdate || !student.course || !student.yearLevel) {
      alert("Complete all required fields.");
      return;
    }

    if (editIndex !== null) {
      // Editing existing student
      if (students.some((s, i) => s.id === student.id && i !== editIndex)) {
        alert("ID already exists!");
        return;
      }
      students[editIndex] = student;
      editIndex = null;
      alert("Student updated successfully!");
    } else {
      // Adding new student
      if (students.some(s => s.id === student.id)) {
        alert("ID already exists!");
        return;
      }
      students.push(student);
    }

    autoSort();
    saveData();
    form.reset();

    if (submitBtn)
      submitBtn.innerHTML = '<i class="bi bi-check-circle"></i> Save Student';

    window.location.href = "students.html";
  });
}

// LIST PAGE
const studentTable = document.getElementById("studentTable");
if (studentTable) {
  renderTable();
  document.getElementById("searchInput")
    .addEventListener("keyup", renderTable);
}

function renderTable() {
  studentTable.innerHTML = "";
  const filter = document.getElementById("searchInput").value.toLowerCase();

  students
    .filter(s => `${s.id} ${s.lastName} ${s.firstName}`
    .toLowerCase().includes(filter))
    .forEach(s => {

      const age = calculateAge(s.birthdate);
      const row = document.createElement("tr");
      if (age < 18) row.classList.add("minor");

      row.innerHTML = `
        <td>${s.id}</td>
        <td>${s.lastName}, ${s.firstName} ${s.middleName}</td>
        <td>${age}</td>
        <td>${s.course}</td>
        <td>${s.yearLevel}</td>
        <td>
          <button class="btn btn-warning btn-sm me-2"
            onclick="editStudent('${s.id}')">
            <i class="bi bi-pencil"></i> Edit
          </button>
          <button class="btn btn-danger btn-sm"
            onclick="deleteStudent('${s.id}')">
            <i class="bi bi-trash"></i> Delete
          </button>
        </td>
      `;
      studentTable.appendChild(row);
    });
}

function editStudent(id) {
  window.location.href = `index.html?edit=${id}`;
}

function loadStudentForEdit(i) {
  const student = students[i];

  idNumber.value = student.id;
  lastName.value = student.lastName;
  firstName.value = student.firstName;
  middleName.value = student.middleName;
  birthdate.value = student.birthdate;
  course.value = student.course;
  yearLevel.value = student.yearLevel;

  if (submitBtn)
    submitBtn.innerHTML =
      '<i class="bi bi-arrow-repeat"></i> Update Student';
}

function deleteStudent(id) {
  const i = students.findIndex(s => s.id === id);
  if (i !== -1 && confirm("Delete this student?")) {
    students.splice(i, 1);
    saveData();
    renderTable();
  }
}

function calculateAge(date) {
  const b = new Date(date);
  const t = new Date();
  let age = t.getFullYear() - b.getFullYear();
  if (
    t.getMonth() < b.getMonth() ||
    (t.getMonth() === b.getMonth() &&
     t.getDate() < b.getDate())
  ) age--;
  return age;
}

function autoSort() {
  students.sort((a, b) =>
    a.lastName.localeCompare(b.lastName)
  );
}

function saveData() {
  localStorage.setItem("students",
    JSON.stringify(students));
}
