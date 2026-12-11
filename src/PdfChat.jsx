import React, { useEffect, useRef, useState } from 'react';
import './pdfChat.css';
import { useTranslation } from './i18n.js';

const notFound = 'Answer not found in the provided document.';

export default function PdfChat() {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  const launcher = useRef(null);
  const field = useRef(null);
  const transcript = useRef(null);
  const requesting = useRef(false);

  useEffect(() => {
    if (open) field.current?.focus();
  }, [open]);

  useEffect(() => {
    if (open && transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [open, messages, pending]);

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }

  async function submit(event) {
    event.preventDefault();
    if (requesting.current) return;
    const text = question.trim();
    if (!text) {
      setError('Enter a question about the LMS project.');
      field.current?.focus();
      return;
    }

    requesting.current = true;
    setError('');
    setPending(text);
    try {
      const previousQuestion = messages.findLast(message => message.pages.length > 0)?.question;
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text, previousQuestion }),
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw new Error('Chat request failed');
      const { answer, pages } = await response.json();
      if (typeof answer !== 'string' || !Array.isArray(pages)) throw new Error('Invalid chat response');
      setMessages(previous => [...previous, { question: text, answer, pages }]);
      setQuestion('');
    } catch {
      setError('The chatbot could not answer right now. Your question is still here. Try sending it again.');
    } finally {
      requesting.current = false;
      setPending('');
    }
  }

  return <div className="pdf-chat" lang={i18n.resolvedLanguage}>
    <button ref={launcher} className="button primary pdf-chat-toggle" type="button" aria-expanded={open}
      aria-controls="pdf-chat-panel" onClick={() => open ? close() : setOpen(true)}>
      {t(open ? 'Close PDF chat' : 'Ask the LMS PDF')}
    </button>
    <section id="pdf-chat-panel" className="pdf-chat-panel" aria-labelledby="pdf-chat-title" hidden={!open}
      onKeyDown={event => { if (event.key === 'Escape') close(); }}>
      <div className="pdf-chat-heading">
        <h2 id="pdf-chat-title">{t('Ask the LMS PDF')}</h2>
        <button type="button" className="pdf-chat-close" aria-label={t('Close PDF chat')} onClick={close}>×</button>
      </div>
      <p className="pdf-chat-intro">{t('Ask about the project requirements in LMSPrd.pdf.')}</p>
      <div ref={transcript} className="pdf-chat-log" role="log" aria-label={t('PDF chat conversation')} tabIndex="0">
        {messages.map((message, index) => <div className="pdf-chat-turn" key={index}>
          <p className="pdf-chat-question"><strong>{t('You')}</strong>{message.question}</p>
          <div className="pdf-chat-answer">
            <strong>{t('LMS PDF')}</strong>
            {message.answer === notFound ? <p>{t(notFound)}</p> : <p lang="en">{message.answer}</p>}
            {message.pages.length > 0 && <small>LMSPrd.pdf · {t(message.pages.length === 1 ? 'Page' : 'Pages')} {message.pages.join(', ')}</small>}
          </div>
        </div>)}
        {pending && <p className="pdf-chat-question"><strong>{t('You')}</strong>{pending}</p>}
      </div>
      <form className="pdf-chat-form" onSubmit={submit}>
        <p className="pdf-chat-status" role="status">{pending && t('Searching the document…')}</p>
        <label htmlFor="pdf-chat-question">{t('Your question')}</label>
        <div className="pdf-chat-controls">
          <input ref={field} id="pdf-chat-question" value={question} maxLength={500} readOnly={Boolean(pending)}
            onChange={event => { setQuestion(event.target.value); setError(''); }} />
          <button className="button primary" type="submit" aria-disabled={Boolean(pending)}>{t('Send')}</button>
        </div>
        {error && <p className="pdf-chat-error" role="alert">{t(error)}</p>}
      </form>
    </section>
  </div>;
}
