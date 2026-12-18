import { useState } from "react";
import { FAQCard } from "../components/FAQCard";
import { faqs } from "../data/mockData.js";

export default function Help() {
  const [openHelp, setOpenHelp] = useState(-1);

  const handleActiveCardHelp = (index) => {
    setOpenHelp((current) => (current === index ? -1 : index));
  };

  return (
    <main className="page-shell help-page">
      <header className="page-heading">
        <p className="eyebrow">We are here to help</p>
        <h1>Help &amp; support</h1>
        <p>Answers to common questions about this local demo.</p>
      </header>
      <section aria-labelledby="faq-heading">
        <h2 className="menu-heading" id="faq-heading">Frequently asked questions</h2>
        <div className="faq-list">
          {faqs.map((item, index) => (
            <FAQCard
              item={item}
              key={item.id}
              openHelp={openHelp}
              handleActiveCardHelp={handleActiveCardHelp}
              id={index}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
