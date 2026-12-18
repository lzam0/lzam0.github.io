import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Contents from "@/components/Contents";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "ASL Hand Gesture Recognition case study — Leihl Zambrano",
  description:
    "Training three models to read ASL letters from hand photos, and the five machine learning skills it taught me.",
};

const GITHUB_URL = "https://github.com/lzam0/Evaluating-Machine-Learning-Models";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "highlights", label: "Highlights" },
  { id: "challenge", label: "The challenge" },
  { id: "solution", label: "The 5 skills" },
  { id: "results", label: "Results" },
  { id: "research", label: "Research summary" },
  { id: "reflections", label: "Reflections" },
];

const details: { label: string; lines: string[]; badge?: boolean }[] = [
  {
    label: "Role",
    lines: [
      "University Group Project",
      "Machine Learning Developer: data extraction and supervised learning",
      "Python, scikit-learn, MediaPipe, NumPy, Pandas, PCA, t-SNE, K-Means",
    ],
  },
  { label: "Platform", lines: ["Machine learning pipeline", "Python, run locally"] },
  { label: "Timeline", lines: ["November 2025 – January 2026"] },
  { label: "Status", lines: ["Completed"], badge: true },
  {
    label: "Deliverables",
    lines: [
      "Development",
      "Landmark Extraction, Data Cleaning, KNN From Scratch, Model Comparison, Hyperparameter Tuning, Clustering Analysis",
    ],
  },
];

const stats = [
  { value: "3,648", label: "hand photos" },
  { value: "10", label: "letters, A to J" },
  { value: "63", label: "numbers per hand" },
  { value: "96.35%", label: "test accuracy" },
];

const values = [
  {
    title: "Numbers, not pixels",
    body: "Every photo becomes 21 points on the hand. The models never see an image.",
  },
  {
    title: "A fair test",
    body: "One set to learn from, one to tune on, and one the models only see at the very end.",
  },
  {
    title: "Three models, one race",
    body: "A decision tree, a random forest and a KNN I wrote from scratch, all on the same data.",
  },
];

type Skill = {
  title: string;
  idea: string;
  body: string[];
  code: string;
  tags: string[];
};

