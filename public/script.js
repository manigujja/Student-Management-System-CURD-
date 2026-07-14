const form = document.getElementById("studentForm");
const studentIdInput = document.getElementById("studentId");
const nameInput = document.getElementById("name");
const registrationInput = document.getElementById("registrationNumber");
const emailInput = document.getElementById("email");
const courseInput = document.getElementById("course");
const phoneInput = document.getElementById("phone");
const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");
const message = document.getElementById("message");
const tableBody = document.getElementById("studentsTableBody");
const studentCount = document.getElementById("studentCount");
const formTitle = document.getElementById("formTitle");

let students = [];
let editMode = false;

// The page loads all saved students as soon as the browser opens it.
document.addEventListener("DOMContentLoaded", loadStudents);
form.addEventListener("submit", saveStudent);
cancelButton.addEventListener("click", resetForm);

function getFormData() {
  return {
    name: nameInput.value.trim(),
    registrationNumber: registrationInput.value.trim(),
    email: emailInput.value.trim(),
    course: courseInput.value.trim(),
    phone: phoneInput.value.trim()
  };
}

function validateForm(student) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^[0-9]{10,15}$/;

  if (!student.name || !student.registrationNumber || !student.email || !student.course || !student.phone) {
    return "All fields are required.";
  }

  if (!emailPattern.test(student.email)) {
    return "Please enter a valid email address.";
  }

  if (!phonePattern.test(student.phone)) {
    return "Phone number must contain 10 to 15 digits only.";
  }

  return null;
}

async function loadStudents() {
  try {
    const response = await fetch("/api/students");
    students = await response.json();
    renderStudents();
  } catch (error) {
    showMessage("Unable to load students. Please check if the server is running.", "error");
  }
}

async function saveStudent(event) {
  event.preventDefault();

  const student = getFormData();
  const validationError = validateForm(student);

  if (validationError) {
    showMessage(validationError, "error");
    return;
  }

  const id = studentIdInput.value;
  const url = editMode ? `/api/students/${id}` : "/api/students";
  const method = editMode ? "PUT" : "POST";

  try {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student)
    });

    const result = await response.json();

    if (!response.ok) {
      showMessage(result.message || "Something went wrong.", "error");
      return;
    }

    showMessage(result.message, "success");
    resetForm();
    loadStudents();
  } catch (error) {
    showMessage("Unable to save student. Please try again.", "error");
  }
}

function renderStudents() {
  studentCount.textContent = students.length;

  if (students.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="6" class="empty-row">No students found. Add your first student.</td></tr>`;
    return;
  }

  tableBody.innerHTML = students
    .map(
      (student) => `
        <tr>
          <td>${escapeHtml(student.name)}</td>
          <td>${escapeHtml(student.registrationNumber)}</td>
          <td>${escapeHtml(student.email)}</td>
          <td>${escapeHtml(student.course)}</td>
          <td>${escapeHtml(student.phone)}</td>
          <td>
            <button class="edit-button" onclick="editStudent(${student.id})">Edit</button>
            <button class="delete-button" onclick="deleteStudent(${student.id})">Delete</button>
          </td>
        </tr>
      `
    )
    .join("");
}

function editStudent(id) {
  const student = students.find((item) => item.id === id);

  if (!student) {
    showMessage("Student not found.", "error");
    return;
  }

  editMode = true;
  studentIdInput.value = student.id;
  nameInput.value = student.name;
  registrationInput.value = student.registrationNumber;
  emailInput.value = student.email;
  courseInput.value = student.course;
  phoneInput.value = student.phone;
  submitButton.textContent = "Update Student";
  formTitle.textContent = "Update Student";
  cancelButton.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteStudent(id) {
  const confirmed = confirm("Are you sure you want to delete this student?");

  if (!confirmed) {
    return;
  }

  try {
    const response = await fetch(`/api/students/${id}`, { method: "DELETE" });
    const result = await response.json();

    if (!response.ok) {
      showMessage(result.message || "Unable to delete student.", "error");
      return;
    }

    showMessage(result.message, "success");
    loadStudents();
  } catch (error) {
    showMessage("Unable to delete student. Please try again.", "error");
  }
}

function resetForm() {
  editMode = false;
  form.reset();
  studentIdInput.value = "";
  submitButton.textContent = "Add Student";
  formTitle.textContent = "Add Student";
  cancelButton.classList.add("hidden");
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = `message ${type}`;
}

// This prevents typed HTML from being displayed as real page code inside the table.
function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
