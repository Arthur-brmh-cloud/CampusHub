// api.js
// ---------------------------------------------------------------
// This file is the ONLY place that gets data for the pages.
// Right now it uses FAKE data stored in the browser, so we can
// build and test the frontend before the Java backend is ready.
//
// Later, when the backend exists, we change the functions in this
// file to call the real API with fetch(). The pages stay the same.
// ---------------------------------------------------------------

const API_BASE_URL = 'http://localhost:8080/api';
const USE_FAKE_DATA = true; // set to false when the backend is ready

// ---------- Fake database (lives in the browser's localStorage) ----------

const DB_KEY = 'campushubFakeDb';

// The starting data. All names and emails are made up.
function makeDefaultDb() {
  return {
    users: [
      { id: 1, email: 'admin@campushub.test',    password: 'admin123',    fullName: 'Alice Admin',    role: 'ADMIN' },
      { id: 2, email: 'lecturer1@campushub.test', password: 'lecturer123', fullName: 'Liam Lecturer',  role: 'LECTURER' },
      { id: 3, email: 'lecturer2@campushub.test', password: 'lecturer123', fullName: 'Nora Newman',    role: 'LECTURER' },
      { id: 4, email: 'student1@campushub.test',  password: 'student123',  fullName: 'Sam Student',    role: 'STUDENT' },
      { id: 5, email: 'student2@campushub.test',  password: 'student123',  fullName: 'Ciara Byrne',    role: 'STUDENT' },
      { id: 6, email: 'student3@campushub.test',  password: 'student123',  fullName: 'Tom Walsh',      role: 'STUDENT' }
    ],
    modules: [
      { id: 1, code: 'CS101', name: 'Intro to Programming',  lecturerId: 2 },
      { id: 2, code: 'CS102', name: 'Operating Systems',     lecturerId: 2 },
      { id: 3, code: 'CS103', name: 'Web Development',       lecturerId: 3 }
    ],
    enrollments: [
      { studentId: 4, moduleId: 1 },
      { studentId: 4, moduleId: 3 },
      { studentId: 5, moduleId: 1 },
      { studentId: 5, moduleId: 2 },
      { studentId: 6, moduleId: 2 },
      { studentId: 6, moduleId: 3 }
    ],
    assignments: [
      { id: 1, moduleId: 1, title: 'Hello World program', description: 'Write a program that prints a greeting.', dueDate: '2026-12-20' },
      { id: 2, moduleId: 3, title: 'Personal web page',   description: 'Build a page with HTML and CSS.',          dueDate: '2027-01-10' }
    ],
    // One record = one student's status in one class session.
    attendance: [
      { id: 1, moduleId: 1, date: '2026-12-01', studentId: 4, status: 'PRESENT' },
      { id: 2, moduleId: 1, date: '2026-12-01', studentId: 5, status: 'ABSENT' },
      { id: 3, moduleId: 1, date: '2026-12-08', studentId: 4, status: 'LATE' },
      { id: 4, moduleId: 1, date: '2026-12-08', studentId: 5, status: 'PRESENT' }
    ]
  };
}

function loadDb() {
  try {
    const text = localStorage.getItem(DB_KEY);
    if (text !== null) {
      return JSON.parse(text);
    }
  } catch (error) {
    // If localStorage is blocked, just use the starting data.
  }
  return makeDefaultDb();
}

let db = loadDb();

function saveDb() {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (error) {
    // Not saving is fine, the page still works until it is refreshed.
  }
}

// Wipes the fake data back to the start. Handy while testing:
// type resetFakeData() in the browser console.
function resetFakeData() {
  localStorage.removeItem(DB_KEY);
  db = makeDefaultDb();
  alert('Fake data reset.');
}

// ---------- Small helpers ----------

// Gives the next free id number for a list of items.
function nextId(list) {
  let biggest = 0;
  for (let i = 0; i < list.length; i++) {
    if (list[i].id > biggest) {
      biggest = list[i].id;
    }
  }
  return biggest + 1;
}

// Finds one item in a list by its id (or returns undefined).
function findById(list, id) {
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) {
      return list[i];
    }
  }
  return undefined;
}

// Makes a copy of a user WITHOUT the password, so pages never see it.
function publicUser(user) {
  return { id: user.id, email: user.email, fullName: user.fullName, role: user.role };
}

// Adds the lecturer's name and the number of students to a module.
function describeModule(module) {
  const lecturer = findById(db.users, module.lecturerId);
  let count = 0;
  for (let i = 0; i < db.enrollments.length; i++) {
    if (db.enrollments[i].moduleId === module.id) {
      count++;
    }
  }
  return {
    id: module.id,
    code: module.code,
    name: module.name,
    lecturerId: module.lecturerId,
    lecturerName: lecturer ? lecturer.fullName : 'Unknown',
    studentCount: count
  };
}

// ---------- Login ----------
// Real version (later) would look like this:
//   const response = await fetch(API_BASE_URL + '/auth/login', {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({ email: email, password: password })
//   });
//   if (!response.ok) throw new Error('Invalid email or password');
//   return await response.json();   // { token, user }

async function login(email, password) {
  for (let i = 0; i < db.users.length; i++) {
    const u = db.users[i];
    if (u.email === email.trim().toLowerCase() && u.password === password) {
      return { token: 'fake-token', user: publicUser(u) };
    }
  }
  throw new Error('Invalid email or password');
}

