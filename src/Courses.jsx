import React from 'react';
import { useTranslation } from './i18n.js';

export const courses = [
  { number: '01', tag: 'FRONTEND', title: 'React Fundamentals', description: 'Build the foundations for modern, interactive web interfaces.', level: 'Beginner', price: '₹2,499', icon: '✳', className: 'react', stacks: ['MERN Stack', 'Full Stack'] },
  { number: '02', tag: 'BACKEND', title: 'Node.js & Express Essentials', description: 'Get to know the tools behind powerful web applications.', level: 'Beginner', price: '₹2,999', icon: '⌘', className: 'node', stacks: ['MEAN Stack', 'MERN Stack', 'Full Stack'] },
  { number: '03', tag: 'FULL STACK', title: 'Full-Stack Web Development', description: 'Bring the front and back end together, one step at a time.', level: 'Intermediate', price: '₹5,999', icon: '◇', className: 'fullstack', stacks: ['MEAN Stack', 'MERN Stack', 'Full Stack'] },
  { number: '04', tag: 'JAVASCRIPT', title: 'JavaScript for Web Developers', description: 'Learn the language that makes the web come to life.', level: 'Beginner', price: '₹1,999', icon: '{ }', className: 'javascript', stacks: ['MEAN Stack', 'MERN Stack', 'Full Stack'] },
  { number: '05', tag: 'FRONTEND', title: 'Angular Fundamentals', description: 'Explore the foundations of building web interfaces with Angular.', level: 'Beginner', price: 'To be confirmed', icon: '△', className: 'react', stacks: ['MEAN Stack', 'Full Stack'] },
];
export const stacks = ['MEAN Stack', 'MERN Stack', 'Full Stack'];
const descriptions = {
  'MEAN Stack': 'Explore full-stack JavaScript development using MongoDB, Express, Angular and Node.js.',
  'MERN Stack': 'Explore full-stack JavaScript development using MongoDB, Express, React and Node.js.',
  'Full Stack': 'Explore the frontend and backend skills used to build complete web applications.',
};
export const coursesForStack = stack => courses.filter(course => course.stacks.includes(stack));

export default function Courses({ stack, setStack, selectedCourse }) {
  const { t } = useTranslation();
  return <section className="courses-section wrap" id="courses">
    <div className="section-heading"><div><div className="section-label"><span>✳</span> {t('THE COURSE CATALOG')} <span className="label-line" /></div><h2>{t('Find your')} <span>{t('next thing.')}</span></h2><p>{t('Choose a stack to explore its example courses.')}</p></div><span className="catalog-count">{t('[ EXPLORE ]')} <span> / </span> {t('THE CATALOG')}</span></div>
    <div className="stack-options" role="group" aria-label={t('Choose a course stack')}>{stacks.map(option => <button type="button" key={option} aria-pressed={stack === option} onClick={() => setStack(option)}>{t(option)}</button>)}</div>
    {selectedCourse && <div className="selected-course" aria-live="polite"><span className="section-label">{t('SELECTED COURSE')} / {t(stack)}</span><h3>{t(selectedCourse.title)}</h3><p>{t(selectedCourse.description)}</p></div>}
    <h3 className="stack-heading">{t('{{stack}} courses', { stack: t(stack) })}</h3><p className="stack-description">{t(descriptions[stack])}</p>
    <div className="course-grid">{coursesForStack(stack).map(course => <article className="course-card" key={course.number}>
      <div className={`course-visual ${course.className}`}><div className="visual-grid" /><span className="course-tag">{t(course.tag)}</span><span className="visual-number">{course.number} / 05</span><span className="course-symbol">{course.icon}</span><span className="visual-caption">LEVEL UP / {t('LEARNING CLUB')}</span></div>
      <div className="course-content"><div className="course-meta"><span><span className="mini-dot" /> {t(course.level)}</span><span>{t('SELF-PACED')}</span></div><h3>{t(course.title)}</h3><p>{t(course.description)}</p><div className="course-footer"><div><small>{t('EXAMPLE PRICE')}</small><strong>{t(course.price)}</strong></div><a href="#registration" aria-label={t('Learn about registration for {{course}}', { course: t(course.title) })}><span aria-hidden="true">↗</span></a></div></div>
    </article>)}</div>
    <p className="price-note">{t('* Course details and prices are illustrative and subject to confirmation.')}</p>
  </section>;
}
