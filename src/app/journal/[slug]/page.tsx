import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import InnerHero from "@/components/InnerHero";
import { getJournalReadingTime, journalArticles } from "@/config/content";
import { getJournalArticleMetadata } from "@/config/seo";


export function generateStaticParams() {
  return journalArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = journalArticles.find((item) => item.slug === slug);
  if (!article) return {};
  return getJournalArticleMetadata(article);
}

function getJournalSectionId(index: number): string {
  return `journal-section-${index + 1}`;
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = journalArticles.find((item) => item.slug === slug);
  if (!article) notFound();

  const relatedArticles = journalArticles.filter((item) => item.slug !== article.slug);

  return (
    <main id="main" tabIndex={-1} className="inner-page journal-article-page">
      <InnerHero
        eyebrow={`${article.category} · Editorial preview`}
        image={article.image}
        description={article.excerpt}
        disclosure="Original project artwork · Not a photograph of a client or completed salon result"
        actions={
          <Link className="inner-hero-action" href="/journal">
            <ArrowLeft size={15} aria-hidden="true" /> All journal notes
          </Link>
        }
      >
        {article.title}
      </InnerHero>
      <article className="article-content">
        <div className="article-meta" aria-label="Preview status and reading time">
          <span className="article-meta-status">Draft · Owner review pending</span>
          <span>{getJournalReadingTime(article)} min read</span>
        </div>
        <p className="media-disclosure">
          This is an unpublished editorial draft. It offers general salon information, not expert or medical advice.
          Publication timing and author details remain unconfirmed.
        </p>
        <figure className="article-image">
          <Image src={article.image.src} alt={article.image.alt} fill sizes="(max-width: 700px) 90vw, 72vw" />
          <figcaption>Original studio artwork · not photography</figcaption>
        </figure>
        <p className="article-lead">{article.excerpt}</p>
        <nav className="article-contents" aria-label="In this preview">
          <span className="article-contents-title">In this preview</span>
          <ul>
            {article.sections.map((section, index) => (
              <li key={section.heading}>
                <a href={`#${getJournalSectionId(index)}`}>{section.heading}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="article-body">
          {article.sections.map((section, index) => (
            <section key={section.heading}>
              <h2 id={getJournalSectionId(index)}>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </section>
          ))}
        </div>
        <div className="article-footer">
          <div>
            <p className="eyebrow">Keep exploring</p>
            <p>Return to the journal for other short notes on hair and beauty.</p>
          </div>
          <Link className="article-back-link" href="/journal">
            Back to all notes <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </article>
      <section className="related-stories" aria-labelledby="related-stories-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Continue reading</p>
            <h2 id="related-stories-title">Related <em>notes</em></h2>
          </div>
        </div>
        <div className="journal-grid">
          {relatedArticles.map((related) => (
            <article key={related.slug}>
              <Link className="journal-card-image" href={`/journal/${related.slug}`} aria-label={`Read preview: ${related.title} — Original studio artwork`}>
                <Image src={related.image.src} alt={related.image.alt} fill sizes="(max-width: 700px) 90vw, 33vw" />
                <span className="image-disclosure">Original studio artwork</span>
              </Link>
              <p>{related.category} · Draft preview</p>
              <h2>{related.title}</h2>
              <span>{related.excerpt}</span>
              <Link href={`/journal/${related.slug}`}>Read the preview <ArrowRight size={14} aria-hidden="true" /></Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
