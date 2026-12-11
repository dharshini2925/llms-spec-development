import React from 'react';

export default function Help() {
  return <main className="help-page wrap" id="help">
    <div className="section-label"><span>✳</span> HELP CENTER <span className="label-line" /></div>
    <h1>Need a hand?<br /><span>We're here to help.</span></h1>
    <p className="help-intro">Find your way around Level Up and learn what to expect as the platform comes together.</p>
    <div className="help-layout">
      <section className="help-faq" aria-labelledby="faq-title"><h2 id="faq-title">Frequently asked questions</h2>
        <details><summary>How do I find a course?</summary><p>Explore the <a href="#courses">course catalog</a> on the home page to see the available example courses and levels.</p></details>
        <details><summary>How do I register or enroll?</summary><p>Use the <a href="#registration">registration form</a> to submit your name, email, course choice and location. Paid enrollment is coming soon.</p></details>
        <details><summary>Are the listed prices final?</summary><p>No. Course names, details and prices are examples and are subject to confirmation.</p></details>
        <details><summary>What is External Data?</summary><p>The <a href="#external-data">External Data</a> section displays sample users from JSONPlaceholder. If it fails to load, use the Try again button.</p></details>
      </section>
      <aside className="help-aside"><div className="section-label"><span>✳</span> STILL HAVE QUESTIONS?</div><h2>Let's stay<br /><span>connected.</span></h2><p>Contact details will be shared when the learning platform launches.</p><a className="button primary" href="#contact">Contact information <span aria-hidden="true">↗</span></a></aside>
    </div>
  </main>;
}