const skills: Skill[] = [
  {
    title: "Feature extraction",
    idea: "Models don't see photos. They see numbers.",
    body: [
      "I used Google's MediaPipe hand landmarker to find 21 points on each hand: the wrist, then four points up every finger. Each point has an x, y and z (depth), so every photo turns into one row of 63 numbers.",
      "Raw coordinates still say where the hand was in the photo, not what shape it made. So I moved every point relative to the wrist and scaled it by the distance from the wrist to the middle knuckle. Now a big hand close to the camera and a small hand far away look the same to the model.",
    ],
    code: `import mediapipe as mp
import numpy as np
from mediapipe.tasks.python import BaseOptions, vision

detector = vision.HandLandmarker.create_from_options(
    vision.HandLandmarkerOptions(
        base_options=BaseOptions(model_asset_path="hand_landmarker.task"),
        num_hands=1,
    )
)
hand = detector.detect(mp.Image.create_from_file("A_001.jpg")).hand_landmarks[0]

pts = np.array([(p.x, p.y, p.z) for p in hand])  # 21 points x 3 = 63 numbers
pts -= pts[0]                    # centre on the wrist
pts /= np.linalg.norm(pts[9])    # scale by wrist to middle knuckle`,
    tags: ["MediaPipe", "NumPy", "Pandas"],
  },
  {
    title: "The split",
    idea: "Test a model on data it trained on and you're marking your own homework.",
    body: [
      "First I locked away 20% of the data as the test set, the final exam. No model sees it until the very end. If you keep checking it while you tune, you slowly tune to the exam and the score stops meaning anything.",
      "For the KNN tuning, I split the other 80% again: 60% to learn from and a separate 20% validation set kept to one side. The decision tree and random forest trained on the full 80% instead and were tuned with 5-fold cross-validation (more on that in skill 4). All three were then scored once on the same 20% test set.",
    ],
    code: `from sklearn.model_selection import train_test_split

# Lock away 20% as the test set (the final exam)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=2
)
# Tree and forest: train on all 80%, tune with 5-fold cross-validation

# KNN tuning: split the 80% again -> 60% train, 20% validation
X_knn, X_val, y_knn, y_val = train_test_split(
    X_train, y_train, test_size=0.25, random_state=2
)`,
    tags: ["scikit-learn", "60 / 20 / 20 for KNN", "80 / 20 for tree and forest"],
  },
  {
    title: "Model selection",
    idea: "Why bet on one model when you can race three?",
    body: [
      "A decision tree asks a chain of yes or no questions about the numbers. A random forest grows lots of trees on different slices of the data and lets them vote. KNN (k-nearest neighbours) finds the hands in the training set that look most like the new one and copies their letter.",
      "I wrote the KNN from scratch in plain Python, distance maths and all, so I understood exactly what it was doing. Then I raced it against scikit-learn's tree and forest on the same test set.",
    ],
    code: `from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
from sklearn.tree import DecisionTreeClassifier
from knn_from_scratch import KNN  # my own, no scikit-learn

models = {
    "Decision tree": DecisionTreeClassifier(),
    "Random forest": RandomForestClassifier(),
    "KNN (from scratch)": KNN(k=3, distance_metric="euclidean"),
}
for name, model in models.items():
    model.fit(X_train, y_train)
    print(name, accuracy_score(y_test, model.predict(X_test)))  # once, after tuning`,
    tags: ["Decision Tree", "Random Forest", "KNN from scratch"],
  },
  {
    title: "Overfitting and tuning",
    idea: "A model can ace its training data and still fail on a hand it's never seen.",
    body: [
      "That's overfitting: it memorised the answers instead of learning the shapes. A decision tree with no depth limit can fit its training data almost perfectly, which tells you nothing about new hands. The tell is a big gap between the training score and the score on data it hasn't seen.",
      "The fix is tuning the hyperparameters, the settings you choose before training. For the tree and forest I used GridSearchCV on the 80% training data: tree depths of 3, 5, 10, 20 and no limit, and forests of 50, 75, 100 and 200 trees. For my KNN I wrote the search myself on the 60% split: k of 3, 5, 10, 25 and 50, with Euclidean and Manhattan distance. k = 3 with Euclidean distance came out on top.",
      "Every combination was scored with 5-fold cross-validation: train on four fifths of the training data, check on the last fifth, and repeat five times so every fifth gets a turn.",
    ],
    code: `from sklearn.model_selection import GridSearchCV

grid = GridSearchCV(
    RandomForestClassifier(),
    {"n_estimators": [50, 75, 100, 200], "max_depth": [None, 10, 15, 20]},
    cv=5,  # 5-fold cross-validation
)
grid.fit(X_train, y_train)
best = grid.best_estimator_

# Training score vs cross-validation score: a big gap = overfitting
print(best.score(X_train, y_train), grid.best_score_)`,
    tags: ["GridSearchCV", "5-fold cross-validation", "Hyperparameters"],
  },
  {
    title: "Supervised vs unsupervised",
    idea: "Supervised learns from answers. Unsupervised has to find the groups itself.",
    body: [
      "Everything above is supervised: every photo is tagged with its letter, and the model learns from those answers.",
      "To see if the letters form natural groups on their own, our group hid the labels and ran K-Means and hierarchical clustering with 10 clusters, then plotted the data in 2D with PCA and t-SNE. The clusters only partly matched the real letters (an Adjusted Rand Index of 0.32, where 1 is a perfect match and 0 is random), because some hand shapes are very close to each other.",
    ],
    code: `from sklearn.cluster import KMeans
from sklearn.metrics import adjusted_rand_score

groups = KMeans(n_clusters=10, n_init=10).fit_predict(X)  # labels never used

# How well do the groups line up with the real letters?
print(adjusted_rand_score(y, groups))  # 1 = perfect, 0 = random. Mine: 0.32`,
    tags: ["K-Means", "Hierarchical clustering", "PCA", "t-SNE"],
  },
];

