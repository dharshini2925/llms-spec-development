import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { stacks } from './Courses.jsx';

import { registrationApiUrl } from './registrationApi.js';

function AdmissionsChart({ title, counts, emptyMessage }) {
  const highest = counts.reduce((max, entry) => Math.max(max, entry.count), 0);
  return <section className="admissions-chart">
    <h2>{title}</h2>
    {counts.length === 0 ? <p>{emptyMessage}</p> : <ul aria-label={title}>
      {counts.map(({ label, count }) => <li key={label} className={count > 0 && count === highest ? 'admissions-leader' : undefined}>
        <div className="admissions-label">
          <span>{label}{count > 0 && count === highest && <small>Highest admissions</small>}</span>
          <strong>{count.toLocaleString()} {count === 1 ? 'admission' : 'admissions'}</strong>
        </div>
        <div className="admissions-track" aria-hidden="true"><span style={{ width: `${highest ? count / highest * 100 : 0}%` }} /></div>
      </li>)}
    </ul>}
  </section>;
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    axios.get(registrationApiUrl, { signal: controller.signal, timeout: 10000 })
      .then(({ data }) => {
        if (Array.isArray(data?.courses) && Array.isArray(data?.locations)) setSummary(data);
        else setFailed(true);
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);

  return <main className="help-page dashboard wrap" id="dashboard" tabIndex={-1} aria-labelledby="dashboard-title">
    <h1 id="dashboard-title">Admissions <span>dashboard</span></h1>
    {failed && <p role="alert">Couldn’t load admissions. Check that the registration service is running and reopen the dashboard.</p>}
    {!failed && !summary && <p role="status">Loading admissions…</p>}
    {summary && (summary.courses.length ? <div className="admissions-grid">
      <AdmissionsChart title="Admissions by course" counts={stacks.map(label => ({
        label, count: summary.courses.find(course => course.label === label)?.count ?? 0,
      }))} />
      <AdmissionsChart title="Admissions by location" counts={summary.locations} emptyMessage="No locations have been recorded." />
    </div> : <p role="status">No registrations have been saved yet.</p>)}
  </main>;
}
