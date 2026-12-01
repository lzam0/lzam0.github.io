import type { Metadata } from "next";
import Image from "next/image";
import Contents from "@/components/Contents";
import Reveal from "@/components/Reveal";
import { InstagramIcon, TikTokIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Content — Leihl Zambrano",
  description:
    "builtbyleihl: tech, coding and AI. Documenting my journey into tech on Instagram and TikTok.",
};

// ---------------------------------------------------------------------------
// Monthly update: screenshot both profiles, save them to
// public/images/content/<YYYY-MM>/instagram.jpg and tiktok.jpg,
// then add a new entry to the TOP of `snapshots`.
// ---------------------------------------------------------------------------

const contactEmail = "builtbyleihl@gmail.com";

const instagram = "https://www.instagram.com/builtbyleihl/";
const tiktok = "https://www.tiktok.com/@builtbyleihl";

// Same as the Instagram / TikTok bio.
const bio = [
  { emoji: "⌨️", text: "Tech, Coding & AI" },
  { emoji: "📄", text: "Documenting my journey into tech" },
  { emoji: "🧱", text: "Building projects & learning along the way" },
];

// Breaking Into Tech playlist links. Until these are set, the buttons
// fall back to the profile pages.
const seriesPlaylist = {
  instagram: null as string | null,
  tiktok: null as string | null,
};

type Snapshot = {
  month: string; // e.g. "December 2026"
  folder: string; // e.g. "2026-12"
  instagram: string; // short stat line under the screenshot
  tiktok: string;
};

const snapshots: Snapshot[] = [
  {
    month: "December 2026",
    folder: "2026-12",
    instagram: "167 followers",
    tiktok: "212 followers · 14.7K likes",
  },
];

// ---------------------------------------------------------------------------

const sections = [
  { id: "snapshots", label: "Monthly snapshots" },
  { id: "series", label: "Series" },
  { id: "contact", label: "Work with me" },
];

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.01em]">
      {children}
    </h2>
  );
}

