import React, { useState } from 'react';
import { courses } from './Courses.jsx';
import { useTranslation } from './i18n.js';

const slides = courses.slice(0, 4);
export const nextSlide = (index, direction) => (index + direction + slides.length) % slides.length;

export default function HeaderSlider() {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  return <section className="header-slider" aria-roledescription={t('carousel')} aria-label={t('Featured courses')}>
    <div className="slider-top"><span>{t('FEATURED COURSES')}</span><span>{String(index + 1).padStart(2, '0')} / 04</span></div>
    <div className="slide-content" aria-live="polite" aria-atomic="true">
      <div className="slide-image"><svg viewBox="0 0 240 160" role="img" aria-label={t('{{course}} illustration', { course: t(slide.title) })}><rect x="20" y="20" width="200" height="120" rx="32" fill="#20291a" stroke="#718a38" /><path d="M20 56h200M68 20v120M172 20v120" fill="none" stroke="#526139" /><circle cx="120" cy="80" r="48" fill="#ccff00" /><text x="120" y="96" textAnchor="middle" fontSize="56" fontFamily="Space Grotesk, sans-serif" fontWeight="700" fill="#161c0e">{slide.icon}</text></svg></div>
      <div className="slide-copy"><span className="slide-label">{t(slide.tag)} / {t(slide.level)}</span><h2>{t(slide.title)}</h2><p>{t(slide.description)}</p></div>
    </div>
    <div className="slider-controls"><div><button type="button" aria-label={t('Previous slide')} onClick={() => setIndex(current => nextSlide(current, -1))}>←</button><button type="button" aria-label={t('Next slide')} onClick={() => setIndex(current => nextSlide(current, 1))}>→</button></div><span>{t('COURSE {{current}} OF {{total}}', { current: index + 1, total: slides.length })}</span></div>
  </section>;
}
