import Link from "next/link";

export const LEGAL_UPDATED = "December 23, 2026";
const CONTACT = "lincoln@unitedundergod.org";

export type LegalSection = { heading: string; paragraphs?: string[]; items?: string[] };

/** Shared layout for /privacy and /terms. Keep the words true to what the app does today. */
export function LegalPage({
  title,
  intro,
  sections,
  other,
}: {
  title: string;
  intro: string[];
  sections: LegalSection[];
  other: "privacy" | "terms";
}) {
  return (
    <main className="section" style={{ maxWidth: "44rem", lineHeight: 1.65 }}>
      <h1 style={{ fontSize: "clamp(2rem, 5vw, 2.8rem)" }}>{title}</h1>
      <p className="muted">Last updated {LEGAL_UPDATED}</p>
      {intro.map((text) => (
        <p key={text}>
          {text}
        </p>
      ))}
      {sections.map((s) => (
        <section key={s.heading} style={{ marginTop: "1.8rem" }}>
          <h2 style={{ fontSize: "1.35rem", margin: "0 0 0.4rem" }}>{s.heading}</h2>
          {s.paragraphs?.map((text) => (
            <p key={text}>
              {text}
            </p>
          ))}
          {s.items ? (
            <ul style={{ paddingLeft: "1.2rem", margin: "0.6rem 0" }}>
              {s.items.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
      <section style={{ marginTop: "1.8rem" }}>
        <h2 style={{ fontSize: "1.35rem", margin: "0 0 0.4rem" }}>Contact</h2>
        <p>
          Write to{" "}
          <a style={{ textDecoration: "underline" }} href={`mailto:${CONTACT}`}>
            {CONTACT}
          </a>
          . See also our{" "}
          {other === "privacy" ? (
            <Link href="/privacy" style={{ textDecoration: "underline" }}>Privacy Policy</Link>
          ) : (
            <Link href="/terms" style={{ textDecoration: "underline" }}>Terms of Use</Link>
          )}
          .
        </p>
      </section>
    </main>
  );
}
