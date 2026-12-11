import React, { useEffect, useState } from 'react';
import { fetchUsers } from './users.js';
import { useTranslation } from './i18n.js';

const columns = [
  ['Name', user => user.name],
  ['Username', user => user.username],
  ['Email', user => user.email],
  ['City', user => user.address.city],
  ['Company', user => user.company.name],
];

export default function ExternalData() {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    fetchUsers(controller.signal).then(data => {
      setUsers(data);
      setStatus('success');
    }).catch(() => {
      if (!controller.signal.aborted) setStatus('error');
    });
    return () => controller.abort();
  }, [attempt]);

  return <section className="external-data wrap" id="external-data" aria-labelledby="external-title">
    <div className="section-heading"><div><div className="section-label"><span>✳</span> {t('EXTERNAL DATA')} <span className="label-line" /></div><h2 id="external-title">{t('Meet the')} <span>{t('users.')}</span></h2><p>{t('Sample user data from JSONPlaceholder.')}</p></div><span className="catalog-count">{t('[ LIVE DATA ]')} <span> / </span> {t('USER DIRECTORY')}</span></div>
    <div className="data-panel">
      {status === 'loading' && <p className="data-message" role="status">{t('Loading users…')}</p>}
      {status === 'error' && <div className="data-message" role="alert">{t('Could not load users.')} <button type="button" onClick={() => setAttempt(value => value + 1)}>{t('Try again')} ↗</button></div>}
      {status === 'success' && (users.length === 0 ? <p className="data-message">{t('No users found.')}</p> : <table className="users-table">
        <caption className="sr-only">{t('Sample users from JSONPlaceholder')}</caption>
        <thead><tr>{columns.map(([label]) => <th key={label} scope="col">{t(label)}</th>)}</tr></thead>
        <tbody>{users.map(user => <tr key={user.id}>{columns.map(([label, value]) => <td key={label} data-label={t(label)}>{value(user)}</td>)}</tr>)}</tbody>
      </table>)}
    </div>
  </section>;
}
