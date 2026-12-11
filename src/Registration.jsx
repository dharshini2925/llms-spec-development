import React, { useState } from 'react';
import axios from 'axios';
import { stacks } from './Courses.jsx';

import { registrationApiUrl } from './registrationApi.js';
import { useTranslation } from './i18n.js';

export default function Registration() {
  const { t } = useTranslation();
  const [status, setStatus] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (status === 'pending') return;

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    data.name = data.name.trim();
    data.location = data.location.trim();
    if (!data.name || !data.location) {
      setStatus('invalid');
      form.elements.namedItem(data.name ? 'location' : 'name').focus();
      return;
    }

    setStatus('pending');
    try {
      await axios.post(registrationApiUrl, data, { timeout: 10000 });
      form.reset();
      setStatus('saved');
    } catch (error) {
      setStatus(error.response?.status === 400 ? 'invalid' : 'unavailable');
    }
  }

  return <section className="info-card" id="registration" aria-labelledby="registration-title">
    <h2 id="registration-title"><span>{t('Course registration')}</span></h2>
    <form className="registration-form" onSubmit={submit}>
      <fieldset disabled={status === 'pending'}>
        <label>{t('Name')}<input name="name" autoComplete="name" required maxLength={120} /></label>
        <label>{t('Email')}<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
        <label>{t('Course')}<select name="course" defaultValue="" required>
          <option value="" disabled>{t('Choose a course')}</option>
          {stacks.map(stack => <option key={stack} value={stack}>{t(stack)}</option>)}
        </select></label>
        <label>{t('Location')}<input name="location" required maxLength={120} /></label>
        <button className="button primary" type="submit">{t(status === 'pending' ? 'Registering…' : 'Register')}</button>
      </fieldset>
      <p role="status">{status === 'saved' && t('Your registration was saved.')}</p>
      {status === 'invalid' && <p role="alert">{t('Enter your name, a valid email address and your location, and choose a course.')}</p>}
      {status === 'unavailable' && <p role="alert">{t('We couldn’t confirm your registration. Check that the registration service is running before trying again.')}</p>}
    </form>
  </section>;
}
