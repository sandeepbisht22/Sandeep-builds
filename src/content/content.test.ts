import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chapters, chapterIndex, getChapter } from "@/lib/chapters";
import { outfits } from "@/components/minime/outfits";
import { career } from "./career";
import { interests } from "./interests";
import { getProject, projects } from "./projects";
import { site } from "./site";
import { skillGroups } from "./skills";
import type { Screenshot } from "./types";

interface PixelSize {
  width: number;
  height: number;
}

function publicFile(src: string): string {
  return join(process.cwd(), "public", src);
}

/** Pixel size from a WebP file's header (lossy VP8, lossless VP8L or extended VP8X). */
function webpSize(file: string): PixelSize {
  const b = readFileSync(file);
  if (b.toString("ascii", 0, 4) !== "RIFF" || b.toString("ascii", 8, 12) !== "WEBP") throw new Error(`${file} is not a WebP file`);
  const chunk = b.toString("ascii", 12, 16);
  if (chunk === "VP8X") return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
  if (chunk === "VP8 ") return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  if (chunk === "VP8L") {
    const bits = b.readUInt32LE(21);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
  }
  throw new Error(`${file} has an unknown WebP chunk ${chunk}`);
}

const allShots: Screenshot[] = projects.flatMap((p) => (p.companion ? [...p.screenshots, p.companion] : p.screenshots));

describe("projects", () => {
  it("have unique, URL-safe slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("cover web, mobile and desktop", () => {
    expect(new Set(projects.map((p) => p.platform))).toEqual(new Set(["web", "mobile", "desktop"]));
  });

  it("each have a name, a pitch, a summary, features and a stack", () => {
    for (const project of projects) {
      expect(project.name.length).toBeGreaterThan(0);
      expect(project.pitch.length).toBeGreaterThan(0);
      expect(project.summary.length).toBeGreaterThan(project.pitch.length);
      expect(project.features.length).toBeGreaterThan(0);
      expect(project.stack.length).toBeGreaterThan(0);
    }
  });

  it("can be looked up by slug", () => {
    expect(getProject("tutor")?.name).toBe("Tutor");
    expect(getProject("missing")).toBeUndefined();
  });

  it("each list a few facts, every one with a label and a value", () => {
    for (const project of projects) {
      expect(project.facts.length).toBeGreaterThanOrEqual(3);
      for (const fact of project.facts) {
        expect(fact.label.length).toBeGreaterThan(0);
        expect(fact.value.length).toBeGreaterThan(0);
      }
    }
  });

  it("have links that are either waiting for a URL or point to https", () => {
    for (const project of projects) {
      expect(project.links.length).toBeGreaterThan(0);
      for (const link of project.links) {
        expect(link.label.length).toBeGreaterThan(0);
        expect(link.href).toMatch(/^$|^https:\/\//);
      }
    }
  });
});

describe("project screenshots", () => {
  it("give every project at least four screens", () => {
    for (const project of projects) expect(project.screenshots.length).toBeGreaterThanOrEqual(4);
  });

  it("each say what they show and carry a caption", () => {
    for (const shot of allShots) {
      expect(shot.alt.length).toBeGreaterThan(30);
      expect(shot.caption.length).toBeGreaterThan(10);
    }
  });

  it("point at files in public with their real pixel size", () => {
    for (const shot of allShots) {
      expect(existsSync(publicFile(shot.src))).toBe(true);
      expect({ src: shot.src, ...webpSize(publicFile(shot.src)) }).toEqual({ src: shot.src, width: shot.width, height: shot.height });
    }
  });

  it("float a companion window only over desktop apps", () => {
    for (const project of projects.filter((p) => p.companion)) expect(project.platform).toBe("desktop");
  });

  it("show web apps with the page address in the browser frame", () => {
    for (const project of projects.filter((p) => p.platform === "web")) {
      for (const shot of project.screenshots) expect(shot.address).toMatch(/^[a-z0-9.-]+\.[a-z]+\//);
    }
  });

  it("come with a logo that exists", () => {
    for (const project of projects) {
      expect(project.logo).toBeDefined();
      expect(existsSync(publicFile(project.logo ?? ""))).toBe(true);
    }
  });
});

describe("career", () => {
  it("runs in order from college to now", () => {
    expect(career.map((s) => s.id)).toEqual(["college", "quark", "dew"]);
    for (let i = 1; i < career.length; i++) expect(career[i].from).toBeGreaterThanOrEqual(career[i - 1].from);
    expect(career.at(-1)?.to).toBe("now");
  });
});

describe("chapters", () => {
  it("start in the room and end at the window", () => {
    expect(chapters[0].id).toBe("room");
    expect(chapters.at(-1)?.id).toBe("window");
  });

  it("dress mini-me in outfits that exist", () => {
    for (const chapter of chapters) expect(outfits[chapter.outfit]).toBeDefined();
  });

  it("can be looked up, and unknown ids fail loudly", () => {
    expect(getChapter("desk").title).toBe("Things I've built");
    expect(chapterIndex("kit")).toBe(3);
    expect(() => getChapter("attic" as never)).toThrow("Unknown chapter");
  });
});

describe("site and interests", () => {
  it("has a contact email and socials that point to a profile, not a bare homepage", () => {
    expect(site.email).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
    for (const social of site.socials) expect(social.href).toMatch(/^https:\/\/[^/]+\/[^/]+/);
  });

  it("keeps the number 7 for both sports", () => {
    expect(interests.football.number).toBe(7);
    expect(interests.cricket.number).toBe(7);
  });

  it("lists every skill once", () => {
    const all = skillGroups.flatMap((g) => g.skills);
    expect(new Set(all).size).toBe(all.length);
  });
});
