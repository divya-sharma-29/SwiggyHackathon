import { ChevronDown, ChevronUp } from "lucide-react";

export function FAQCard({ item, id, openHelp, handleActiveCardHelp }) {
  const isOpen = openHelp === id;
  const answerId = `faq-answer-${item.id}`;

  return (
    <article className="faq-item">
      <button
        className="faq-question"
        type="button"
        aria-expanded={isOpen}
        aria-controls={answerId}
        onClick={() => handleActiveCardHelp(id)}
      >
        <span>{item.title}</span>
        {isOpen ? (
          <ChevronUp size={18} aria-hidden="true" />
        ) : (
          <ChevronDown size={18} aria-hidden="true" />
        )}
      </button>
      {isOpen && (
        <p className="faq-answer" id={answerId}>
          {item.description}
        </p>
      )}
    </article>
  );
}
