import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/seo/JsonLd";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { faqs } from "@/lib/faq";
import { site } from "@/lib/site";
import { aboutStructuredData } from "@/lib/structuredData";

// Already names the brand, so it opts out of the "· Quick Notes" title template.
const title = "Quick Notes Guide — Browser Notes, Checklists & Markdown";
const description =
  "Learn to take notes online with Quick Notes. Write without signing up, make Markdown checklists, export text files, and share saved notes by link.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/about" },
  openGraph: { title, description, url: "/about", type: "article" },
  twitter: { title, description },
};

const markdown: [string, string][] = [
  ["- item or * item", "Bullet list (Enter continues it, Enter on an empty bullet ends it)"],
  ["1. item", "Numbered list that counts up as you go"],
  ["- [ ] task", "Checklist item you can tick"],
  ["# , ## , ###", "Headings in three sizes"],
  ["---", "Horizontal rule"],
  ["```json then Enter", "Code block with syntax highlighting and a copy button"],
  ["> quote", "Block quote"],
  ["**bold**, *italic*, ~~strike~~", "Inline styles"],
  ["`code`", "Inline code"],
  ["[text](https://…)", "Link (Ctrl/Cmd+click to open)"],
  ["| a | b |", "Table (renders as a grid; Tab moves between cells)"],
];

const shortcuts: [string, string][] = [
  ["Ctrl/⌘ + Shift + O", "New note"],
  ["Ctrl/⌘ + S", "Save the note to your account (when signed in)"],
  ["Ctrl/⌘ + B", "Bold in the editor; elsewhere, show or hide the sidebar"],
  ["Ctrl/⌘ + I", "Italic"],
  ["Ctrl/⌘ + Alt + T", "Insert a table"],
  ["Tab / Shift + Tab", "Indent or outdent a list item"],
  ["Ctrl/⌘ + Enter", "Leave a code block, or tick a checklist item"],
  ["Enter (in the title)", "Jump to the note body"],
];

const serif: CSSProperties = {
  fontFamily: "var(--font-plex-serif), Georgia, serif",
};

const sectionClass = "mt-16 border-t border-border pt-10 sm:mt-20 sm:pt-12";
const sectionHeading = "text-2xl font-normal leading-tight tracking-tight text-foreground sm:text-3xl";
const tableHead =
  "border-b border-border bg-sidebar px-3 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground sm:px-4";
const tableCell = "border-b border-border px-3 py-3 align-top text-sm leading-6 text-secondary-foreground sm:px-4";
const textLink = "font-medium text-brand underline-offset-4 hover:underline";
const primaryLink =
  "inline-flex min-h-11 items-center justify-center rounded-[10px] bg-primary px-5 py-2 text-sm font-medium text-primary-foreground shadow-[var(--elev-xs)] outline-none transition-colors hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring";
const secondaryLink =
  "inline-flex min-h-11 items-center justify-center rounded-[10px] border border-border bg-pad px-5 py-2 text-sm font-medium text-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring";

