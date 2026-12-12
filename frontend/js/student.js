// student.js - the student dashboard

const studentUser = requireRole('STUDENT');

if (studentUser !== null) {
  document.getElementById('logoutButton').addEventListener('click', logout);
  loadPage();
}

async function loadPage() {
  try {
    const modules = await getModules();                              // modules I am enrolled in
    const history = await getAttendanceForStudent(studentUser.id);   // my attendance records
    const assignments = await getMyAssignments();

    showModules(modules, history);
    showAssignments(assignments);
    showHistory(history);
  } catch (error) {
    showMessage('pageMessage', 'Could not load data: ' + error.message, true);
  }
}

// Modules table, with an attendance percentage for each module.
function showModules(modules, history) {
  clearTable('modulesBody');
  if (modules.length === 0) {
    addEmptyRow('modulesBody', 5, 'You are not enrolled in any modules yet.');
    return;
  }

  for (let i = 0; i < modules.length; i++) {
    let total = 0;     // classes held so far
    let attended = 0;  // classes where I was present or late

    for (let j = 0; j < history.length; j++) {
      if (history[j].moduleId === modules[i].id) {
        total++;
        if (history[j].status === 'PRESENT' || history[j].status === 'LATE') {
          attended++;
        }
      }
    }

    let percentText = 'No classes yet';
    if (total > 0) {
      percentText = Math.round((attended / total) * 100) + '%';
    }

    addRow('modulesBody', [
      modules[i].code,
      modules[i].name,
      modules[i].lecturerName,
      attended + ' of ' + total,
      percentText
    ]);
  }
}

// Assignments table, soonest due date first.
function showAssignments(assignments) {
  clearTable('assignmentsBody');
  if (assignments.length === 0) {
    addEmptyRow('assignmentsBody', 3, 'No assignments yet.');
    return;
  }

  // Sort by due date (dates like 2026-12-20 sort correctly as text).
  assignments.sort(function (a, b) {
    if (a.dueDate < b.dueDate) return -1;
    if (a.dueDate > b.dueDate) return 1;
    return 0;
  });

  const today = todayString();
  for (let i = 0; i < assignments.length; i++) {
    let dueText = formatDate(assignments[i].dueDate);
    if (assignments[i].dueDate < today) {
      dueText = dueText + ' (past due)';
    }
    addRow('assignmentsBody', [assignments[i].moduleCode, assignments[i].title, dueText]);
  }
}

// Attendance history, newest first.
function showHistory(history) {
  clearTable('historyBody');
  if (history.length === 0) {
    addEmptyRow('historyBody', 3, 'No attendance recorded yet.');
    return;
  }

  history.sort(function (a, b) {
    if (a.date < b.date) return 1;
    if (a.date > b.date) return -1;
    return 0;
  });

  for (let i = 0; i < history.length; i++) {
    addRow('historyBody', [formatDate(history[i].date), history[i].moduleCode, niceStatus(history[i].status)]);
  }
}
