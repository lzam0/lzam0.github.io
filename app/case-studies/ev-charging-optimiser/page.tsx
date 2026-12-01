import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Contents from "@/components/Contents";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "EV Charging Optimiser case study — Leihl Zambrano",
  description:
    "Finding the cheapest and greenest time to charge an EV in the UK, built on a serverless AWS pipeline.",
};

const LIVE_URL = "https://main.da7f762j6rvur.amplifyapp.com/";
const GITHUB_URL = "https://github.com/lzam0/EV-Charging-Optimiser";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "highlights", label: "Highlights" },
  { id: "challenge", label: "The challenge" },
  { id: "solution", label: "The solution" },
  { id: "pipeline", label: "Data pipeline" },
  { id: "research", label: "Research summary" },
  { id: "reflections", label: "Reflections" },
];

const details: { label: string; lines: string[]; badge?: boolean }[] = [
  {
    label: "Role",
    lines: [
      "Personal Project",
      "Full-Stack Developer",
      "AWS Lambda, API Gateway, S3, EventBridge, AWS Amplify, FastAPI (REST API), Next.js, TypeScript, Python",
    ],
  },
  { label: "Platform", lines: ["Responsive web app", "Desktop & mobile"] },
  { label: "Timeline", lines: ["August 2026 – October 2026"] },
  { label: "Status", lines: ["Live"], badge: true },
  {
    label: "Deliverables",
    lines: [
      "Development",
      "Recommendation Engine, Serverless API, Scheduled Data Pipeline, Vehicle Dataset, Price & Carbon Chart, Infrastructure as Code",
    ],
  },
];

const values = [
  {
    title: "Cheapest",
    body: "Finds the run of half-hour slots that costs the least on Octopus Agile pricing, with the session cost shown in pounds.",
  },
  {
    title: "Greenest",
    body: "Can optimise for the lowest grid carbon intensity instead, using the national Carbon Intensity forecast.",
  },
  {
    title: "Personal",
    body: "Built around your car: its battery size and charge rate, how much charge you have now and how much you want.",
  },
];

const decisions = [
  {
    title: "No database, on purpose",
    body: [
      "My first plan had a Postgres database on RDS. Then I looked at the bill: RDS charges by the hour whether anyone is using it or not, which is a poor fit for a personal project running on credits.",
      "Prices and carbon data are fetched live from their APIs on each request, and the vehicle specs are a static dataset committed to the repo. The app does everything it needs to without a database, and costs almost nothing while it sits idle.",
    ],
    tags: ["Cost-led", "AWS Free Tier"],
  },
  {
    title: "Serverless API with a cost ceiling",
    body: [
      "The FastAPI backend runs on AWS Lambda behind API Gateway, using Mangum to translate between the two. Everything, from the functions to the bucket and the schedule, is defined in one AWS SAM template, so the whole stack deploys with one command.",
      "Because the API is public, I added throttling (10 requests a second, bursts of 20) so a spike in traffic can't run up the Lambda and API Gateway bill.",
    ],
    tags: ["AWS Lambda", "API Gateway", "AWS SAM", "Mangum"],
  },
  {
    title: "Store the raw data first",
    body: [
      "An EventBridge schedule triggers an ingest Lambda every 30 minutes. It pulls the latest prices and carbon data and writes the untouched responses to S3 before anything else happens to them, so I can reprocess history later if my transform logic changes.",
      "If either API is down, the pipeline logs it and skips that run instead of crashing.",
    ],
    tags: ["EventBridge", "AWS Lambda", "Amazon S3", "IAM roles"],
  },
  {
    title: "Only recommend windows you can actually charge in",
    body: [
      "The recommendation engine is plain Python with no I/O, which keeps it easy to test. It joins the half-hourly prices with the carbon forecast, works out how many slots your car needs, and scores every possible window.",
      "Windows are only built from unbroken runs of slots. If there's a gap in the data, the engine won't stitch a window across it and pretend you can charge through the missing half hour.",
    ],
    tags: ["Python", "Pure functions", "pytest"],
  },
];

const features = [
  "Pick from 744 real EVs on sale in the UK, grouped by make with search",
  "See battery size, AC/DC charge rate, range and charge port for your car",
  "Get the best charging window for your battery level and target",
  "Optimise for the lowest cost or the lowest carbon",
  "See the estimated cost of the session in pounds",
  "A chart of the hours ahead, showing price or carbon with your window highlighted",
  "Charging time shown on the stats and the chart",
  "Light and dark mode",
];

