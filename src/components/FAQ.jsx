import { useState, useEffect, useRef } from 'react';
import { faqsData } from '../data/faqs';
import './FAQ.css';


const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);
  // Track which reveal targets have scrolled into view. Kept in React state
  // (rather than an imperative classList.add) so React owns the full
  // className — otherwise re-rendering an item on open/close would clobber
  // the observer-added 'faq-visible' class and leave the item stuck at
  // opacity: 0.
  const [revealedKeys, setRevealedKeys] = useState(() => new Set());
  const sectionRef = useRef();

  useEffect(() => {
    const targets = sectionRef.current.querySelectorAll('[data-reveal-key]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const { revealKey } = entry.target.dataset;
            setRevealedKeys((prev) => {
              if (prev.has(revealKey)) return prev;
              const next = new Set(prev);
              next.add(revealKey);
              return next;
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const toggleFaq = (index) => setOpenIndex(openIndex === index ? null : index);

  return (
    <section className="section-faq" ref={sectionRef} aria-label="Frequently Asked Questions">
      <div
        className={`faq-header faq-reveal ${revealedKeys.has('header') ? 'faq-visible' : ''}`}
        data-reveal-key="header"
      >
        <h2>Frequently Asked Questions</h2>
      </div>

      <div className="faq-list">
        {faqsData.map((faq, index) => {
          const isOpen = openIndex === index;
          const answerId = `faq-answer-${index}`;
          return (
            <div
              key={index}
              data-reveal-key={index}
              className={`faq-item faq-reveal ${revealedKeys.has(String(index)) ? 'faq-visible' : ''} ${isOpen ? 'open' : ''}`}
              style={{ transitionDelay: `${index * 0.08}s` }}
            >
              <button
                className="faq-question"
                onClick={() => toggleFaq(index)}
                aria-expanded={isOpen}
                aria-controls={answerId}
              >
                <h3>{faq.question}</h3>
                <span className="faq-icon" aria-hidden="true">{isOpen ? '−' : '+'}</span>
              </button>
              <div
                id={answerId}
                className="faq-answer-wrapper"
                role="region"
                aria-label={faq.question}
              >
                <p className="faq-answer">{faq.answer}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FAQ;
