import { useState } from "react";
import { ChevronDown, Mail, MessageSquareText } from "lucide-react";
import { faqs } from "../content";
import { Reveal } from "./MotionPrimitives";

function FaqItem({ item, open, onToggle }) {
  return (
    <div className="faq-item" data-open={open}>
      <h3>
        <button type="button" aria-expanded={open} onClick={onToggle}>
          <span>{item.question}</span>
          <span className="faq-chevron">
            <ChevronDown aria-hidden="true" />
          </span>
        </button>
      </h3>
      <div className="faq-answer-wrap">
        <div>
          <p>{item.answer}</p>
        </div>
      </div>
    </div>
  );
}

export function FaqStories() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="faq-section section-pad" id="faq" aria-labelledby="faq-title">
      <Reveal className="section-heading faq-heading">
        <span className="section-kicker">
          <MessageSquareText aria-hidden="true" />
          Clear answers
        </span>
        <h2 id="faq-title">Questions are part of the search.</h2>
        <p>
          What the founding waitlist means today, what is planned, and where
          supported workflows set the boundary.
        </p>
      </Reveal>

      <div className="faq-layout">
        <Reveal className="faq-list">
          {faqs.map((item, index) => (
            <FaqItem
              key={item.question}
              item={item}
              open={openIndex === index}
              onToggle={() => setOpenIndex((current) => (current === index ? -1 : index))}
            />
          ))}
        </Reveal>

        <Reveal className="support-panel" delay={80}>
          <div className="support-icon">
            <Mail aria-hidden="true" />
            <span className="live-dot" aria-hidden="true" />
          </div>
          <h3>Still mapping it out?</h3>
          <p>
            Join the waitlist now. The one-minute survey after confirmation
            helps decide who receives the first access waves.
          </p>
          <a className="button button-primary" href="#early-access">
            Join the founding waitlist
          </a>
        </Reveal>
      </div>

      <Reveal className="stories-wrap">
        <div className="testimonial-shell launch-sequence">
          <span className="testimonial-label">Launch sequence</span>
          <blockquote>
            Private soft launch begins August 14. The public campaign begins
            September 1 after manual review of the funnel and early signals.
          </blockquote>
          <div className="testimonial-footer">
            <strong>Controlled waves, no automatic production promotion.</strong>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