const features = [
  "Turns a hand photo into 63 numbers with MediaPipe",
  "Cleans hand position and size out of the data",
  "KNN classifier written from scratch in plain Python",
  "Decision tree and random forest with tuned settings",
  "5-fold cross-validation for every setting tried",
  "Accuracy, precision, recall and F1 for each model",
  "Confusion matrix to see which letters get mixed up",
  "Clustering and 2D plots to explore the data without labels",
];

const results = [
  { model: "Random forest", accuracy: "96.35%", precision: "0.965", recall: "0.964", f1: "0.964", best: true },
  { model: "KNN (from scratch)", accuracy: "96.21%", precision: "0.963", recall: "0.963", f1: "0.963" },
  { model: "Decision tree", accuracy: "94.53%", precision: "0.945", recall: "0.947", f1: "0.946" },
];

const letters = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

// Random forest on the test set: rows are the real letter, columns are what it guessed.
const matrix = [
  [74, 0, 0, 0, 1, 0, 0, 0, 0, 0],
  [0, 69, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 2, 50, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 65, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 62, 1, 0, 0, 0, 0],
  [0, 1, 1, 0, 0, 88, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 70, 1, 0, 2],
  [0, 0, 1, 0, 0, 0, 1, 65, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 74, 5],
  [1, 0, 0, 0, 0, 0, 1, 0, 6, 70],
];
const maxCell = 88;

const takeaways = [
  {
    title: "You don't need to know AI before you start",
    body: "I went into this module knowing almost nothing about machine learning. Working through one real problem, step by step, taught me more than any tutorial had.",
  },
  {
    title: "The data matters more than the model",
    body: "Centring and scaling the hand did more for the results than any setting I tuned. All three models landed within two points of each other once the features were right.",
  },
  {
    title: "Never mark your own homework",
    body: "Keeping a test set the models never touched until the end is the only reason I trust the 96.35%.",
  },
  {
    title: "Race your models",
    body: "The random forest won, but my from-scratch KNN finished only 0.14 points behind it. I wouldn't have known that without trying all three.",
  },
  {
    title: "Read the mistakes, not just the score",
    body: "11 of the forest's 26 mistakes were I and J. In ASL, J is the I handshape drawn through the air, so a still photo can't show the difference. That's a limit of the data, and no amount of tuning fixes it.",
  },
  {
    title: "Labels make a huge difference",
    body: "With answers, the models were right 96% of the time. Without them, clustering only partly found the letters. Hand shapes that look alike end up in the same group.",
  },
];

const nextSteps = [
  { emoji: "🎥", text: "Train on short video clips instead of photos, so movement letters like J (and later Z) can be told apart" },
  { emoji: "✋", text: "Grow from 10 letters to the full alphabet" },
  { emoji: "📷", text: "A live webcam demo that spells out letters as you sign them" },
];

const img = "/images/projects/asl-gesture-recognition";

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
  contain = false,
}: {
  src: string;
  alt: string;
  caption: string;
  ratio: string;
  phone?: boolean;
  contain?: boolean;
}) {
  return (
    <figure>
      <div
        className={`relative overflow-hidden border border-sky-100 shadow-lg shadow-sky-100/60 ${
          phone ? "rounded-[2rem] border-4 border-white bg-sky-50" : "rounded-2xl bg-white"
        }`}
        style={{ aspectRatio: ratio }}
      >
        <Image
          src={`${img}/${src}`}
          alt={alt}
          fill
          className={contain ? "object-contain p-2" : "object-cover object-top"}
          sizes={phone ? "(max-width: 640px) 45vw, 260px" : "(max-width: 1024px) 100vw, 760px"}
        />
      </div>
      <figcaption className="mt-3 text-sm text-ink/50">{caption}</figcaption>
    </figure>
  );
}

