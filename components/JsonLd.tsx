/**
 * Server-rendered JSON-LD. Data is build-time generated from our own JSON
 * files (never user input), serialized with `<` escaped per JSON-LD-in-HTML
 * best practice.
 */
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
