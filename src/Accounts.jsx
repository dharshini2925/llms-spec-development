import React, { useEffect, useState } from 'react';

const api = '/api/accounts';
const labels = { student: 'Student', faculty: 'Faculty', admin: 'Admin' };

async function request(path, payload, signal) {
  let response;
  try {
    response = await fetch(api + path, {
      signal,
      ...(payload === undefined ? {} : {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-LMS-Request': '1' },
        body: JSON.stringify(payload),
      }),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error('Could not reach the account service. Try again shortly.', { cause: error });
  }
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw Object.assign(new Error(data?.message || 'The request could not be completed.'), { status: response.status });
  }
  if ([201, 202, 204].includes(response.status)) return;
  if (!response.headers.get('Content-Type')?.includes('application/json')) {
    throw new Error('The account API is unavailable on this address. Restart the local website to load its API configuration.');
  }
  return response.json().catch(() => { throw new Error('The account service returned an invalid response. Try again shortly.'); });
}

function ActionForm({ label, onSubmit, children, success }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    setBusy(true);
    setMessage(null);
    try {
      await onSubmit(Object.fromEntries(new FormData(form)));
      form.reset();
      if (success) setMessage({ text: success });
    } catch (error) {
      setMessage({ failed: true, text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return <form className="registration-form" onSubmit={submit}>
    <fieldset disabled={busy}>
      {children}
      <button type="submit" className="button primary">{busy ? 'Please wait…' : label}</button>
    </fieldset>
    {message && <p role={message.failed ? 'alert' : 'status'}>{message.text}</p>}
  </form>;
}

function CoursesField({ courses }) {
  return <label>Course<select name="course" required defaultValue="">
    <option value="" disabled>Choose a course</option>
    {courses.map(course => <option key={course}>{course}</option>)}
  </select></label>;
}

function RoleField({ roles, publicSignup }) {
  return <>
    <label>User type<select name="role" defaultValue={roles[0]} aria-describedby={publicSignup ? 'signup-role-help' : undefined}>
      {roles.map(role => <option key={role} value={role}>{labels[role]}</option>)}
    </select></label>
    {publicSignup && <p id="signup-role-help">Faculty and Admin requests require administrator approval before you can sign in.</p>}
  </>;
}

function AccountFields({ roles, courses, publicSignup }) {
  return <>
    <label>Name<input name="name" autoComplete="name" required maxLength={120} /></label>
    <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
    <label>Password<input name="password" type="password" required minLength={12} maxLength={128} autoComplete="new-password" /></label>
    <RoleField roles={roles} publicSignup={publicSignup} />
    <CoursesField courses={courses} />
    <label>Remarks (optional)<textarea name="remarks" maxLength={1000} rows={3} /></label>
  </>;
}

export function SignIn({ signedUp }) {
  return <main id="signin" className="help-page wrap" tabIndex={-1}>
    <div className="info-card account-panel">
      <h1>Sign in</h1>
      {signedUp && <p role="status">{signedUp === 'student' ? 'Account created. Sign in to continue.' : 'Request submitted. You can sign in after an administrator approves it.'}</p>}
      <ActionForm label="Sign in" onSubmit={async data => { await request('/signin', data); window.location.hash = '#my-dashboard'; }}>
        <label>Email<input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required maxLength={128} /></label>
        <RoleField roles={['student', 'faculty', 'admin']} />
      </ActionForm>
      <p className="account-switch">New user? <a href="#signup">Sign up</a></p>
    </div>
  </main>;
}

export function SignUp({ onCreated }) {
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    request('/catalog', undefined, controller.signal).then(setCourses)
      .catch(error => { if (!controller.signal.aborted) setError(error.message); });
    return () => controller.abort();
  }, []);

  return <main id="signup" className="help-page wrap" tabIndex={-1}>
    <div className="info-card account-panel">
      <h1>Sign up</h1>
      {error ? <p role="alert">{error}</p> : !courses ? <p role="status">Loading courses…</p> :
        <ActionForm label="Sign up" onSubmit={async data => { await request('/signup', data); onCreated(data.role); }}>
          <AccountFields roles={Object.keys(labels)} courses={courses} publicSignup />
        </ActionForm>}
      <p className="account-switch">Already registered? <a href="#signin">Sign in</a></p>
    </div>
  </main>;
}

export function AccountDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    request('/dashboard', undefined, controller.signal).then(setDashboard)
      .catch(error => { if (!controller.signal.aborted) setError(error); });
    return () => controller.abort();
  }, []);

  async function change(path, payload) {
    try {
      await request(path, payload);
    } catch (error) {
      if (error.status === 401) setError(error);
      throw error;
    }
    try {
      setDashboard(await request('/dashboard'));
    } catch {
      throw new Error('Saved successfully. Reopen the dashboard to refresh the data.');
    }
  }

  const role = dashboard?.account.role;
  return <main id="my-dashboard" className="help-page wrap" tabIndex={-1}>
    <h1>{role && !error ? labels[role] + ' dashboard' : 'My dashboard'}</h1>
    {error ? <p role="alert">{error.message} {error.status === 401 && <a className="account-link" href="#signin">Sign in</a>}</p> :
      !dashboard ? <p role="status">Loading dashboard…</p> : <>
        <div className="account-toolbar">
          <div><strong>{dashboard.account.name}</strong><p>{dashboard.account.email}</p>{dashboard.account.remarks && <p>{dashboard.account.remarks}</p>}</div>
          <ActionForm label="Sign out" onSubmit={async () => { await request('/signout', {}); window.location.hash = '#signin'; }} />
        </div>
        <div className="admissions-grid">
          {role === 'admin' && <section className="info-card">
            <h2>Pending account requests</h2>
            {dashboard.requests?.length ? <>
              <p>Verify the requester’s identity and role before approving access.</p>
              {dashboard.requests.map(pending => <article className="assignment" key={pending.id}>
                <h3>{pending.name}</h3>
                <p>{pending.email}</p>
                <p>{labels[pending.role]} · {pending.course}</p>
                {pending.remarks && <p>{pending.remarks}</p>}
                <div className="account-toolbar">
                  <ActionForm label="Approve request" onSubmit={() => change(`/requests/${pending.id}/approve`, {})} />
                  <ActionForm label="Decline request" onSubmit={() => change(`/requests/${pending.id}/decline`, {})} />
                </div>
              </article>)}
            </> : <p>No pending requests.</p>}
          </section>}
          {role !== 'admin' && <section className="info-card">
            <h2>{role === 'faculty' ? 'Lecture courses' : 'My courses'}</h2>
            {dashboard.courses.length ? <ul>{dashboard.courses.map(course => <li key={course}>{course}</li>)}</ul> : <p>No courses yet.</p>}
            {role === 'student' && <ActionForm label="Add course" success="Course added." onSubmit={data => change('/courses', data)}>
              <CoursesField courses={dashboard.catalog.filter(course => !dashboard.courses.includes(course))} />
            </ActionForm>}
          </section>}
          {role === 'student' && <section className="info-card">
            <h2>Assignments</h2>
            {dashboard.assignments.length ? dashboard.assignments.map(assignment => <article key={assignment.id} className="assignment">
              <h3>{assignment.title}</h3><p>{assignment.course}</p><p>{assignment.instructions}</p>
            </article>) : <p>No assignments for your courses yet.</p>}
          </section>}
          {role !== 'student' && <section className="info-card">
            <h2>{role === 'admin' ? 'Add an account' : 'Add a student'}</h2>
            <ActionForm label="Add account" success="Account added." onSubmit={data => change('/users', data)}>
              <AccountFields roles={role === 'admin' ? ['student', 'faculty', 'admin'] : ['student']} courses={dashboard.catalog} />
            </ActionForm>
          </section>}
          {role === 'faculty' && <>
            <section className="info-card"><h2>Assign a course</h2>
              {dashboard.students.length ? <ActionForm label="Assign course" success="Course assigned." onSubmit={data => change('/placements', data)}>
                <label>Student<select name="studentId" required defaultValue="">
                  <option value="" disabled>Choose a student</option>
                  {dashboard.students.map(student => <option key={student.id} value={student.id}>{student.name} ({student.email})</option>)}
                </select></label>
                <CoursesField courses={dashboard.catalog} />
              </ActionForm> : <p>Add a student to assign a course.</p>}
            </section>
            <section className="info-card"><h2>Add an assignment</h2>
              {dashboard.courses.length ? <ActionForm label="Add assignment" success="Assignment added." onSubmit={data => change('/assignments', data)}>
                <CoursesField courses={dashboard.courses} />
                <label>Title<input name="title" required maxLength={120} /></label>
                <label>Instructions<textarea name="instructions" required maxLength={2000} rows={3} /></label>
              </ActionForm> : <p>Assign a course to a student first.</p>}
            </section>
          </>}
          {role === 'admin' && <section className="info-card"><h2>Add a course</h2>
            <ActionForm label="Add course" success="Course added." onSubmit={data => change('/catalog', data)}>
              <label>Course name<input name="course" required maxLength={120} /></label>
            </ActionForm>
          </section>}
        </div>
      </>}
  </main>;
}