function Profile({
  src,
  alt,
  name,
  stat,
  href,
  Icon,
}: {
  src: string;
  alt: string;
  name: string;
  stat: string;
  href: string;
  Icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <figure>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="block relative overflow-hidden rounded-[2rem] border-4 border-white bg-sky-50 shadow-lg shadow-sky-200/50 transition hover:shadow-xl hover:shadow-sky-200/70"
        style={{ aspectRatio: "414 / 872" }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover object-top"
          sizes="(max-width: 640px) 45vw, 280px"
        />
      </a>
      <figcaption className="mt-4 text-sm">
        <span className="flex items-center gap-2 font-medium">
          <Icon className="w-4 h-4 text-sky-700" />
          {name}
        </span>
        <span className="mt-1 block text-ink/50">{stat}</span>
      </figcaption>
    </figure>
  );
}

function SnapshotBlock({ s, latest }: { s: Snapshot; latest: boolean }) {
  const img = `/images/content/${s.folder}`;
  return (
    <div className="rounded-3xl bg-sky-50 border border-sky-100 px-6 py-8 sm:px-10">
      <p className="text-xs font-semibold tracking-[0.15em] uppercase text-ink/40">
        {latest ? `Latest · ${s.month}` : s.month}
      </p>
      <div className="mt-6 grid grid-cols-2 gap-6 sm:gap-10 max-w-xl mx-auto">
        <Profile
          src={`${img}/instagram.jpg`}
          alt={`builtbyleihl Instagram profile, ${s.month}`}
          name="Instagram"
          stat={s.instagram}
          href={instagram}
          Icon={InstagramIcon}
        />
        <Profile
          src={`${img}/tiktok.jpg`}
          alt={`builtbyleihl TikTok profile, ${s.month}`}
          name="TikTok"
          stat={s.tiktok}
          href={tiktok}
          Icon={TikTokIcon}
        />
      </div>
    </div>
  );
}

export default function ContentPage() {
  return (
    <main className="relative overflow-x-clip">
      <div
        aria-hidden
        className="absolute -top-40 -right-40 w-[36rem] h-[36rem] rounded-full bg-sky-100 blur-3xl opacity-60"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        <Reveal className="max-w-3xl">
          <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.01em] leading-[1.05]">
            builtbyleihl<span className="text-sky-500">.</span>
          </h1>
          <ul className="mt-5 space-y-1.5 text-lg text-ink/70 leading-relaxed">
            {bio.map(({ emoji, text }) => (
              <li key={text} className="flex gap-3">
                <span aria-hidden className="flex-none">
                  {emoji}
                </span>
                {text}
              </li>
            ))}
            <li className="flex gap-3">
              <span aria-hidden className="flex-none">
                ✉️
              </span>
              <a
                href={`mailto:${contactEmail}`}
                className="text-sky-700 underline decoration-sky-300 underline-offset-4 hover:decoration-sky-500 break-all"
              >
                {contactEmail}
              </a>
            </li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-sky-200 hover:bg-sky-300 text-ink text-sm font-medium px-5 py-2.5 transition-colors"
            >
              <InstagramIcon className="w-4 h-4" /> Instagram{" "}
              <span aria-hidden>↗</span>
            </a>
            <a
              href={tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-sky-200 hover:bg-sky-300 text-ink text-sm font-medium px-5 py-2.5 transition-colors"
            >
              <TikTokIcon className="w-4 h-4" /> TikTok{" "}
              <span aria-hidden>↗</span>
            </a>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_200px] lg:gap-16">
          <aside className="lg:order-2">
            <div className="lg:sticky lg:top-28">
              <Contents items={sections} />
            </div>
          </aside>

          <article className="min-w-0 space-y-24 lg:order-1">
            <section id="snapshots" className="scroll-mt-24">
              <Reveal>
                <SectionTitle>Monthly snapshots</SectionTitle>
                <p className="mt-4 text-ink/70 leading-relaxed max-w-2xl">
                  At the start of every month I take a snapshot of both pages,
                  so you can see how they grow alongside the journey.
                </p>
              </Reveal>

              <div className="mt-8 space-y-6">
                {snapshots.map((s, i) => (
                  <Reveal key={s.folder} delay={i === 0 ? 80 : 0}>
                    <SnapshotBlock s={s} latest={i === 0} />
                  </Reveal>
                ))}
              </div>
            </section>

            <section id="series" className="scroll-mt-24">
              <Reveal>
                <SectionTitle>Series</SectionTitle>
              </Reveal>

              <Reveal
                delay={80}
                className="mt-8 rounded-3xl border border-sky-100 bg-white p-6 sm:p-8"
              >
                <h3 className="font-display font-semibold text-xl">
                  Breaking Into Tech
                </h3>
                <p className="mt-3 text-ink/70 leading-relaxed max-w-2xl">
                  A short-form series about going from a Computer Science
                  degree to a first software engineering role, told honestly
                  and in real time: the projects, the interviews, the
                  rejections, and eventually the outcome.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={seriesPlaylist.instagram ?? instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-sky-200 hover:bg-sky-300 text-ink text-sm font-medium px-5 py-2.5 transition-colors"
                  >
                    <InstagramIcon className="w-4 h-4" /> Watch on Instagram{" "}
                    <span aria-hidden>↗</span>
                  </a>
                  <a
                    href={seriesPlaylist.tiktok ?? tiktok}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-sky-200 hover:bg-sky-300 text-ink text-sm font-medium px-5 py-2.5 transition-colors"
                  >
                    <TikTokIcon className="w-4 h-4" /> Watch on TikTok{" "}
                    <span aria-hidden>↗</span>
                  </a>
                </div>
              </Reveal>
            </section>

            <section id="contact" className="scroll-mt-24">
              <Reveal className="rounded-3xl border border-sky-100 bg-white p-6 sm:p-10 text-center">
                <SectionTitle>Work with me</SectionTitle>
                <p className="mt-4 text-ink/70 leading-relaxed max-w-xl mx-auto">
                  For collaborations, brand work or anything content related,
                  drop me an email.
                </p>
                <a
                  href={`mailto:${contactEmail}`}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-sky-200 hover:bg-sky-300 text-ink text-sm font-medium px-5 py-2.5 transition-colors"
                >
                  Email me <span aria-hidden>✉</span>
                </a>
                <p className="mt-3 text-sm text-ink/50 break-all">
                  {contactEmail}
                </p>
              </Reveal>
            </section>
          </article>
        </div>
      </div>
    </main>
  );
}