const shots = {
  hero: { src: "result.jpg", alt: "Cheapest charging window with the price chart" },
  left: { src: "vehicles.jpg", alt: "Vehicle selector grouped by make, with search" },
  right: { src: "greenest.jpg", alt: "Greenest charging window with the carbon chart" },
  mobileA: { src: "m-result.jpg", alt: "Greenest window on mobile" },
  mobileB: { src: "m-form.jpg", alt: "Vehicle details and options on mobile" },
};

type FlowStep = { title: string; detail: string; tag: string; fail?: string };

const ingestFlow: FlowStep[] = [
  { tag: "EventBridge", title: "Schedule", detail: "Fires every 30 minutes." },
  {
    tag: "Lambda",
    title: "Ingest function",
    detail:
      "Fetches the current carbon intensity, the 48-hour carbon forecast and Octopus Agile prices from now on, one source at a time.",
    fail: "If a source is down or times out, log it, mark it failed and move on to the next one. The function never crashes.",
  },
  {
    tag: "S3",
    title: "Raw storage",
    detail:
      "Each response is saved untouched as source/timestamp.json, so the history can be reprocessed later.",
  },
];

const requestFlow: FlowStep[] = [
  {
    tag: "Amplify",
    title: "Frontend",
    detail: "Sends your car, battery levels and whether you want cheapest or greenest.",
  },
  {
    tag: "API Gateway",
    title: "Throttle",
    detail: "Lets through up to 10 requests a second, with bursts of 20.",
    fail: "Over the limit: 429, so a traffic spike can't run up the bill.",
  },
  {
    tag: "Lambda · FastAPI",
    title: "Fetch live data",
    detail: "Pulls the Octopus Agile prices and the carbon forecast.",
    fail: "No prices, or prices in the wrong shape: 503. No carbon: carry on if you asked for cheapest, 503 if you asked for greenest.",
  },
  {
    tag: "Python",
    title: "Clean and join",
    detail:
      "Pence to pounds, timestamps to UTC, both series sorted and matched half hour by half hour, past slots dropped.",
  },
  {
    tag: "Python",
    title: "Find the window",
    detail: "Splits the data into unbroken runs and scores every window that fits your charge.",
    fail: "No run long enough, or no window with complete carbon data: 422 with a clear reason, never a guess.",
  },
  {
    tag: "Response",
    title: "Recommendation",
    detail: "Start and end time, cost, energy, carbon and the data behind the chart.",
  },
];

const cleaning = [
  "Prices arrive in pence inc. VAT and are converted to pounds once",
  "Both APIs' timestamps are normalised to UTC",
  "Octopus returns newest first, so both series are always re-sorted",
  "Measured carbon is used when it exists, the forecast otherwise",
  "Slots are matched by start time, not by position in the list",
  "Slots that have already ended are dropped",
];

const edgeCases = [
  {
    when: "An API is down during the scheduled ingest",
    then: "That source is logged as failed. The others still run and still reach S3.",
  },
  {
    when: "Octopus is down or sends back something unexpected",
    then: "The app says prices are unavailable instead of crashing.",
  },
  {
    when: "Carbon data is unavailable",
    then: "Cheapest still works. Greenest explains why it can't run and suggests cheapest.",
  },
  {
    when: "A half hour is missing from the data",
    then: "No window is stitched across the gap.",
  },
  {
    when: "The data doesn't stretch far enough for the charge",
    then: "Not enough forecast data, with how many half hours were needed.",
  },
  {
    when: "Your battery is already at the target",
    then: "No charging needed.",
  },
];

const takeaways = [
  {
    title: "Design the chart for the person reading it",
    body: "My first chart, a grid of coloured cells, was hard to read. Swapping it for a single line over time, with the recommended window highlighted and exact values on hover, made the answer obvious at a glance.",
  },
  {
    title: "Cost is an architecture decision",
    body: "Choosing services on AWS isn't only about what works. Dropping RDS and throttling the API both came from asking what each piece costs when nobody is using it.",
  },
  {
    title: "Keep the logic out of the handlers",
    body: "The Lambda handlers only call services, and the recommendation engine is pure functions. That made the core logic easy to test locally, without deploying anything.",
  },
  {
    title: "Keep the raw data",
    body: "Writing the API responses to S3 before touching them means a bug in my processing never loses data. I can always go back and run it again.",
  },
  {
    title: "Plan for the APIs to fail",
    body: "Two outside APIs feed the whole app. The pipeline logs and skips a source that's down, and the app tells you exactly what's missing: no prices stops the request, but no carbon data only matters if you asked for the greenest window.",
  },
];

