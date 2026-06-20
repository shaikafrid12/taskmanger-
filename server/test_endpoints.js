const PORT = process.env.PORT || 5000;
const BASE_URL = `http://127.0.0.1:${PORT}/api`;

const testUser = {
  name: 'Automated Tester',
  email: `test_tester_${Date.now()}@example.com`,
  password: 'password123',
  role: 'admin',
};

let token = '';
let testTaskId = '';

const logResult = (scenario, isSuccess, details = '') => {
  const symbol = isSuccess ? '✅' : '❌';
  const status = isSuccess ? 'PASSED' : 'FAILED';
  console.log(`${symbol} [${scenario}] ${status} ${details ? `- ${details}` : ''}`);
};

const runTests = async () => {
  console.log('🚀 Launching Programmatic End-to-End API Test Suite...');
  console.log(`📡 Targeting Backend Server at: ${BASE_URL}\n`);

  // SCENARIO 1: User Registration
  try {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser),
    });
    const data = await res.json();
    
    if (res.ok && data.token) {
      token = data.token;
      logResult('SCENARIO 1: POST /auth/register (User Registration)', true, `Registered: ${data.email}`);
    } else {
      logResult('SCENARIO 1: POST /auth/register (User Registration)', false, data.message || 'No token returned');
    }
  } catch (err) {
    logResult('SCENARIO 1: POST /auth/register (User Registration)', false, err.message);
  }

  // SCENARIO 2: User Login
  try {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testUser.email, password: testUser.password }),
    });
    const data = await res.json();
    
    if (res.ok && data.token) {
      logResult('SCENARIO 2: POST /auth/login (User Login)', true, 'Token successfully verified');
    } else {
      logResult('SCENARIO 2: POST /auth/login (User Login)', false, data.message);
    }
  } catch (err) {
    logResult('SCENARIO 2: POST /auth/login (User Login)', false, err.message);
  }

  // SCENARIO 3: Get Logged In User Profile
  try {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      method: 'GET',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
    const data = await res.json();
    
    if (res.ok && data.email === testUser.email) {
      logResult('SCENARIO 3: GET /auth/me (Profile Verification)', true, `Verified Session Owner: ${data.name}`);
    } else {
      logResult('SCENARIO 3: GET /auth/me (Profile Verification)', false, data.message);
    }
  } catch (err) {
    logResult('SCENARIO 3: GET /auth/me (Profile Verification)', false, err.message);
  }

  // SCENARIO 4: Create Task
  try {
    const newTask = {
      title: 'Automated Test Task Object',
      description: 'Verifies programmatic CRUD capability',
      priority: 'high',
      dueDate: new Date(Date.now() + 86400000).toISOString(),
      tag: 'Feature',
    };
    
    const res = await fetch(`${BASE_URL}/tasks`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(newTask),
    });
    const data = await res.json();
    
    if (res.ok && data._id) {
      testTaskId = data._id;
      logResult('SCENARIO 4: POST /tasks (Create Task)', true, `Created Task ID: ${testTaskId}`);
    } else {
      logResult('SCENARIO 4: POST /tasks (Create Task)', false, data.message);
    }
  } catch (err) {
    logResult('SCENARIO 4: POST /tasks (Create Task)', false, err.message);
  }

  // SCENARIO 5: Get Tasks List (with tag filter)
  try {
    const res = await fetch(`${BASE_URL}/tasks?tag=Feature`, {
      method: 'GET',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
    const data = await res.json();
    
    if (res.ok && Array.isArray(data) && data.length > 0) {
      logResult('SCENARIO 5: GET /tasks (Query & Tag Filter Check)', true, `Retrieved ${data.length} tasks matching tag: Feature`);
    } else {
      logResult('SCENARIO 5: GET /tasks (Query & Tag Filter Check)', false, 'No tasks returned or invalid response');
    }
  } catch (err) {
    logResult('SCENARIO 5: GET /tasks (Query & Tag Filter Check)', false, err.message);
  }

  // SCENARIO 6: Update Task Status (Drag & Drop Mock)
  try {
    const res = await fetch(`${BASE_URL}/tasks/${testTaskId}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ status: 'in_progress', priority: 'medium' }),
    });
    const data = await res.json();
    
    if (res.ok && data.status === 'in_progress') {
      logResult('SCENARIO 6: PUT /tasks/:id (Drag & Status Modification)', true, `Updated status to: ${data.status}`);
    } else {
      logResult('SCENARIO 6: PUT /tasks/:id (Drag & Status Modification)', false, data.message);
    }
  } catch (err) {
    logResult('SCENARIO 6: PUT /tasks/:id (Drag & Status Modification)', false, err.message);
  }

  // SCENARIO 7: Soft-Delete Task (Trash Bin)
  try {
    const res = await fetch(`${BASE_URL}/tasks/${testTaskId}/trash`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
    const data = await res.json();
    
    if (res.ok && data.id === testTaskId) {
      logResult('SCENARIO 7: PUT /tasks/:id/trash (Soft-Delete Task)', true, 'Task successfully soft-deleted into Trash Bin.');
    } else {
      logResult('SCENARIO 7: PUT /tasks/:id/trash (Soft-Delete Task)', false, data.message);
    }
  } catch (err) {
    logResult('SCENARIO 7: PUT /tasks/:id/trash (Soft-Delete Task)', false, err.message);
  }

  // SCENARIO 8: Restore Trashed Task
  try {
    const res = await fetch(`${BASE_URL}/tasks/${testTaskId}/restore`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
    const data = await res.json();
    
    if (res.ok && data._id === testTaskId) {
      logResult('SCENARIO 8: PUT /tasks/:id/restore (Restore Task)', true, 'Task successfully restored back to active board.');
    } else {
      logResult('SCENARIO 8: PUT /tasks/:id/restore (Restore Task)', false, data.message);
    }
  } catch (err) {
    logResult('SCENARIO 8: PUT /tasks/:id/restore (Restore Task)', false, err.message);
  }

  // SCENARIO 9: Delete Task Permanently
  try {
    const res = await fetch(`${BASE_URL}/tasks/${testTaskId}/permanent`, {
      method: 'DELETE',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
    const data = await res.json();
    
    if (res.ok && data.id === testTaskId) {
      logResult('SCENARIO 9: DELETE /tasks/:id/permanent (Delete Permanently)', true, 'Task permanently purged from the database.');
    } else {
      logResult('SCENARIO 9: DELETE /tasks/:id/permanent (Delete Permanently)', false, data.message);
    }
  } catch (err) {
    logResult('SCENARIO 9: DELETE /tasks/:id/permanent (Delete Permanently)', false, err.message);
  }

  console.log('\n🌟 Programmatic Test Suite Check Completed!');
};

runTests();