export default function AboutPage() {
  return (
    <div className="min-h-dvh bg-background text-foreground [&_.sh-inner_.sf-logo_span]:whitespace-nowrap">
      <JsonLd data={aboutStructuredData(faqs)} />
      <SiteHeader />

      <main className="page-wrap pb-20 pt-8 sm:pt-12">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-foreground hover:underline">
                {site.name}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-secondary-foreground">
              About
            </li>
          </ol>
        </nav>

        <header className="mt-7 sm:mt-9">
          <h1
            className="max-w-4xl text-4xl font-normal leading-[1.06] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
            style={serif}
          >
            How to take notes online with Quick Notes
          </h1>
          <p className="page-prose mt-5 text-base leading-7 text-secondary-foreground sm:text-[17px] sm:leading-8">
            Quick Notes is a free, open source notes app for your web browser. Use it as an online scratchpad for a quick
            note, a checklist, or a longer Markdown draft. You can start writing on a phone or computer without an account.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/write" className={primaryLink}>
              Open the notepad
            </Link>
            <a href="#how-it-works" className={secondaryLink}>
              See how it works
            </a>
          </div>
        </header>

        <section aria-labelledby="features-heading" className={sectionClass}>
          <h2 id="features-heading" className={sectionHeading} style={serif}>
            What you can do
          </h2>
          <p className="page-prose mt-3 text-[15px] leading-7 text-secondary-foreground">
            Start with a blank note, then keep it local or save it to your account when you need more.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {site.features.map((feature) => (
              <li
                key={feature}
                className="min-w-0 rounded-[10px] border border-border bg-pad px-4 py-4 text-sm leading-6 text-secondary-foreground shadow-[var(--elev-xs)] sm:px-5"
              >
                {feature}
              </li>
            ))}
          </ul>
        </section>

        <section id="how-it-works" aria-labelledby="how-heading" className={sectionClass}>
          <h2 id="how-heading" className={sectionHeading} style={serif}>
            How it works
          </h2>
          <ol className="mt-6 grid gap-4 lg:grid-cols-3">
            <li className="min-w-0 rounded-[10px] border border-border bg-pad p-5 sm:p-6">
              <h3 className="text-base font-semibold text-foreground">Write a note</h3>
              <p className="mt-2 text-sm leading-6 text-secondary-foreground">
                <Link href="/write" className={textLink}>
                  Open Quick Notes
                </Link>{" "}
                and type a title or start in the body. Choose New note for a separate draft; your recent notes appear in
                the sidebar.
              </p>
              <p className="mt-3 text-sm leading-6 text-secondary-foreground">
                Guest edits are saved in the browser on that device. Export anything you want to keep before clearing
                browser data.
              </p>
            </li>
            <li className="min-w-0 rounded-[10px] border border-border bg-pad p-5 sm:p-6">
              <h3 className="text-base font-semibold text-foreground">Format as you type</h3>
              <p className="mt-2 text-sm leading-6 text-secondary-foreground">
                Use live Markdown for lists, checklists, headings, code blocks and more. Formatting appears as you type,
                while the note remains plain Markdown text.
              </p>
            </li>
            <li className="min-w-0 rounded-[10px] border border-border bg-pad p-5 sm:p-6">
              <h3 className="text-base font-semibold text-foreground">Save or share when ready</h3>
              <p className="mt-2 text-sm leading-6 text-secondary-foreground">
                Download a Markdown (.md) or plain text (.txt) copy. With a free account, press Save to store the current
                note in the cloud and open it on another device.
              </p>
              <p className="mt-3 text-sm leading-6 text-secondary-foreground">
                To let someone read a saved note, open Share and turn on the view-only link. You can turn it off from the
                same menu.
              </p>
            </li>
          </ol>
        </section>

        <section aria-labelledby="markdown-heading" className={sectionClass}>
          <h2 id="markdown-heading" className={sectionHeading} style={serif}>
            Markdown shortcuts
          </h2>
          <p className="page-prose mt-3 text-[15px] leading-7 text-secondary-foreground">
            Start a line with <code className="rounded bg-sidebar px-1 py-0.5 font-mono text-[0.9em]">- [ ]</code> and a
            space to make a checklist item you can tick. Start with{" "}
            <code className="rounded bg-sidebar px-1 py-0.5 font-mono text-[0.9em]">##</code> and a space for a heading.
            Formatting appears as you type.
          </p>
          <div className="mt-5 overflow-hidden rounded-[10px] border border-border bg-pad shadow-[var(--elev-xs)]">
            <table className="w-full table-fixed border-collapse">
              <caption className="sr-only">Markdown syntax and the formatting it creates</caption>
              <colgroup>
                <col className="w-[34%] sm:w-[30%]" />
                <col />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col" className={tableHead}>
                    Type
                  </th>
                  <th scope="col" className={tableHead}>
                    You get
                  </th>
                </tr>
              </thead>
              <tbody>
                {markdown.map(([type, result]) => (
                  <tr key={type}>
                    <td className={`${tableCell} break-words font-mono text-[12px] text-foreground sm:text-[13px]`}>
                      {type}
                    </td>
                    <td className={tableCell}>{result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="shortcuts" aria-labelledby="shortcuts-heading" className={sectionClass}>
          <h2 id="shortcuts-heading" className={sectionHeading} style={serif}>
            Keyboard shortcuts
          </h2>
          <div className="mt-5 overflow-hidden rounded-[10px] border border-border bg-pad shadow-[var(--elev-xs)]">
            <table className="w-full table-fixed border-collapse">
              <caption className="sr-only">Quick Notes keyboard shortcuts and their actions</caption>
              <colgroup>
                <col className="w-[38%] sm:w-[30%]" />
                <col />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col" className={tableHead}>
                    Keys
                  </th>
                  <th scope="col" className={tableHead}>
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {shortcuts.map(([keys, action]) => (
                  <tr key={keys}>
                    <td className={`${tableCell} break-words font-medium text-foreground`}>{keys}</td>
                    <td className={tableCell}>{action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="faq-heading" className={sectionClass}>
          <h2 id="faq-heading" className={sectionHeading} style={serif}>
            Frequently asked questions
          </h2>
          <div className="mt-5 border-t border-border">
            {faqs.map((faq) => (
              <details key={faq.question} className="group border-b border-border py-4">
                <summary className="cursor-pointer rounded-sm py-1 text-base font-semibold text-foreground outline-none marker:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring">
                  {faq.question}
                </summary>
                <p className="page-prose mt-3 text-[15px] leading-7 text-secondary-foreground">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="more-heading" className={sectionClass}>
          <h2 id="more-heading" className={sectionHeading} style={serif}>
            Keep exploring
          </h2>
          <ul className="mt-6 grid gap-3 md:grid-cols-3">
            <li className="min-w-0 rounded-[10px] border border-border bg-pad p-5 shadow-[var(--elev-xs)]">
              <h3 className="text-base font-semibold text-foreground">Compare note-taking apps</h3>
              <p className="mt-2 text-sm leading-6 text-secondary-foreground">
                See how Quick Notes compares with Notes.io, QuickNote.io, Notion and Obsidian for browser drafts,
                sharing by link and organizing a knowledge base.
              </p>
              <Link href="/compare" className={`${textLink} mt-4 inline-flex`}>
                Browse comparisons
              </Link>
            </li>
            <li className="min-w-0 rounded-[10px] border border-border bg-pad p-5 shadow-[var(--elev-xs)]">
              <h3 className="text-base font-semibold text-foreground">Connect an AI assistant</h3>
              <p className="mt-2 text-sm leading-6 text-secondary-foreground">
                Signed-in users can connect Claude, Cursor and other MCP clients to their cloud notes with a scoped
                personal access token.
              </p>
              <Link href="/mcp" className={`${textLink} mt-4 inline-flex`}>
                Read the MCP setup guide
              </Link>
            </li>
            <li className="min-w-0 rounded-[10px] border border-border bg-pad p-5 shadow-[var(--elev-xs)]">
              <h3 className="text-base font-semibold text-foreground">Free and open source</h3>
              <p className="mt-2 text-sm leading-6 text-secondary-foreground">
                Quick Notes is open source under the MIT license. The code is on GitHub.
              </p>
              <a href={site.repo} className={`${textLink} mt-4 inline-flex`} rel="noopener">
                View the source
              </a>
            </li>
          </ul>
          <p className="mt-5 text-sm leading-6 text-secondary-foreground">
            Ready to connect? <Link href="/connect" className={textLink}>Create a token</Link> for your AI client.
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
