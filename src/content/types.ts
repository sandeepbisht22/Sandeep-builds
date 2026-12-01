export type Platform = "web" | "mobile" | "desktop";

export interface ExternalLink {
  label: string;
  /** Project links: leave it "" until the real URL exists; the button then reads "coming soon". */
  href: string;
  /** True while the real URL hasn't been provided yet. */
  placeholder?: boolean;
}

/** A real screen of the app, captured from the running project. */
export interface Screenshot {
  /** Path under /public. */
  src: string;
  /** What the screen shows, for screen readers. */
  alt: string;
  /** One line shown under the screen. */
  caption: string;
  /** Pixel size of the file. */
  width: number;
  height: number;
  /** Web apps only: the page's address, shown in the browser frame. */
  address?: string;
}

/** A short fact shown under the hero, e.g. { label: "Runs on", value: "macOS and Windows" }. */
export interface ProjectFact {
  label: string;
  value: string;
}

export interface Project {
  slug: string;
  name: string;
  platform: Platform;
  /** One line that says what it is. */
  pitch: string;
  /** Two or three sentences in plain words. */
  summary: string;
  features: string[];
  stack: string[];
  facts: ProjectFact[];
  /** Store listings, downloads or the live site. */
  links: ExternalLink[];
  /** The first one is the hero; the rest fill the Screens section. */
  screenshots: Screenshot[];
  /** A small second window floating over the hero (Tutor's sticky question). */
  companion?: Screenshot;
  /** Path under /public: the app icon. */
  logo?: string;
}

export interface CareerStop {
  id: "college" | "quark" | "dew";
  from: number;
  to: number | "now";
  place: string;
  role: string;
  note: string;
}

export interface SkillGroup {
  id: string;
  name: string;
  /** Shown as "learning" on the site. */
  learning?: boolean;
  skills: string[];
}

export interface Book {
  title: string;
  author: string;
}

export interface Trek {
  name: string;
  /** e.g. "May 2024" */
  when?: string;
  /** e.g. "3,800 m" */
  altitude?: string;
}

export interface Interests {
  football: { club: string; player: string; number: number; position: string };
  cricket: { team: string; players: string[]; role: string; number: number };
  music: { artist: string; track: string; link?: string };
  anime: { title: string; native: string }[];
  books: { favourites: Book[]; favouriteWriter: string };
  travel: { base: string; region: string; treks: Trek[] };
}

export interface SiteInfo {
  name: string;
  firstName: string;
  lastName: string;
  role: string;
  company: string;
  city: string;
  timeZone: string;
  tagline: string;
  intro: string;
  email: string;
  socials: ExternalLink[];
}
