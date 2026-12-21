import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { SiGithub } from "react-icons/si";
import type { projects } from "@/data/projects";
export default function Project({
  item: x,
}: {
  item: (typeof projects)[number];
}) {
  return (
    <article className="project split" data-swarm-section={`project-${x.id}`}>
      <figure>
        <div className="browser">
          <div>● ● ●</div>
          <Image
            src={x.image}
            alt={x.title + " interface concept"}
            width={800}
            height={500}
          />
        </div>
        <figcaption>Interface concept</figcaption>
      </figure>
      <div>
        <small>
          {x.category}
          {x.development && " · In Development"}
        </small>
        <h3>{x.title}</h3>
        <p>{x.description}</p>
        {x.focus.length > 0 && (
          <details>
            <summary>Development focus</summary>
            {x.focus.map((f) => (
              <p key={f}>{f}</p>
            ))}
          </details>
        )}
        <div className="tags">
          {x.tools.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div className="links">
          {x.links.map((l) => (
            <a key={l.url} href={l.url}>
              {l.label === "Frontend" ? (
                <ExternalLink size={16} />
              ) : (
                <SiGithub />
              )}
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}
