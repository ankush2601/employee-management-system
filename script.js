/* ============================================================
   Employee Management System - script.js
   Matches the IDs used in index.html:
     #employeeForm, #employeeId (hidden), #name, #email,
     #department, #position, #salary, #submitBtn
     #searchInput, #filterDepartment, #exportBtn
     #employeeTable (tbody), #themeBtn
     #totalEmployees, #totalDepartments, #averageSalary
   Dark mode toggled via the "dark" class on <body>, matching
   the body.dark rules in style.css. Action buttons use the
   .editBtn / .deleteBtn classes, also matching style.css.
   ============================================================ */

// ---------- State ----------
let employees = [];
let nextId = 1;

// ---------- DOM References ----------
const employeeForm = document.getElementById('employeeForm');
const employeeIdInput = document.getElementById('employeeId');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const departmentInput = document.getElementById('department');
const positionInput = document.getElementById('position');
const salaryInput = document.getElementById('salary');
const submitBtn = document.getElementById('submitBtn');

const employeeTableBody = document.getElementById('employeeTable');
const searchInput = document.getElementById('searchInput');
const filterDepartment = document.getElementById('filterDepartment');
const exportBtn = document.getElementById('exportBtn');
const themeBtn = document.getElementById('themeBtn');

const totalEmployeesEl = document.getElementById('totalEmployees');
const totalDepartmentsEl = document.getElementById('totalDepartments');
const averageSalaryEl = document.getElementById('averageSalary');

// ---------- Local Storage Helpers ----------
function saveToLocalStorage() {
  localStorage.setItem('employees', JSON.stringify(employees));
  localStorage.setItem('nextId', nextId);
}

function loadFromLocalStorage() {
  const savedEmployees = localStorage.getItem('employees');
  const savedNextId = localStorage.getItem('nextId');

  if (savedEmployees) {
    employees = JSON.parse(savedEmployees);
    nextId = savedNextId ? parseInt(savedNextId, 10) : employees.length + 1;
  } else {
    // Sample seed data so the table isn't empty on first load
    employees = [
      { id: 1, name: 'John Doe', email: 'john.doe@example.com', department: 'IT', position: 'Software Engineer', salary: 55000 },
      { id: 2, name: 'Priya Sharma', email: 'priya.sharma@example.com', department: 'HR', position: 'HR Manager', salary: 48000 },
      { id: 3, name: 'Michael Lee', email: 'michael.lee@example.com', department: 'Finance', position: 'Accountant', salary: 42000 }
    ];
    nextId = 4;
    saveToLocalStorage();
  }
}

// ---------- Validation ----------
function validateForm(name, email, department, position, salary) {
  if (!name || name.trim().length === 0) {
    alert('Please enter the employee name.');
    return false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailPattern.test(email)) {
    alert('Please enter a valid email address.');
    return false;
  }

  if (!department) {
    alert('Please select a department.');
    return false;
  }

  if (!position || position.trim().length === 0) {
    alert('Please enter the employee position.');
    return false;
  }

  if (!salary || isNaN(salary) || Number(salary) <= 0) {
    alert('Please enter a valid salary.');
    return false;
  }

  return true;
}

// ---------- CRUD Operations ----------

// CREATE
function addEmployee(name, email, department, position, salary) {
  const newEmployee = {
    id: nextId++,
    name: name.trim(),
    email: email.trim(),
    department: department,
    position: position.trim(),
    salary: Number(salary)
  };

  employees.push(newEmployee);
  saveToLocalStorage();
  renderAll();
}

// READ (renders whichever list is passed, defaults to full list)
function renderTable(list = employees) {
  employeeTableBody.innerHTML = '';

  if (list.length === 0) {
    const emptyRow = document.createElement('tr');
    emptyRow.innerHTML = `<td colspan="7" style="text-align:center;">No employees found.</td>`;
    employeeTableBody.appendChild(emptyRow);
    return;
  }

  list.forEach(emp => {
    const row = document.createElement('tr');
    row.setAttribute('data-id', emp.id);

    row.innerHTML = `
      <td>${emp.id}</td>
      <td>${emp.name}</td>
      <td>${emp.email}</td>
      <td>${emp.department}</td>
      <td>${emp.position}</td>
      <td>${emp.salary.toLocaleString()}</td>
      <td>
        <button type="button" class="editBtn" data-id="${emp.id}">
          <i class="fa-solid fa-pen"></i> Edit
        </button>
        <button type="button" class="deleteBtn" data-id="${emp.id}">
          <i class="fa-solid fa-trash"></i> Delete
        </button>
      </td>
    `;

    employeeTableBody.appendChild(row);
  });
}