function ConfusionMatrix() {
  return (
    <div className="overflow-x-auto">
      <table className="mx-auto border-separate border-spacing-1 text-xs sm:text-sm">
        <thead>
          <tr>
            <th className="w-6" />
            {letters.map((l) => (
              <th key={l} className="w-7 sm:w-10 font-semibold text-ink/50">
                {l}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, r) => (
            <tr key={letters[r]}>
              <th className="pr-1 font-semibold text-ink/50">{letters[r]}</th>
              {row.map((v, c) => {
                const alpha = v === 0 ? 0 : Math.max(0.12, v / maxCell);
                const ij = (letters[r] === "I" && letters[c] === "J") || (letters[r] === "J" && letters[c] === "I");
                return (
                  <td
                    key={c}
                    className={`h-7 sm:h-10 rounded-md text-center tabular-nums ${
                      ij ? "ring-2 ring-sky-500" : ""
                    } ${alpha > 0.5 ? "text-white font-semibold" : v ? "text-ink/80" : "text-ink/20"}`}
                    style={{ backgroundColor: v ? `rgba(59, 155, 230, ${alpha})` : "#f3f9ff" }}
                  >
                    {v}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-center text-xs text-ink/50">
        Rows: the real letter. Columns: the model&apos;s guess. Ringed: I and J mixed up.
      </p>
    </div>
  );
}

export default function AslGestureRecognitionCaseStudy() {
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
            ASL Hand Gesture Recognition:{" "}
            <span className="text-sky-500">teaching a model to read sign language letters</span>
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-sky-200 hover:bg-sky-300 text-ink text-sm font-medium px-5 py-2.5 transition-colors"
            >
              View on GitHub <span aria-hidden>↗</span>
            </a>
          </div>
        </Reveal>

        <Reveal delay={140} className="mt-8 max-w-3xl">
          <div className="rounded-3xl bg-sky-50 border border-sky-100 px-6 py-5">
            <p className="font-display font-semibold text-lg">
              Here from the reel? <span aria-hidden>👋</span>
            </p>
            <p className="mt-1 text-ink/70 leading-relaxed">
              These are my notes on all five skills, with the real numbers and a minimal code
              example for each.{" "}
              <a href="#solution" className="font-medium text-sky-700 underline underline-offset-4">
                Jump to the 5 skills
              </a>
            </p>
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
                      This started as coursework for my Artificial Intelligence module at
                      university. We started by taking photos of our own hands signing the ASL
                      letters A to J, and the module team added extra data of their own on top,
                      which made it messier and less even. The job: work out which letter each
                      photo shows. Going in, I didn&apos;t really know anything about AI.
                    </p>
                    <p>
                      It was a group project with two teammates. My part was the data
                      extraction, working out how to turn each photo into the key points on the
                      hand, and the supervised learning: building, tuning and comparing the three
                      models.
                    </p>
                    <p>
                      The finished project takes a photo of a hand signing a letter from A to J
                      and predicts which letter it is. Getting there meant comparing three models,
                      tuning them properly, and testing whether the letters form groups on their
                      own. Those steps taught me the five skills below, and they&apos;re what made
                      AI finally click for me.
                    </p>
                  </div>
                </Reveal>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {stats.map(({ value, label }, i) => (
                    <Reveal key={label} delay={i * 80}>
                      <div className="h-full rounded-3xl border border-sky-100 bg-white p-5 text-center">
                        <p className="font-display font-bold text-2xl sm:text-3xl text-sky-700">
                          {value}
                        </p>
                        <p className="mt-1 text-sm text-ink/60">{label}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </section>

            <section id="highlights" className="scroll-mt-24">
              <Reveal>
                <SectionTitle>Highlights</SectionTitle>
              </Reveal>

              <div className="mt-8 space-y-8">
                <Reveal>
                  <figure>
                    <div className="rounded-2xl border border-sky-100 bg-white shadow-lg shadow-sky-100/60 p-4 sm:p-8">
                      <ConfusionMatrix />
                    </div>
                    <figcaption className="mt-3 text-sm text-ink/50">
                      The random forest on 713 hands it had never seen: 687 right, 26 wrong.
                    </figcaption>
                  </figure>
                </Reveal>
                <div className="grid gap-8 sm:grid-cols-2">
                  <Reveal>
                    <Shot
                      src="cleaning.jpg"
                      alt="Scatter plots of the raw wrist positions and the cleaned features"
                      caption="Before and after cleaning: hand position in the photo vs the hand's shape."
                      ratio="1200 / 450"
                      contain
                    />
                  </Reveal>
                  <Reveal delay={100}>
                    <Shot
                      src="clusters.jpg"
                      alt="K-Means clusters plotted in 2D with t-SNE"
                      caption="K-Means groups with the labels hidden, plotted with t-SNE."
                      ratio="1200 / 1029"
                      contain
                    />
                  </Reveal>
                </div>
                <Reveal className="rounded-3xl bg-sky-50 border border-sky-100 px-6 py-10 sm:px-10">
                  <div className="grid grid-cols-2 gap-6 sm:gap-10 max-w-lg mx-auto">
                    <Shot
                      src="reel-title.jpg"
                      alt="Still from the reel: 1. Feature Extraction"
                      caption="From the reel: skill 1"
                      ratio="1080 / 1920"
                      phone
                    />
                    <Shot
                      src="reel-winner.jpg"
                      alt="Still from the reel: the random forest's trees voting"
                      caption="From the reel: our winner"
                      ratio="1080 / 1920"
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
                    A model can&apos;t look at a photo of a hand the way we do. And the same letter
                    never looks the same twice: different people, different hand sizes, and the hand
                    sitting in a different part of the frame every time.
                  </p>
                  <p>Getting a result I could trust came down to three problems:</p>
                  <ul className="space-y-3 pl-5 list-disc marker:text-sky-500">
                    <li>
                      <span className="font-semibold text-ink">Turning photos into something a model can use.</span>{" "}
                      Raw pixels are huge and full of things that don&apos;t matter, like the
                      background and the lighting.
                    </li>
                    <li>
                      <span className="font-semibold text-ink">Not fooling myself.</span> It&apos;s
                      easy to get a great score by testing a model on data it has already seen, or
                      by tuning it until it fits one test set.
                    </li>
                    <li>
                      <span className="font-semibold text-ink">Letters that look alike.</span> Some
                      handshapes are very close, and J is the I handshape plus a movement, which a
                      single photo can&apos;t capture.
                    </li>
                  </ul>
                </div>
              </Reveal>
            </section>

            <section id="solution" className="scroll-mt-24">
              <Reveal>
                <SectionTitle>The 5 skills</SectionTitle>
                <p className="mt-6 text-ink/75 leading-relaxed max-w-2xl">
                  A pipeline that turns each photo into 63 numbers, cleans them, splits them
                  fairly, and races three models against each other. Each step taught me one of
                  these five skills. The code under each one is a minimal version to show the
                  idea; the full project is on GitHub.
                </p>
              </Reveal>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {values.map(({ title, body }, i) => (
                  <Reveal key={title} delay={i * 100}>
                    <div className="h-full rounded-3xl bg-sky-50 border border-sky-100 p-6">
                      <h3 className="font-display font-semibold text-lg text-sky-700">{title}</h3>
                      <p className="mt-2 text-sm text-ink/70 leading-relaxed">{body}</p>
                    </div>
                  </Reveal>
                ))}
              </div>

              <ol className="mt-12 space-y-4">
                {skills.map(({ title, idea, body, code, tags }, i) => (
                  <li key={title}>
                    <Reveal className="flex gap-5 rounded-3xl border border-sky-100 bg-white p-6 sm:p-7">
                      <span
                        aria-hidden
                        className="hidden sm:flex flex-none w-9 h-9 rounded-full bg-sky-200 text-sky-700 font-display font-bold items-center justify-center"
                      >
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display font-semibold text-xl">
                          <span className="sm:hidden text-sky-500">{i + 1}. </span>
                          {title}
                        </h3>
                        <p className="mt-1 font-medium text-sky-700">{idea}</p>
                        <div className="mt-3 space-y-3 text-ink/70 leading-relaxed">
                          {body.map((para) => (
                            <p key={para}>{para}</p>
                          ))}
                        </div>
                        <pre className="mt-5 overflow-x-auto rounded-2xl bg-ink text-sky-50 text-[13px] leading-relaxed p-4">
                          <code>{code}</code>
                        </pre>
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
                <h3 className="font-display font-semibold text-xl">Key features</h3>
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
                      <span className="text-ink/80 leading-relaxed">{feature}</span>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </section>

            <section id="results" className="scroll-mt-24">
              <Reveal>
                <SectionTitle>Results</SectionTitle>
                <p className="mt-6 text-ink/75 leading-relaxed max-w-2xl">
                  All three models scored on the same test set, after tuning. The random forest
                  won: a forest of trees voting beat one tree guessing.
                </p>
              </Reveal>

              <Reveal delay={100} className="mt-8">
                <div className="overflow-x-auto rounded-3xl border border-sky-100 bg-white">
                  <table className="w-full min-w-[520px] text-left">
                    <thead>
                      <tr className="border-b border-sky-100">
                        {["Model", "Accuracy", "Precision", "Recall", "F1"].map((h) => (
                          <th key={h} className="px-5 py-4">
                            <Label>{h}</Label>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-100">
                      {results.map((r) => (
                        <tr key={r.model} className={r.best ? "bg-sky-50" : ""}>
                          <td className="px-5 py-4 font-semibold">
                            {r.model}
                            {r.best && (
                              <span className="ml-2 text-xs font-medium text-sky-700 bg-white border border-sky-200 px-2 py-0.5 rounded-full">
                                Winner
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-4 tabular-nums font-semibold text-sky-700">{r.accuracy}</td>
                          <td className="px-5 py-4 tabular-nums text-ink/70">{r.precision}</td>
                          <td className="px-5 py-4 tabular-nums text-ink/70">{r.recall}</td>
                          <td className="px-5 py-4 tabular-nums text-ink/70">{r.f1}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Reveal>

              <Reveal delay={100}>
                <blockquote className="mt-8 rounded-3xl bg-sky-50 border-l-4 border-sky-300 px-6 py-6 max-w-2xl">
                  <Label>What the mistakes show</Label>
                  <p className="mt-3 text-ink/80 leading-relaxed">
                    Of the forest&apos;s 26 mistakes, 11 were I and J mixed up. In ASL, J is the I
                    handshape with the little finger drawing a J in the air. A single photo
                    can&apos;t capture that movement, so this is a limit of the data, not of the
                    model.
                  </p>
                </blockquote>
              </Reveal>
            </section>

            <section id="research" className="scroll-mt-24">
              <Reveal>
                <SectionTitle>Research summary</SectionTitle>
                <div className="mt-6 space-y-4 text-ink/75 leading-relaxed max-w-2xl">
                  <p>
                    The dataset started with photos we took of our own hands signing A to J. The
                    module team then mixed in extra data of their own, which from what I could tell
                    was there to make it messier, like real-world data. It ended up with 3,648
                    photos, but not evenly: between 293 and 414 per letter. Before training
                    anything, I looked at how MediaPipe
                    describes a hand: 21 landmarks, each with an x and y scaled to the image and a
                    z for depth relative to the wrist.
                  </p>
                </div>
              </Reveal>

              <Reveal delay={100}>
                <blockquote className="mt-8 rounded-3xl bg-sky-50 border-l-4 border-sky-300 px-6 py-6 max-w-2xl">
                  <Label>Digging into the data</Label>
                  <p className="mt-3 text-ink/80 leading-relaxed">
                    Plotting the raw wrist positions showed hands spread all over the frame, with
                    the letters mixed together. Left like that, a model could learn where the hand
                    happened to be in the photo instead of the shape it was making.
                  </p>
                </blockquote>
              </Reveal>

              <Reveal delay={100}>
                <div className="mt-6 rounded-3xl border border-sky-100 bg-white px-6 py-6 max-w-2xl">
                  <Label>What I changed</Label>
                  <p className="mt-3 text-ink/80 leading-relaxed">
                    I made every point relative to the wrist and scaled each hand by the distance
                    from the wrist to the middle knuckle. That removed position and size, so only
                    the shape of the hand was left for the models to learn from.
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
                  <h3 className="font-display font-semibold text-xl">Key takeaways</h3>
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
                          <p className="font-display font-semibold text-lg leading-snug">{title}</p>
                          <p className="mt-1.5 text-ink/70 leading-relaxed">{body}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </Reveal>

                <Reveal className="rounded-3xl border border-sky-100 bg-white p-6 sm:p-8">
                  <h3 className="font-display font-semibold text-xl">Next steps</h3>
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
                  Thank you for checking out the project <span aria-hidden>🙌</span>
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
