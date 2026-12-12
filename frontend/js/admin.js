// admin.js - the admin dashboard

// Only admins are allowed here. requireRole sends everyone else to login.
const adminUser = requireRole('ADMIN');

if (adminUser !== null) {
  document.getElementById('logoutButton').addEventListener('click', logout);
  setUpForms();
  loadPage();
}

// Gets the data and fills in the tables and drop-downs.
async function loadPage() {
  try {
    const students = await getUsersByRole('STUDENT');
    const lecturers = await getUsersByRole('LECTURER');
    const modules = await getModules();

    // Numbers at the top
    document.getElementById('studentCount').textContent = students.length;
    document.getElementById('lecturerCount').textContent = lecturers.length;
    document.getElementById('moduleCount').textContent = modules.length;

    // Modules table
    clearTable('modulesBody');
    if (modules.length === 0) {
      addEmptyRow('modulesBody', 4, 'No modules yet.');
    }
    for (let i = 0; i < modules.length; i++) {
      addRow('modulesBody', [modules[i].code, modules[i].name, modules[i].lecturerName, modules[i].studentCount]);
    }

    // Students table
    clearTable('studentsBody');
    if (students.length === 0) {
      addEmptyRow('studentsBody', 2, 'No students yet.');
    }
    for (let i = 0; i < students.length; i++) {
      addRow('studentsBody', [students[i].fullName, students[i].email]);
    }

    // Lecturers table
    clearTable('lecturersBody');
    if (lecturers.length === 0) {
      addEmptyRow('lecturersBody', 2, 'No lecturers yet.');
    }
    for (let i = 0; i < lecturers.length; i++) {
      addRow('lecturersBody', [lecturers[i].fullName, lecturers[i].email]);
    }

    // Drop-downs used by the forms
    fillSelect('moduleLecturer', lecturers, 'id', function (l) { return l.fullName; });
    fillSelect('enrolStudent', students, 'id', function (s) { return s.fullName; });
    fillSelect('enrolModule', modules, 'id', function (m) { return m.code + ' - ' + m.name; });
  } catch (error) {
    showMessage('userMessage', 'Could not load data: ' + error.message, true);
  }
}

// Connects each form to the code that handles it.
function setUpForms() {
  // ----- Add user -----
  document.getElementById('userForm').addEventListener('submit', async function (event) {
    event.preventDefault();
    clearMessage('userMessage');
    try {
      await addUser(
        document.getElementById('newUserName').value,
        document.getElementById('newUserEmail').value,
        document.getElementById('newUserPassword').value,
        document.getElementById('newUserRole').value
      );
      document.getElementById('userForm').reset();
      showMessage('userMessage', 'User added.', false);
      loadPage();
    } catch (error) {
      showMessage('userMessage', error.message, true);
    }
  });

  // ----- Add module -----
  document.getElementById('moduleForm').addEventListener('submit', async function (event) {
    event.preventDefault();
    clearMessage('moduleMessage');
    try {
      // Drop-down values are text, so turn the id into a number.
      const lecturerId = Number(document.getElementById('moduleLecturer').value);
      if (!lecturerId) {
        throw new Error('Please add a lecturer first');
      }
      await addModule(
        document.getElementById('moduleCode').value,
        document.getElementById('moduleName').value,
        lecturerId
      );
      document.getElementById('moduleForm').reset();
      showMessage('moduleMessage', 'Module added.', false);
      loadPage();
    } catch (error) {
      showMessage('moduleMessage', error.message, true);
    }
  });

  // ----- Enrol student -----
  document.getElementById('enrolForm').addEventListener('submit', async function (event) {
    event.preventDefault();
    clearMessage('enrolMessage');
    try {
      const studentId = Number(document.getElementById('enrolStudent').value);
      const moduleId = Number(document.getElementById('enrolModule').value);
      if (!studentId || !moduleId) {
        throw new Error('Please choose a student and a module');
      }
      await enrolStudent(studentId, moduleId);
      showMessage('enrolMessage', 'Student enrolled.', false);
      loadPage();
    } catch (error) {
      showMessage('enrolMessage', error.message, true);
    }
  });
}
