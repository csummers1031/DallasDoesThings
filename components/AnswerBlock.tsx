/**
 * AEO answer block: a 40-60 word direct answer rendered immediately under the
 * H1, generated from the page's actual data (lib/seo.ts) so it can be lifted
 * verbatim by answer engines without ever contradicting the page.
 */
export default function AnswerBlock({ text }: { text: string }) {
  return (
    <p className="mt-4 max-w-3xl border-l-2 border-neon-teal pl-4 text-base leading-relaxed text-zinc-300">
      {text}
    </p>
  );
}
