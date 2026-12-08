import type { Project } from "./types";

/** Pixel sizes of the exported screenshots in /public/work. */
const PHONE = { width: 1080, height: 2400 } as const;
const SCREEN = { width: 1920, height: 1200 } as const;

/** The live site's host, shown in the browser frame around Way in India's screens. */
const WAY_IN_INDIA_HOST = "wayinindia.com";

// TODO(sandeep): paste the real URLs into the empty `href`s below. Until then each button reads "coming soon".
export const projects: Project[] = [
  {
    slug: "book-reader",
    name: "Book Reader",
    platform: "mobile",
    pitch: "A PDF reader where your highlights and notes travel with the book.",
    summary:
      "Import any PDF and read it like a book: turn the pages, highlight in four colours, write notes in the margin and dog-ear the pages you want to come back to. Share the book and your highlights and notes go with it, so the other person reads it the way you did. Select any word to see what it means, even with no internet.",
    features: [
      "Import any PDF, or open one straight from WhatsApp, Mail or Files",
      "Highlight in four colours and write notes in the margin",
      "Share a book with all your highlights and notes; they merge into the other person's copy",
      "Select a word to see its meaning and hear how it's said, offline",
      "Dog-ears, a ribbon where you stopped, and time left in the book",
      "Your library on shelves from A to Z, with what you're reading up front",
    ],
    stack: ["React Native", "Expo", "TypeScript", "SQLite", "pdf.js", "pdf-lib"],
    facts: [
      { label: "Runs on", value: "Android and iOS" },
      { label: "Works offline", value: "Yes, dictionary included" },
      { label: "Version", value: "1.2" },
      { label: "Built", value: "2026" },
    ],
    links: [
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.sandeep.bookreader" },
      { label: "App Store", href: "" },
    ],
    screenshots: [
      {
        src: "/work/book-reader/reader.webp",
        ...PHONE,
        alt: "A page of The Jungle Book with a yellow and a green highlight, a note marker in the margin, a dog-eared corner and a red ribbon",
        caption: "Highlights, margin notes, dog-ears and a ribbon where you stopped.",
      },
      {
        src: "/work/book-reader/shelf.webp",
        ...PHONE,
        alt: "Book Reader's home screen: a Continue reading row with The Jungle Book, Meditations and Siddhartha, then the library filed from A to Z",
        caption: "Pick up where you stopped. Everything else is shelved A to Z.",
      },
      {
        src: "/work/book-reader/notes.webp",
        ...PHONE,
        alt: "The notes panel for The Jungle Book listing two highlights from page 2, one of them with a note",
        caption: "Every highlight and note in the book, in one list.",
      },
      {
        src: "/work/book-reader/define.webp",
        ...PHONE,
        alt: "The meaning of hydrophobia: its pronunciation, a play button to hear it, and three definitions",
        caption: "Select a word to see what it means and hear it said.",
      },
    ],
    logo: "/work/book-reader/logo.webp",
  },
  {
    slug: "tutor",
    name: "Tutor",
    platform: "desktop",
    pitch: "Notes that quiz you back.",
    summary:
      "Write notes in your own words and Tutor turns them into questions, then asks each one again just before you would forget it. Questions also pop up one at a time on a sticky note on your desktop, so you practise during the day without opening the app. Everything stays on your computer, and it works with or without AI.",
    features: [
      "Topics and sub-topics, with notes that save as you type",
      "AI suggests questions from what you wrote; keep, edit or dismiss each one",
      "Label an image and cover parts of it to quiz yourself",
      "Each question comes back just before you'd forget it (FSRS)",
      "Sticky questions on your desktop, at the pace you choose",
      "Progress: your streak, answers per day and how well you know each topic",
    ],
    stack: ["Tauri", "Rust", "React", "TypeScript", "SQLite", "TipTap", "llama.cpp"],
    facts: [
      { label: "Runs on", value: "macOS and Windows" },
      { label: "Your notes", value: "Stay on your computer" },
      { label: "AI", value: "Built in, Claude, ChatGPT or none" },
      { label: "Built", value: "2026" },
    ],
    links: [{ label: "Download", href: "" }],
    screenshots: [
      {
        src: "/work/tutor/today.webp",
        ...SCREEN,
        alt: "Tutor's Today screen: 11 questions ready, an 18-day streak, three suggested questions and the topics being learned",
        caption: "Today: what's ready, your streak, and questions Tutor suggested.",
      },
      {
        src: "/work/tutor/note.webp",
        ...SCREEN,
        alt: "A note on Rust ownership and borrowing, with the questions made from it in a panel on the right",
        caption: "Write notes in your own words. Their questions sit right alongside.",
      },
      {
        src: "/work/tutor/practice.webp",
        ...SCREEN,
        alt: "A practice card showing the question, the answer typed on the card, the real answer below it, and Forgot, Barely, Got it and Easily buttons",
        caption: "Practise on an index card: write your answer, then compare.",
      },
      {
        src: "/work/tutor/image-covers.webp",
        ...SCREEN,
        alt: "A caching diagram inside a note with labels, a box and a cover over one part, next to questions Tutor suggested",
        caption: "Label an image and cover parts of it. Tutor asks what's underneath.",
      },
      {
        src: "/work/tutor/progress.webp",
        ...SCREEN,
        alt: "The Progress screen: answers today, days in a row, how much is remembered, strong questions, and a 26-week activity grid",
        caption: "Your streak, what you remember, and what you keep forgetting.",
      },
    ],
    companion: {
      src: "/work/tutor/sticky.webp",
      width: 720,
      height: 696,
      alt: "A yellow sticky note on the desktop asking a question, with a box to type the answer and a Show answer button",
      caption: "A question on your desktop, one at a time.",
    },
    logo: "/work/tutor/logo.webp",
  },
  {
    slug: "way-in-india",
    name: "Way in India",
    platform: "web",
    pitch: "India, one state at a time.",
    summary:
      "A guide to India's states, told through their food, festivals, places, people and crafts, and the languages spoken there. When you're ready to go, the trip planner lays out the route stop by stop, with timings, altitude, a budget and what to pack.",
    features: [
      "Every state split into food, festivals, places, people and heritage",
      "The roots and culture behind each place, with photos",
      "Learn the local language with lessons, a quiz and an AI tutor",
      "Trip planner: the route stop by stop, with timings and altitude on a map",
      "Budget, season check, packing list and safety notes for every trip",
      "Local sellers and artisans for each state",
    ],
    stack: ["Next.js", "NestJS", "TypeScript", "PostgreSQL", "Prisma", "Supabase", "MapLibre", "Tailwind CSS"],
    facts: [
      { label: "Runs on", value: "Any browser" },
      { label: "States so far", value: "Uttarakhand" },
      { label: "Languages", value: "Garhwali and Kumaoni" },
      { label: "Built", value: "2026" },
    ],
    links: [{ label: "Visit the site", href: "https://www.wayinindia.com/" }],
    screenshots: [
      {
        src: "/work/way-in-india/state.webp",
        ...SCREEN,
        address: `${WAY_IN_INDIA_HOST}/state/uttarakhand`,
        alt: "Uttarakhand's page: its name in English and Hindi, the tagline Land of the Gods, a photo of Rishikesh, and tabs for food, festivals, places, people and heritage",
        caption: "Each state opens with its story, then splits into topics.",
      },
      {
        src: "/work/way-in-india/food.webp",
        ...SCREEN,
        address: `${WAY_IN_INDIA_HOST}/state/uttarakhand/food`,
        alt: "The traditional cuisine of Uttarakhand, with vegetarian dishes shown as photo cards",
        caption: "Food, festivals, places, people and heritage each get their own pages.",
      },
      {
        src: "/work/way-in-india/festival.webp",
        ...SCREEN,
        address: `${WAY_IN_INDIA_HOST}/state/uttarakhand/festivals/harela`,
        alt: "The Harela festival page: it falls in July, lasts ten days, and has a painting of a woman holding a pot of young sprouts",
        caption: "Every festival: when it falls, how long it runs and why it matters.",
      },
      {
        src: "/work/way-in-india/trip-route.webp",
        ...SCREEN,
        address: `${WAY_IN_INDIA_HOST}/trip-planner`,
        alt: "The trip planner's route from Delhi to Kedarnath, stop by stop with times and altitudes, next to a map of the route",
        caption: "Plan a trip: the route stop by stop, with timings and altitude, on a map.",
      },
      {
        src: "/work/way-in-india/trip-summary.webp",
        ...SCREEN,
        address: `${WAY_IN_INDIA_HOST}/trip-planner`,
        alt: "Journey analytics for the trip: 516 km, 14 hours 55 minutes, 11 stops, highest point 3583 m, time by mode and an estimated budget",
        caption: "Distance, time, budget, and whether it's the right season to go.",
      },
    ],
    logo: "/work/way-in-india/logo.svg",
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