// ---------- Users ----------

// role is 'STUDENT' or 'LECTURER'
async function getUsersByRole(role) {
  const result = [];
  for (let i = 0; i < db.users.length; i++) {
    if (db.users[i].role === role) {
      result.push(publicUser(db.users[i]));
    }
  }
  return result;
}

async function addUser(fullName, email, password, role) {
  const cleanEmail = email.trim().toLowerCase();
  for (let i = 0; i < db.users.length; i++) {
    if (db.users[i].email === cleanEmail) {
      throw new Error('That email is already registered');
    }
  }
  const newUser = {
    id: nextId(db.users),
    email: cleanEmail,
    password: password,
    fullName: fullName.trim(),
    role: role
  };
  db.users.push(newUser);
  saveDb();
  return publicUser(newUser);
}

// ---------- Modules ----------

// Admin sees all modules. A lecturer sees the modules they teach.
// A student sees the modules they are enrolled in.
async function getModules() {
  const user = getCurrentUser(); // from common.js
  const result = [];
  for (let i = 0; i < db.modules.length; i++) {
    const m = db.modules[i];
    let allowed = false;
    if (user.role === 'ADMIN') {
      allowed = true;
    } else if (user.role === 'LECTURER') {
      allowed = (m.lecturerId === user.id);
    } else if (user.role === 'STUDENT') {
      for (let j = 0; j < db.enrollments.length; j++) {
        if (db.enrollments[j].studentId === user.id && db.enrollments[j].moduleId === m.id) {
          allowed = true;
        }
      }
    }
    if (allowed) {
      result.push(describeModule(m));
    }
  }
  return result;
}

async function addModule(code, name, lecturerId) {
  const cleanCode = code.trim().toUpperCase();
  for (let i = 0; i < db.modules.length; i++) {
    if (db.modules[i].code === cleanCode) {
      throw new Error('That module code already exists');
    }
  }
  const newModule = {
    id: nextId(db.modules),
    code: cleanCode,
    name: name.trim(),
    lecturerId: lecturerId
  };
  db.modules.push(newModule);
  saveDb();
  return describeModule(newModule);
}

// ---------- Enrolment ----------

async function enrolStudent(studentId, moduleId) {
  for (let i = 0; i < db.enrollments.length; i++) {
    if (db.enrollments[i].studentId === studentId && db.enrollments[i].moduleId === moduleId) {
      throw new Error('That student is already enrolled in this module');
    }
  }
  db.enrollments.push({ studentId: studentId, moduleId: moduleId });
  saveDb();
}

// All students enrolled in one module.
async function getEnrolledStudents(moduleId) {
  const result = [];
  for (let i = 0; i < db.enrollments.length; i++) {
    if (db.enrollments[i].moduleId === moduleId) {
      const student = findById(db.users, db.enrollments[i].studentId);
      if (student) {
        result.push(publicUser(student));
      }
    }
  }
  return result;
}

// ---------- Attendance ----------

// records looks like: [ { studentId: 4, status: 'PRESENT' }, ... ]
// status is PRESENT, ABSENT or LATE.
async function recordAttendance(moduleId, date, records) {
  // Do not allow the same session to be recorded twice.
  for (let i = 0; i < db.attendance.length; i++) {
    if (db.attendance[i].moduleId === moduleId && db.attendance[i].date === date) {
      throw new Error('Attendance for this module on this date has already been recorded');
    }
  }
  for (let i = 0; i < records.length; i++) {
    db.attendance.push({
      id: nextId(db.attendance),
      moduleId: moduleId,
      date: date,
      studentId: records[i].studentId,
      status: records[i].status
    });
  }
  saveDb();
}

// Every attendance record for one student, with the module name added.
async function getAttendanceForStudent(studentId) {
  const result = [];
  for (let i = 0; i < db.attendance.length; i++) {
    const r = db.attendance[i];
    if (r.studentId === studentId) {
      const module = findById(db.modules, r.moduleId);
      result.push({
        date: r.date,
        status: r.status,
        moduleId: r.moduleId,
        moduleCode: module ? module.code : '?',
        moduleName: module ? module.name : 'Unknown'
      });
    }
  }
  return result;
}

// ---------- Assignments ----------

async function addAssignment(moduleId, title, description, dueDate) {
  const newAssignment = {
    id: nextId(db.assignments),
    moduleId: moduleId,
    title: title.trim(),
    description: description.trim(),
    dueDate: dueDate
  };
  db.assignments.push(newAssignment);
  saveDb();
  return newAssignment;
}

// Assignments for the modules the CURRENT user can see
// (a lecturer's own modules, or a student's enrolled modules).
async function getMyAssignments() {
  const modules = await getModules();
  const result = [];
  for (let i = 0; i < db.assignments.length; i++) {
    const a = db.assignments[i];
    for (let j = 0; j < modules.length; j++) {
      if (modules[j].id === a.moduleId) {
        result.push({
          id: a.id,
          title: a.title,
          description: a.description,
          dueDate: a.dueDate,
          moduleCode: modules[j].code,
          moduleName: modules[j].name
        });
      }
    }
  }
  return result;
}
