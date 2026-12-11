import React, { useState } from 'react';
import { stacks, coursesForStack } from './Courses.jsx';
import { useTranslation } from './i18n.js';

export default function CourseMenu({ onSelect }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const close = () => { setOpen(false); setExpanded(null); };
  return <div className="courses-menu" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }} onKeyDown={event => { if (event.key === 'Escape') { close(); event.currentTarget.querySelector('.courses-trigger').focus(); } }}>
    <button className="courses-trigger" type="button" aria-expanded={open} aria-controls="courses-dropdown" onClick={() => open ? close() : setOpen(true)}>{t('Courses')} <span aria-hidden="true">⌄</span></button>
    <div className="courses-dropdown" id="courses-dropdown" hidden={!open}>
      {stacks.map((stack, index) => <div className="course-menu-stack" key={stack} onPointerEnter={event => { if (event.pointerType === 'mouse') setExpanded(stack); }}>
        <button type="button" aria-expanded={expanded === stack} aria-controls={`stack-menu-${index}`} onClick={() => setExpanded(expanded === stack ? null : stack)}>{t(stack)} <span aria-hidden="true">⌄</span></button>
        <div className="course-submenu" id={`stack-menu-${index}`} hidden={expanded !== stack}>
          {coursesForStack(stack).map(course => <a key={course.number} href="#courses" onClick={() => { onSelect(stack, course); close(); if (window.location.hash === '#courses') document.getElementById('courses')?.scrollIntoView(); }}>{t(course.title)}</a>)}
        </div>
      </div>)}
    </div>
  </div>;
}