const nextSteps = [
  {
    emoji: "💬",
    text: "Natural language input, so you can type “I have 30% in my Model 3, when should I charge tonight?”",
  },
  { emoji: "🛠️", text: "Building the transform stage of the pipeline on top of the raw data in S3" },
  { emoji: "📈", text: "Using the stored history to show how prices and carbon change over time" },
];

const img = "/images/projects/ev-charging-optimiser";

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold tracking-[0.15em] uppercase text-ink/40">
      {children}
    </p>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.01em]">
      {children}
    </h2>
  );
}

function Shot({
  src,
  alt,
  caption,
  ratio,
  phone = false,
}: {
  src: string;
  alt: string;
  caption: string;
  ratio: string;
  phone?: boolean;
}) {
  return (
    <figure>
      <div
        className={`relative overflow-hidden border border-sky-100 bg-sky-50 shadow-lg shadow-sky-100/60 ${
          phone ? "rounded-[2rem] border-4 border-white" : "rounded-2xl"
        }`}
        style={{ aspectRatio: ratio }}
      >
        <Image
          src={`${img}/${src}`}
          alt={alt}
          fill
          className="object-cover object-top"
          sizes={phone ? "(max-width: 640px) 45vw, 260px" : "(max-width: 1024px) 100vw, 760px"}
        />
      </div>
      <figcaption className="mt-3 text-sm text-ink/50">{caption}</figcaption>
    </figure>
  );
}

