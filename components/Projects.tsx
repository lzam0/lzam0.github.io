import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";

// Background colour behind each card's screenshots. Class names are written
// out in full so Tailwind picks them up.
const accents = {
  yellow: "bg-yellow-50 group-hover:bg-yellow-100",
  green: "bg-green-50 group-hover:bg-green-100",
  blue: "bg-sky-50 group-hover:bg-sky-100",
};

// Case studies stack vertically, newest first. On desktop each card puts the
// text on the left and the screenshots on the right. Add a new one by
// appending an entry here and creating its page (see
// docs/case-study-template.md).
const caseStudies: {
  title: string;
  tagline: string;
  description: string;
  tags: string[];
  href: string;
  demo?: string;
  desktop: string;
  mobile: string;
  accent: keyof typeof accents;
}[] = [
  {
    title: "VolleyFirst",
    tagline: "Making All Nations as easy to join as it is to enjoy",
    description:
      "An event platform for London's biggest volleyball tournament. Browse, apply, pay and get confirmed in one place.",
    tags: ["Responsive web app", "In development"],
    href: "/case-studies/volleyfirst",
    demo: "https://project-volley-first.vercel.app/",
    desktop: "/images/projects/volleyfirst/event.jpg",
    mobile: "/images/projects/volleyfirst/m-home.jpg",
    accent: "yellow",
  },
  {
    title: "EV Charging Optimiser",
    tagline: "Charging your car when it's cheapest and greenest",
    description:
      "Tells UK EV owners the best time to charge, using live electricity prices, grid carbon data and their car's specs. Runs on a serverless AWS pipeline.",
    tags: ["Responsive web app", "AWS", "Live"],
    href: "/case-studies/ev-charging-optimiser",
    demo: "https://main.da7f762j6rvur.amplifyapp.com/",
    desktop: "/images/projects/ev-charging-optimiser/result.jpg",
    mobile: "/images/projects/ev-charging-optimiser/m-result.jpg",
    accent: "green",
  },
  {
    title: "ASL Hand Gesture Recognition",
    tagline: "Teaching a model to read sign language letters",
    description:
      "A university group project that turns photos of hands signing A to J into 21 key points, then races three models to name the letter. The random forest won with 96.35% on unseen hands.",
    tags: ["Machine learning", "Group project", "Completed"],
    href: "/case-studies/asl-gesture-recognition",
    desktop: "/images/projects/asl-gesture-recognition/card.jpg",
    mobile: "/images/projects/asl-gesture-recognition/reel-title.jpg",
    accent: "blue",
  },
];

const pill =
  "text-xs font-medium text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 px-3 py-1.5 rounded-full transition-colors";

export default function Projects() {
  return (
    <section id="case-studies" className="scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <Reveal className="text-center">
          <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.01em]">
            Case Studies
          </h2>
          <p className="mt-2 text-ink/60">Things I&apos;ve built recently.</p>
        </Reveal>

        <div className="mt-10 max-w-2xl lg:max-w-5xl mx-auto space-y-8">
          {caseStudies.map(
            (
              { title, tagline, description, tags, href, demo, desktop, mobile, accent },
              i,
            ) => {
                            return (
                <Reveal key={title} delay={i * 100}>
                  <article
                    className={`group relative flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6 rounded-3xl border bg-white p-3 border-sky-100 hover:border-sky-200 hover:shadow-lg hover:shadow-sky-100 transition-all`}
                  >
                    <div
                      className={`relative aspect-[16/10] overflow-hidden rounded-2xl transition-colors duration-500 lg:order-2 lg:w-[56%] lg:flex-none ${accents[accent]}`}
                    >
                      <div
                        className={`absolute left-[6%] top-[10%] w-[78%] aspect-[1200/750] overflow-hidden rounded-xl border shadow-lg transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-3 group-hover:-translate-x-2 group-hover:-rotate-2 group-hover:scale-[1.03] group-hover:shadow-2xl border-sky-100 shadow-sky-200/50`}
                      >
                        <Image
                          src={desktop}
                          alt={`${title} on desktop`}
                          fill
                          className="object-cover object-top"
                          sizes="(max-width: 1024px) 80vw, 440px"
                        />
                      </div>
                      <div
                        className={`absolute right-[6%] bottom-[-18%] w-[24%] aspect-[390/844] overflow-hidden rounded-[1.25rem] border-4 border-white shadow-xl transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-8 group-hover:translate-x-1 group-hover:rotate-6 group-hover:scale-110 group-hover:shadow-2xl shadow-sky-200/60`}
                      >
                        <Image
                          src={mobile}
                          alt={`${title} on mobile`}
                          fill
                          className="object-cover object-top"
                          sizes="(max-width: 1024px) 25vw, 140px"
                        />
                      </div>
                    </div>

                    <div className="px-3 pt-5 pb-3 lg:order-1 lg:flex-1 lg:py-6 lg:pl-5">
                      <div className="flex flex-wrap gap-2">
                        {tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs font-medium text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <h3 className="mt-4 font-display font-bold text-2xl sm:text-3xl tracking-[-0.01em]">
                        {/* Stretched link: the whole card opens the case study. */}
                        <Link
                          href={href}
                          className="after:absolute after:inset-0 after:rounded-3xl focus:outline-none focus-visible:after:ring-4 focus-visible:after:ring-sky-300"
                        >
                          {title}
                        </Link>
                      </h3>
                      <p className="mt-1 font-display text-lg text-sky-500 leading-snug">
                        {tagline}
                      </p>
                      <p className="mt-3 text-ink/60 leading-relaxed">
                        {description}
                      </p>

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-2 rounded-full bg-sky-200 group-hover:bg-sky-300 text-ink text-sm font-medium px-5 py-2.5 transition-colors">
                          View case study{" "}
                          <span
                            aria-hidden
                            className="group-hover:translate-x-0.5 transition-transform"
                          >
                            →
                          </span>
                        </span>
                        {demo && (
                          <a
                            href={demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${pill} relative z-10`}
                          >
                            Live site
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            },
          )}
        </div>
      </div>
    </section>
  );
}
