import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TopBar } from "@/components/chrome/TopBar";
import { Sprite } from "@/components/minime/Sprite";
import { DeviceFrame } from "@/components/work/DeviceFrame";
import { Tilt } from "@/components/work/Tilt";
import { StretchTitle } from "@/components/journey/StretchTitle";
import { getProject, projects } from "@/content/projects";
import type { Project } from "@/content/types";
import { componentName } from "@/lib/cursor";

const PLATFORM_LABEL = { web: "Web app", mobile: "Mobile app", desktop: "Desktop app" } as const;

export function generateStaticParams(): { slug: string }[] {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Page not found" };
  return { title: project.name, description: `${project.pitch} ${project.summary}` };
}

function nextProject(project: Project): Project {
  const index = projects.findIndex((p) => p.slug === project.slug);
  return projects[(index + 1) % projects.length];
}

/** A link with an empty href is still waiting for its URL, so it shows as "coming soon". */
function Links({ project }: { project: Project }) {
  return (
    <ul className="flex flex-wrap gap-3">
      {project.links.map((link) =>
        link.href ? (
          <li key={link.label}>
            <a href={link.href} target="_blank" rel="noreferrer" className="inline-block rounded-full bg-lamp px-6 py-3 font-bold text-ink">
              {link.label}
            </a>
          </li>
        ) : (
          <li key={link.label} className="rounded-full border border-dashed border-line px-6 py-3 text-haze">
            {link.label} <span className="text-sm">(link coming soon)</span>
          </li>
        ),
      )}
    </ul>
  );
}

function Facts({ project }: { project: Project }) {
  return (
    <dl className="mt-16 grid grid-cols-2 gap-x-8 gap-y-8 md:mt-20 md:grid-cols-4">
      {project.facts.map((fact) => (
        <div key={fact.label} className="border-t border-line pt-5">
          <dt className="text-sm text-haze">{fact.label}</dt>
          <dd className="mt-2 text-lg leading-snug text-paper">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Every screen after the hero, each in its frame with a caption. */
function Screens({ project }: { project: Project }) {
  const mobile = project.platform === "mobile";
  return (
    <ul className={`grid gap-x-8 gap-y-14 ${mobile ? "grid-cols-2 md:grid-cols-3" : "md:grid-cols-2"}`}>
      {project.screenshots.slice(1).map((shot) => (
        <li key={shot.src}>
          <figure className={mobile ? "mx-auto max-w-[300px]" : ""}>
            <DeviceFrame
              project={project}
              shot={shot}
              fill
              sizes={mobile ? "(min-width: 768px) 300px, 44vw" : "(min-width: 768px) 44vw, 92vw"}
              className="text-[11px] md:text-[14px]"
            />
            <figcaption className="mt-5 max-w-md text-haze">{shot.caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

/** Shell that never depends on the URL, so navigation stays instant; the project streams in. */
export default function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <>
      <TopBar home="/" />
      <Suspense fallback={<main className="min-h-screen px-[4vw] pt-40" aria-busy="true" />}>
        <ProjectContent params={params} />
      </Suspense>
    </>
  );
}

async function ProjectContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const next = nextProject(project);

  return (
    <main className="px-[4vw] pb-24 pt-32 md:pt-40">
      <Link href="/#chapter-desk" data-cursor="Room" data-cursor-title="My room" className="text-sm text-haze transition-colors hover:text-lamp">
        Back to the room
      </Link>

      <header className="mt-10 grid gap-10 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <div className="flex items-center gap-4">
            {project.logo && (
              <Image src={project.logo} alt="" width={56} height={56} loading="eager" className="h-14 w-14 rounded-[22%] shadow-[0_10px_18px_rgb(3_4_12/0.45)]" />
            )}
            <p className="text-lamp">{PLATFORM_LABEL[project.platform]}</p>
          </div>
          <StretchTitle id="project-title" className="mt-3 text-paper">
            {project.name}
          </StretchTitle>
          <p className="mt-8 max-w-2xl text-2xl leading-snug text-paper md:text-3xl">{project.pitch}</p>
        </div>
        <div className="hidden justify-end md:col-span-4 md:flex">
          <Sprite name="coding" className="w-48" priority />
        </div>
      </header>

      <Tilt className="mt-16 md:mt-24">
        <figure className="grid place-items-center rounded-[36px] bg-dusk px-6 py-14 md:px-16 md:py-20">
          <DeviceFrame
            project={project}
            eager
            withCompanion
            sizes={project.platform === "mobile" ? "(min-width: 768px) 260px, 50vw" : "(min-width: 1024px) 760px, 88vw"}
            className={project.platform === "mobile" ? "w-full max-w-[420px] text-[18px]" : "w-full max-w-[760px] text-[12px] md:text-[22px]"}
          />
          {project.screenshots[0] && (
            <figcaption className="mt-10 max-w-md text-center text-haze md:mt-14">{project.screenshots[0].caption}</figcaption>
          )}
        </figure>
      </Tilt>

      <Facts project={project} />

      <section className="mt-28 grid gap-12 md:grid-cols-12" aria-labelledby="what">
        <h2 id="what" className="type-display text-6xl text-paper [--wdth:84] md:col-span-4 md:text-7xl">
          What it does
        </h2>
        <div className="md:col-span-8">
          <p className="max-w-2xl text-xl leading-relaxed text-paper">{project.summary}</p>
          <ul className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {project.features.map((feature) => (
              <li key={feature} className="flex gap-4 border-t border-line pt-5 text-lg text-paper">
                <span aria-hidden className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-lamp" />
                {feature}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-28 grid gap-12 md:grid-cols-12" aria-labelledby="built">
        <h2 id="built" className="type-display text-6xl text-paper [--wdth:84] md:col-span-4 md:text-7xl">
          Built with
        </h2>
        <ul className="flex flex-wrap content-start gap-3 md:col-span-8">
          {project.stack.map((tool, i) => (
            <li
              key={tool}
              className={`rounded-full px-5 py-2.5 text-lg font-bold text-ink shadow-[0_0_0_3px_var(--color-paper),0_10px_18px_rgb(3_4_12/0.45)] ${i % 2 ? "rotate-2 bg-lamp" : "-rotate-2 bg-paper"}`}
            >
              {tool}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-28" aria-labelledby="screens">
        <h2 id="screens" className="type-display text-6xl text-paper [--wdth:84] md:text-7xl">
          Screens
        </h2>
        <div className="mt-10">
          <Screens project={project} />
        </div>
        <div className="mt-10">
          <Links project={project} />
        </div>
      </section>

      <Link
        href={`/work/${next.slug}`}
        data-cursor={componentName(next.name)}
        data-cursor-title={next.name}
        className="group mt-36 grid gap-8 rounded-[36px] border border-line p-8 transition-colors hover:border-lamp md:grid-cols-12 md:items-center md:p-12"
      >
        <span className="md:col-span-7">
          <span className="block text-haze">Next project</span>
          <span className="type-display mt-3 block text-[16vw] leading-[0.85] text-paper transition-colors [--wdth:79] group-hover:text-lamp md:text-[8vw]">
            {next.name}
          </span>
        </span>
        <span className="md:col-span-5">
          <DeviceFrame project={next} decorative sizes="360px" className="mx-auto w-full max-w-[360px]" />
        </span>
      </Link>
    </main>
  );
}
