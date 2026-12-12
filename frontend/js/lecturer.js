// lecturer.js - the lecturer dashboard

const lecturerUser = requireRole('LECTURER');

// The students currently shown in the attendance list.
let studentsInList = [];

if (lecturerUser !== null) {
  document.getElementById('logoutButton').addEventListener('click', logout);
  document.getElementById('attDate').value = todayString();
  setUpForms();
  loadPage();
}

async function loadPage() {
  try {
    const modules = await getModules(); // only this lecturer's modules

    // My modules table
    clearTable('modulesBody');
    if (modules.length === 0) {
      addEmptyRow('modulesBody', 3, 'You have no modules assigned yet.');
    }
    for (let i = 0; i < modules.length; i++) {
      addRow('modulesBody', [modules[i].code, modules[i].name, modules[i].studentCount]);
    }

    // Both module drop-downs
    const label = function (m) { return m.code + ' - ' + m.name; };
    fillSelect('attModule', modules, 'id', label);
    fillSelect('asgModule', modules, 'id', label);

    await loadAssignments();
  } catch (error) {
    showMessage('attendanceMessage', 'Could not load data: ' + error.message, true);
  }
}

async function loadAssignments() {
  const assignments = await getMyAssignments();
  clearTable('assignmentsBody');
  if (assignments.length === 0) {
    addEmptyRow('assignmentsBody', 3, 'No assignments yet.');
  }
  for (let i = 0; i < assignments.length; i++) {
    addRow('assignmentsBody', [assignments[i].moduleCode, assignments[i].title, formatDate(assignments[i].dueDate)]);
  }
}

// Builds the list of students with a Present/Absent/Late drop-down each.
function showAttendanceList() {
  clearTable('attendanceBody');
  const tbody = document.getElementById('attendanceBody');

  for (let i = 0; i < studentsInList.length; i++) {
    const row = document.createElement('tr');

    const nameCell = document.createElement('td');
    nameCell.textContent = studentsInList[i].fullName;
    row.appendChild(nameCell);

    const statusCell = document.createElement('td');
    const select = document.createElement('select');
    select.id = 'status-' + studentsInList[i].id;
    const choices = ['PRESENT', 'ABSENT', 'LATE'];
    for (let j = 0; j < choices.length; j++) {
      const option = document.createElement('option');
      option.value = choices[j];
      option.textContent = niceStatus(choices[j]);
      select.appendChild(option);
    }
    statusCell.appendChild(select);
    row.appendChild(statusCell);

    tbody.appendChild(row);
  }
}

function setUpForms() {
  // ----- Load students for the chosen module -----
  document.getElementById('loadStudentsButton').addEventListener('click', async function () {
    clearMessage('attendanceMessage');
    const moduleId = Number(document.getElementById('attModule').value);
    if (!moduleId) {
      showMessage('attendanceMessage', 'You have no modules to record attendance for.', true);
      return;
    }
    try {
      studentsInList = await getEnrolledStudents(moduleId);
      if (studentsInList.length === 0) {
        document.getElementById('attendanceForm').hidden = true;
        showMessage('attendanceMessage', 'No students are enrolled in this module yet.', true);
        return;
      }
      showAttendanceList();
      document.getElementById('attendanceForm').hidden = false;
    } catch (error) {
      showMessage('attendanceMessage', error.message, true);
    }
  });

  // ----- Save attendance -----
  document.getElementById('attendanceForm').addEventListener('submit', async function (event) {
    event.preventDefault();
    clearMessage('attendanceMessage');
    const moduleId = Number(document.getElementById('attModule').value);
    const date = document.getElementById('attDate').value;
    if (!date) {
      showMessage('attendanceMessage', 'Please choose a date.', true);
      return;
    }

    // Collect each student's chosen status.
    const records = [];
    for (let i = 0; i < studentsInList.length; i++) {
      const status = document.getElementById('status-' + studentsInList[i].id).value;
      records.push({ studentId: studentsInList[i].id, status: status });
    }

    try {
      await recordAttendance(moduleId, date, records);
      document.getElementById('attendanceForm').hidden = true;
      showMessage('attendanceMessage', 'Attendance saved.', false);
    } catch (error) {
      showMessage('attendanceMessage', error.message, true);
    }
  });

  // ----- Publish assignment -----
  document.getElementById('assignmentForm').addEventListener('submit', async function (event) {
    event.preventDefault();
    clearMessage('assignmentMessage');
    const moduleId = Number(document.getElementById('asgModule').value);
    if (!moduleId) {
      showMessage('assignmentMessage', 'You have no modules to add an assignment to.', true);
      return;
    }
    try {
      await addAssignment(
        moduleId,
        document.getElementById('asgTitle').value,
        document.getElementById('asgDescription').value,
        document.getElementById('asgDueDate').value
      );
      document.getElementById('assignmentForm').reset();
      showMessage('assignmentMessage', 'Assignment published.', false);
      loadAssignments();
    } catch (error) {
      showMessage('assignmentMessage', error.message, true);
    }
  });
}