// UPDATE
function editEmployee(id) {
  const employee = employees.find(emp => emp.id === id);
  if (!employee) return;

  employeeIdInput.value = employee.id;
  nameInput.value = employee.name;
  emailInput.value = employee.email;
  departmentInput.value = employee.department;
  positionInput.value = employee.position;
  salaryInput.value = employee.salary;

  submitBtn.textContent = 'Update Employee';

  document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
  nameInput.focus();
}

function updateEmployee(id, name, email, department, position, salary) {
  const index = employees.findIndex(emp => emp.id === id);
  if (index === -1) return;

  employees[index] = {
    id: id,
    name: name.trim(),
    email: email.trim(),
    department: department,
    position: position.trim(),
    salary: Number(salary)
  };

  saveToLocalStorage();
  renderAll();
}

// DELETE
function deleteEmployee(id) {
  const confirmDelete = confirm('Are you sure you want to delete this employee record?');
  if (!confirmDelete) return;

  employees = employees.filter(emp => emp.id !== id);
  saveToLocalStorage();
  renderAll();
}

// ---------- Search & Filter ----------
function searchAndFilterEmployees() {
  const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const selectedDepartment = filterDepartment ? filterDepartment.value : 'All';

  const filtered = employees.filter(emp => {
    const matchesName = emp.name.toLowerCase().includes(searchTerm);
    const matchesDepartment = selectedDepartment === 'All' ? true : emp.department === selectedDepartment;
    return matchesName && matchesDepartment;
  });

  renderTable(filtered);
}

// ---------- Dashboard Cards ----------
function updateDashboard() {
  totalEmployeesEl.textContent = employees.length;

  const uniqueDepartments = new Set(employees.map(emp => emp.department));
  totalDepartmentsEl.textContent = uniqueDepartments.size;

  const average = employees.length
    ? employees.reduce((sum, emp) => sum + emp.salary, 0) / employees.length
    : 0;
  averageSalaryEl.textContent = average.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

// Render table + dashboard together
function renderAll() {
  renderTable();
  updateDashboard();
}

// ---------- CSV Export ----------
function exportToCSV() {
  if (employees.length === 0) {
    alert('No employee data to export.');
    return;
  }

  const headers = ['ID', 'Name', 'Email', 'Department', 'Position', 'Salary'];
  const rows = employees.map(emp => [emp.id, emp.name, emp.email, emp.department, emp.position, emp.salary]);

  let csvContent = headers.join(',') + '\n';
  rows.forEach(row => {
    csvContent += row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(',') + '\n';
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'employees.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ---------- Form Reset Helper ----------
function resetFormState() {
  employeeForm.reset();
  employeeIdInput.value = '';
  submitBtn.textContent = 'Add Employee';
}

// ---------- Theme Toggle ----------
function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    document.body.classList.add('dark');
    themeBtn.textContent = '☀️';
  }
}

function toggleTheme() {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  themeBtn.textContent = isDark ? '☀️' : '🌙';
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// ---------- Event Listeners ----------

// Form submit (handles both Add and Update)
employeeForm.addEventListener('submit', function (e) {
  e.preventDefault();

  const name = nameInput.value;
  const email = emailInput.value;
  const department = departmentInput.value;
  const position = positionInput.value;
  const salary = salaryInput.value;

  if (!validateForm(name, email, department, position, salary)) {
    return;
  }

  const editId = employeeIdInput.value;

  if (editId) {
    updateEmployee(Number(editId), name, email, department, position, salary);
  } else {
    addEmployee(name, email, department, position, salary);
  }

  resetFormState();
});

// Native reset button (type="reset") - also clear edit mode
employeeForm.addEventListener('reset', function () {
  // Wait a tick so the browser's own reset finishes first
  setTimeout(resetFormState, 0);
});

// Table click delegation (Edit / Delete)
employeeTableBody.addEventListener('click', function (e) {
  const target = e.target.closest('button');
  if (!target) return;

  const id = Number(target.getAttribute('data-id'));

  if (target.classList.contains('deleteBtn')) {
    deleteEmployee(id);
  }

  if (target.classList.contains('editBtn')) {
    editEmployee(id);
  }
});

// Search input (live filtering)
if (searchInput) {
  searchInput.addEventListener('input', searchAndFilterEmployees);
}

// Department filter dropdown
if (filterDepartment) {
  filterDepartment.addEventListener('change', searchAndFilterEmployees);
}

// Export button
if (exportBtn) {
  exportBtn.addEventListener('click', exportToCSV);
}

// Theme toggle button
if (themeBtn) {
  themeBtn.addEventListener('click', toggleTheme);
}

// ---------- Initialize App ----------
document.addEventListener('DOMContentLoaded', function () {
  initTheme();
  loadFromLocalStorage();
  renderAll();
});