function FlowLane({
  title,
  subtitle,
  steps,
}: {
  title: string;
  subtitle: string;
  steps: FlowStep[];
}) {
  return (
    <div className="h-full rounded-3xl bg-sky-50 border border-sky-100 p-5 sm:p-6">
      <h3 className="font-display font-semibold text-lg">{title}</h3>
      <p className="text-sm text-ink/60">{subtitle}</p>
      <ol className="mt-5">
        {steps.map(({ title: stepTitle, detail, tag, fail }, i) => (
          <li key={stepTitle}>
            {i > 0 && (
              <div aria-hidden className="flex justify-center py-1.5 text-sky-500">
                ↓
              </div>
            )}
            <div className="rounded-2xl border border-sky-100 bg-white p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full">
                  {tag}
                </span>
                <p className="font-display font-semibold">{stepTitle}</p>
              </div>
              <p className="mt-2 text-sm text-ink/70 leading-relaxed">{detail}</p>
              {fail && (
                <p className="mt-3 rounded-xl border border-dashed border-sky-300 bg-sky-50/60 px-3 py-2 text-sm text-ink/75 leading-relaxed">
                  <span className="font-semibold text-sky-700">If it fails: </span>
                  {fail}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function EvChargingOptimiserCaseStudy() {
  return (
    <main className="relative overflow-x-clip">
      <div
        aria-hidden
        className="absolute -top-40 -right-40 w-[36rem] h-[36rem] rounded-full bg-sky-100 blur-3xl opacity-60"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        <Reveal>
          <Link
            href="/#case-studies"
            className="inline-flex items-center gap-1 text-sm text-ink/60 hover:text-ink"
          >
            <span aria-hidden>←</span> Case studies
          </Link>
        </Reveal>

        <Reveal delay={80} className="mt-8 max-w-3xl">
          <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.01em] leading-[1.05]">
            EV Charging Optimiser:{" "}
            <span className="text-sky-500">
              charging your car when it&apos;s cheapest and greenest
            </span>
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {LIVE_URL && (
              <a
                href={LIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-sky-200 hover:bg-sky-300 text-ink text-sm font-medium px-5 py-2.5 transition-colors"
              >
                Visit the live site <span aria-hidden>↗</span>
              </a>
            )}
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-700 text-sm font-medium px-5 py-2.5 transition-colors"
            >
              View on GitHub <span aria-hidden>↗</span>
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
            <section id="overview" className="scroll-mt-24">
              <Reveal>
                <SectionTitle>Overview</SectionTitle>
              </Reveal>

              <div className="mt-8 space-y-10">
                <Reveal delay={80}>
                  <dl className="divide-y divide-sky-100 rounded-3xl border border-sky-100 bg-white/80 shadow-lg shadow-sky-100/50 p-6 sm:p-8">
                    {details.map(({ label, lines, badge }) => (
                      <div key={label} className="py-6 first:pt-0 last:pb-0">
                        <dt>
                          <Label>{label}</Label>
                        </dt>
                        <dd className="mt-3 space-y-2">
                          {badge ? (
                            <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-base font-medium text-sky-700">
                              <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
                              {lines[0]}
                            </span>
                          ) : (
                            lines.map((line, i) => (
                              <p
                                key={line}
                                className={
                                  i === 0
                                    ? "text-lg font-semibold"
                                    : "text-base text-ink/65 leading-relaxed"
                                }
                              >
                                {line}
                              </p>
                            ))
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Reveal>

                <Reveal delay={160} className="max-w-3xl">
                  <div className="space-y-5 text-lg sm:text-xl text-ink/75 leading-relaxed">
                    <p>
                      I built this project to learn AWS properly: not just
                      developing something, but designing a small data pipeline
                      and a serverless API, and thinking about what every piece
                      costs to run.
                    </p>
                    <p>
                      EV Charging Optimiser answers one question for UK EV
                      owners: when is the best time to charge my car tonight?
                      Pick your car, enter your current and target charge, and it
                      finds the cheapest or greenest window using live
                      electricity prices and grid carbon data.
                    </p>
                  </div>
                </Reveal>
              </div>
            </section>

            <section id="highlights" className="scroll-mt-24">
              <Reveal>
                <SectionTitle>Highlights</SectionTitle>
              </Reveal>

              <div className="mt-8 space-y-8">
                <Reveal>
                  <Shot
                    {...shots.hero}
                    caption="Your cheapest charging window, highlighted on the price for the hours ahead."
                    ratio="1200 / 750"
                  />
                </Reveal>
                <div className="grid gap-8 sm:grid-cols-2">
                  <Reveal>
                    <Shot
                      {...shots.left}
                      caption="744 UK EVs, grouped by make with search."
                      ratio="1200 / 750"
                    />
                  </Reveal>
                  <Reveal delay={100}>
                    <Shot
                      {...shots.right}
                      caption="Switch to greenest and the chart shows grid carbon instead of price."
                      ratio="1200 / 750"
                    />
                  </Reveal>
                </div>
                <Reveal className="rounded-3xl bg-sky-50 border border-sky-100 px-6 py-10 sm:px-10">
                  <div className="grid grid-cols-2 gap-6 sm:gap-10 max-w-lg mx-auto">
                    <Shot
                      {...shots.mobileA}
                      caption="Greenest window on mobile"
                      ratio="390 / 844"
                      phone
                    />
                    <Shot
                      {...shots.mobileB}
                      caption="Vehicle details and options on mobile"
                      ratio="390 / 844"
                      phone
                    />
                  </div>
                </Reveal>
              </div>
            </section>

            <section id="challenge" className="scroll-mt-24">
              <Reveal>
                <SectionTitle>The challenge</SectionTitle>
                <div className="mt-6 space-y-4 text-ink/75 leading-relaxed max-w-2xl">
                  <p>
                    Most EV owners plug in whenever it&apos;s convenient. But
                    on a tariff like Octopus Agile, the price changes every
                    half hour, and so does how much carbon the grid is putting
                    out. That information lives in two separate APIs, and
                    neither knows anything about your car.
                  </p>
                  <p>Turning it into one answer had two hard parts:</p>
                  <ul className="space-y-3 pl-5 list-disc marker:text-sky-500">
                    <li>
                      <span className="font-semibold text-ink">
                        Showing the data to non-technical people.
                      </span>{" "}
                      My first version was a grid of coloured cells. Time
                      wrapped onto new rows instead of flowing left to right,
                      and you could only read a value by matching its colour
                      to a legend. It made sense to me and to nobody else.
                    </li>
                    <li>
                      <span className="font-semibold text-ink">
                        Planning for data that doesn&apos;t arrive.
                      </span>{" "}
                      Two outside APIs feed every recommendation. Either can be
                      down, slow or return something unexpected, and a missing
                      half hour could quietly produce a window you can&apos;t
                      actually charge in.
                    </li>
                  </ul>
                </div>
              </Reveal>
            </section>

            <section id="solution" className="scroll-mt-24">
              <Reveal>
                <SectionTitle>The solution</SectionTitle>
                <p className="mt-6 text-ink/75 leading-relaxed max-w-2xl">
                  A web app that combines live prices, carbon forecasts and your
                  car&apos;s specs into one recommendation: when to plug in,
                  for how long, and what it will cost.
                </p>
              </Reveal>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {values.map(({ title, body }, i) => (
                  <Reveal key={title} delay={i * 100}>
                    <div className="h-full rounded-3xl bg-sky-50 border border-sky-100 p-6">
                      <h3 className="font-display font-semibold text-lg text-sky-700">
                        {title}
                      </h3>
                      <p className="mt-2 text-sm text-ink/70 leading-relaxed">
                        {body}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>

              <Reveal className="mt-12">
                <h3 className="font-display font-semibold text-xl">
                  Key decisions
                </h3>
              </Reveal>
              <ol className="mt-5 space-y-4">
                {decisions.map(({ title, body, tags }, i) => (
                  <li key={title}>
                    <Reveal className="flex gap-5 rounded-3xl border border-sky-100 bg-white p-6 sm:p-7">
                      <span
                        aria-hidden
                        className="flex-none w-9 h-9 rounded-full bg-sky-200 text-sky-700 font-display font-bold flex items-center justify-center"
                      >
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <h4 className="font-display font-semibold text-lg">
                          {title}
                        </h4>
                        <div className="mt-2 space-y-3 text-ink/70 leading-relaxed">
                          {body.map((para) => (
                            <p key={para}>{para}</p>
                          ))}
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-xs font-medium text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ol>

              <Reveal className="mt-12">
                <h3 className="font-display font-semibold text-xl">
                  Key features
                </h3>
              </Reveal>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {features.map((feature, i) => (
                  <li key={feature}>
                    <Reveal
                      delay={(i % 2) * 80}
                      className="h-full flex gap-3 rounded-2xl border border-sky-100 bg-white p-4"
                    >
                      <span
                        aria-hidden
                        className="mt-0.5 flex-none w-6 h-6 rounded-full bg-sky-200 text-sky-700 text-xs font-bold flex items-center justify-center"
                      >
                        ✓
                      </span>
                      <span className="text-ink/80 leading-relaxed">
                        {feature}
                      </span>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </section>

            <section id="pipeline" className="scroll-mt-24">
              <Reveal>
                <SectionTitle>Data pipeline</SectionTitle>
                <div className="mt-6 space-y-4 text-ink/75 leading-relaxed max-w-2xl">
                  <p>
                    Two paths pull data from Octopus Energy and the Carbon
                    Intensity API. A scheduled pipeline archives the raw
                    responses in S3, and every recommendation fetches fresh
                    data live. Each step knows what to do when the data
                    doesn&apos;t turn up.
                  </p>
                </div>
              </Reveal>

              <div className="mt-8 grid gap-5 md:grid-cols-2">
                <Reveal>
                  <FlowLane
                    title="Scheduled ingest"
                    subtitle="Archives raw data for later"
                    steps={ingestFlow}
                  />
                </Reveal>
                <Reveal delay={100}>
                  <FlowLane
                    title="Live request"
                    subtitle="Runs on every recommendation"
                    steps={requestFlow}
                  />
                </Reveal>
              </div>

              <Reveal className="mt-12">
                <h3 className="font-display font-semibold text-xl">
                  Cleaning the data
                </h3>
              </Reveal>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {cleaning.map((item, i) => (
                  <li key={item}>
                    <Reveal
                      delay={(i % 2) * 80}
                      className="h-full flex gap-3 rounded-2xl border border-sky-100 bg-white p-4"
                    >
                      <span
                        aria-hidden
                        className="mt-0.5 flex-none w-6 h-6 rounded-full bg-sky-200 text-sky-700 text-xs font-bold flex items-center justify-center"
                      >
                        ✓
                      </span>
                      <span className="text-ink/80 leading-relaxed">{item}</span>
                    </Reveal>
                  </li>
                ))}
              </ul>

              <Reveal className="mt-12">
                <h3 className="font-display font-semibold text-xl">
                  When things go wrong
                </h3>
                <dl className="mt-5 divide-y divide-sky-100 rounded-3xl border border-sky-100 bg-white px-6 sm:px-8">
                  {edgeCases.map(({ when, then }) => (
                    <div
                      key={when}
                      className="py-4 sm:grid sm:grid-cols-2 sm:gap-6"
                    >
                      <dt className="font-medium text-ink">{when}</dt>
                      <dd className="mt-1 sm:mt-0 text-ink/70 leading-relaxed">
                        {then}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            </section>

            <section id="research" className="scroll-mt-24">
              <Reveal>
                <SectionTitle>Research summary</SectionTitle>
                <div className="mt-6 space-y-4 text-ink/75 leading-relaxed max-w-2xl">
                  <p>
                    Before building, I looked at where the data would come
                    from. The National Grid&apos;s Carbon Intensity API gives
                    regional and national carbon intensity in gCO₂/kWh, and
                    Octopus Energy publishes its Agile prices in pence per kWh.
                    Both update every 30 minutes and are free to use with no
                    authentication. For the cars, I used the open-ev-data
                    dataset and filtered it to the 744 EVs currently on sale
                    in the UK.
                  </p>
                </div>
              </Reveal>

              <Reveal delay={100}>
                <blockquote className="mt-8 rounded-3xl bg-sky-50 border-l-4 border-sky-300 px-6 py-6 max-w-2xl">
                  <Label>Digging into the data</Label>
                  <div className="mt-3 space-y-4 text-ink/80 leading-relaxed">
                    <p>
                      The two APIs don&apos;t line up neatly. Octopus returns
                      prices newest first, both use timestamps that need
                      normalising, and carbon data can be missing for some
                      slots. Matching them up half hour by half hour was the
                      first real problem to solve.
                    </p>
                  </div>
                </blockquote>
              </Reveal>

              <Reveal delay={100}>
                <div className="mt-6 rounded-3xl border border-sky-100 bg-white px-6 py-6 max-w-2xl">
                  <Label>What I changed</Label>
                  <p className="mt-3 text-ink/80 leading-relaxed">
                    The engine always re-sorts the data instead of trusting the
                    order it arrives in, and it only builds charging windows
                    from unbroken runs of slots. When it&apos;s optimising for
                    carbon, it skips any window with missing carbon data
                    rather than guessing.
                  </p>
                </div>
              </Reveal>
            </section>

            <section id="reflections" className="scroll-mt-24">
              <Reveal>
                <SectionTitle>Reflections</SectionTitle>
              </Reveal>

              <div className="mt-8 space-y-5">
                <Reveal className="rounded-3xl bg-sky-50 border border-sky-100 p-6 sm:p-8">
                  <h3 className="font-display font-semibold text-xl">
                    Key takeaways
                  </h3>
                  <ol className="mt-6 space-y-6">
                    {takeaways.map(({ title, body }, i) => (
                      <li key={title} className="flex gap-4">
                        <span
                          aria-hidden
                          className="flex-none w-8 h-8 rounded-full bg-sky-200 text-sky-700 text-sm font-display font-bold flex items-center justify-center"
                        >
                          {i + 1}
                        </span>
                        <div>
                          <p className="font-display font-semibold text-lg leading-snug">
                            {title}
                          </p>
                          <p className="mt-1.5 text-ink/70 leading-relaxed">
                            {body}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </Reveal>

                <Reveal className="rounded-3xl border border-sky-100 bg-white p-6 sm:p-8">
                  <h3 className="font-display font-semibold text-xl">
                    Next steps
                  </h3>
                  <p className="mt-2 text-ink/60">What I&apos;d build next:</p>
                  <ul className="mt-4 space-y-3">
                    {nextSteps.map(({ emoji, text }) => (
                      <li key={text} className="flex gap-3 text-ink/80 leading-relaxed">
                        <span aria-hidden className="flex-none">
                          {emoji}
                        </span>
                        {text}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>

              <Reveal className="mt-16 text-center">
                <p className="font-display font-semibold text-2xl sm:text-3xl">
                  Thank you for checking out the project{" "}
                  <span aria-hidden>🙌</span>
                </p>
                <Link
                  href="/#case-studies"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-sky-200 hover:bg-sky-300 text-ink text-sm font-medium px-5 py-2.5 transition-colors"
                >
                  <span aria-hidden>←</span> Back to case studies
                </Link>
              </Reveal>
            </section>
          </article>
        </div>
      </div>
    </main>
  );
}
