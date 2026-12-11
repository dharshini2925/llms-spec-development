import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import ExternalData from './ExternalData.jsx';
import Help from './Help.jsx';
import Courses from './Courses.jsx';
import CourseMenu from './CourseMenu.jsx';
import HeaderSlider from './HeaderSlider.jsx';
import Registration from './Registration.jsx';
import Dashboard from './Dashboard.jsx';
import PdfChat from './PdfChat.jsx';
import { AccountDashboard, SignIn, SignUp } from './Accounts.jsx';
import { selectLanguage, useTranslation } from './i18n.js';
import { languageOptions } from './homeTranslations.js';

const secondaryPages = ['#help', '#dashboard', '#signin', '#signup', '#my-dashboard'];
const tickerMessages = ['STAY CURIOUS', 'KEEP BUILDING', 'NEVER STOP LEARNING'];

function Arrow({ diagonal = false }) { return <span aria-hidden="true">{diagonal ? '↗' : '→'}</span>; }

function App() {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage;
  const [hash, setHash] = useState(window.location.hash);
  const [signedUp, setSignedUp] = useState(false);
  const [stack, setStack] = useState('MEAN Stack');
  const [selectedCourse, setSelectedCourse] = useState(null);
  useEffect(() => {
    const navigate = () => setHash(window.location.hash);
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  useEffect(() => {
    if (['#dashboard', '#signin', '#signup', '#my-dashboard'].includes(hash)) {
      document.getElementById(hash.slice(1))?.focus({ preventScroll: true });
    }
    if (hash && hash !== '#help') document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
  const isHome = !secondaryPages.includes(hash);
  useEffect(() => {
    document.documentElement.lang = isHome ? locale : 'en';
    document.title = t("Level Up — Learn what's next");
  }, [locale, isHome, t]);
  const isHelp = hash === '#help';
  return <>
    <div className="page-shell" id="home">
      <header className="header wrap" lang={locale}>
        <a className="brand" href="#home" aria-label={t('Level Up home')}><span className="brand-mark">✳</span><span>LEVEL<span className="brand-accent">UP</span><small>{t('LEARNING CLUB')}</small></span></a>
        <nav aria-label={t('Main navigation')}><a className="active" href="#home">{t('Home')}</a><CourseMenu onSelect={(nextStack, course) => { setStack(nextStack); setSelectedCourse(course); }} /><a href="#registration">{t('Registration')}</a><a href="#external-data">{t('External Data')}</a><a href="#contact">{t('Contact Us')}</a><a href="#help">{t('Help')}</a></nav>
        <div className="account-nav">
          <a href="#my-dashboard">{t('My dashboard')}</a>
          <div className="account-auth">
            <select className="language-select" aria-label={t('Language')} value={locale} onChange={event => selectLanguage(event.target.value)}>
              {languageOptions.map(({ code, label }) => <option key={code} value={code} lang={code}>{label}</option>)}
            </select>
            <a className="account-signin" href="#signin">{t('Sign In')}</a>
          </div>
        </div>
      </header>

      {isHelp ? <Help /> :
        hash === '#dashboard' ? <Dashboard /> :
        hash === '#signin' ? <SignIn signedUp={signedUp} /> :
        hash === '#signup' ? <SignUp onCreated={role => { setSignedUp(role); window.location.hash = '#signin'; }} /> :
        hash === '#my-dashboard' ? <AccountDashboard /> : <main>
        <section className="hero wrap" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow"><span className="status-dot" /> {t('YOUR NEXT CHAPTER STARTS HERE')} <span className="eyebrow-line" /></div>
            <h1 id="hero-title">{t('Learn more.')}<br /><span>{t('Go further')}<span className="period">{t('.')}</span></span></h1>
            <p>{t("Big ideas start with new skills. Explore practical courses designed to help you build, grow, and create what's next.")}</p>
            <div className="hero-actions"><a className="button primary" href="#courses">{t('Explore courses')} <Arrow diagonal /></a><a className="button secondary" href="#about"><span className="play">▶</span> {t('How it works')}</a></div>
            <div className="hero-note"><span className="note-icon">✳</span><span>{t('LEARN AT YOUR PACE')} <b> / </b> {t('BUILD FOR YOUR FUTURE')}</span></div>
          </div>
          <HeaderSlider />
        </section>
        <div className="ticker" aria-hidden="true"><div>{[...tickerMessages, ...tickerMessages].map((message, index) => <React.Fragment key={`${message}-${index}`}>{t(message)} <span>✳</span> </React.Fragment>)}</div></div>
        <Courses stack={stack} setStack={nextStack => { setStack(nextStack); setSelectedCourse(null); }} selectedCourse={selectedCourse} />
        <section className="about wrap" id="about"><div><div className="section-label"><span>✳</span> {t('LEARNING, YOUR WAY')}</div><h2>{t('Curiosity looks')}<br /><span>{t('good on you.')}</span></h2></div><div className="about-copy"><p>{t('Pick a topic that sparks your interest and make room for what comes next. Good things happen when you keep learning.')}</p><a href="#courses">{t('Find your course')} <Arrow diagonal /></a></div><div className="about-star" aria-hidden="true">✳</div></section>
        <section className="bottom-grid wrap"><Registration /><div className="info-card contact-card" id="contact"><span className="section-label"><span>✳</span> {t('SAY HELLO')}</span><h2>{t('Questions?')}<br /><span>{t("We're listening.")}</span></h2><p>{t('Contact details will be shared when the learning platform launches.')}</p><a href="#home">{t('Back to top')} ↑</a></div></section>
        <ExternalData />
      </main>}
      <footer className="footer wrap" lang={locale}><a className="brand" href="#home"><span className="brand-mark">✳</span><span>LEVEL<span className="brand-accent">UP</span><small>{t('LEARNING CLUB')}</small></span></a><span>{t('MADE FOR CURIOUS MINDS.')} © {new Date().getFullYear()} LEVEL UP.</span><div className="footer-links"><a href="#courses">{t('KEEP LEARNING')} ↗</a><a href="#dashboard" aria-current={hash === '#dashboard' ? 'page' : undefined}>{t('Dashboard')}</a></div></footer>
    </div>
    <PdfChat />
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
