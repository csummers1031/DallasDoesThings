import JsonLd from "./JsonLd";
import { faqJsonLd, type Faq } from "@/lib/seo";

/** Visible FAQ section with matching FAQPage JSON-LD. */
export default function FaqSection({
  faqs,
  heading = "Frequently asked questions",
}: {
  faqs: Faq[];
  heading?: string;
}) {
  if (faqs.length === 0) return null;
  return (
    <section aria-labelledby="faq-heading" className="mt-12">
      <JsonLd data={faqJsonLd(faqs)} />
      <h2 id="faq-heading" className="text-xl font-bold text-zinc-100">
        {heading}
      </h2>
      <dl className="mt-4 divide-y divide-surface-edge border-y border-surface-edge">
        {faqs.map((f) => (
          <div key={f.question} className="py-4">
            <dt className="font-semibold text-zinc-200">{f.question}</dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-zinc-400">{f.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
