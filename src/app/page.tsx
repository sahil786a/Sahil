import Image from "next/image";
import { ArrowRight, ArrowUpRight, ArrowUp, GraduationCap } from "lucide-react";
import { portfolio as p } from "@/data/portfolio";
import { projects } from "@/data/projects";
import { skills } from "@/data/skills";
import Hero from "@/components/ui/orbit-cards-hero";
import Heading from "@/components/ui/section-heading";
import Project from "@/components/ui/project-card";
import Tech from "@/components/ui/technology-icon";
import SwarmRebuild from "@/components/animations/swarm-rebuild";

const { experience, education } = p;
export default function Home() {
  const connect = p.email ? "mailto:" + p.email : p.linkedin || p.github;
  return (
    <>
      <main>
        <Hero />
        <SwarmRebuild />
        <section id="about" className="wrap split">
          <div data-swarm-section="about-intro">
            <Heading
              label="01 / ABOUT ME"
              title="Curiosity drives me.|Code defines me."
            />
            <Image
              className="desk"
              width={1024}
              height={680}
              src="/images/about/desk.webp"
              alt="Sunlit workspace with a laptop"
            />
          </div>
          <div className="bio" data-swarm-section="about-bio">
            {p.about.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <div className="tags">
              <span title={p.location}>Based in India</span>
              <span>Full Stack Development</span>
              <span>Computer Science Background</span>
            </div>
            <a href="#projects">
              Explore my work <ArrowRight size={17} />
            </a>
          </div>
        </section>
        <section id="skills" className="wrap">
          <Heading
            swarmId="skills-heading"
            label="02 / TECH STACK"
            title="The tools behind|the things I build."
            sub="A growing collection of technologies I use to build reliable, responsive, and scalable digital products."
          />
          <div className="bento" data-swarm-rows="skills-grid">
            {skills.map((s, i) => (
              <article key={s.title}>
                {i === 3 && <small>Currently exploring</small>}
                <h3>{s.title}</h3>
                <p>{s.description}</p>
                <div className="tags">
                  {s.tools.map((t) => (
                    <span key={t}>
                      <Tech name={t} />
                      {t}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
        <section id="projects" className="wrap">
          <Heading
            swarmId="projects-heading"
            label="03 / SELECTED WORK"
            title="Ideas made|into reality."
            sub="A selection of projects that reflect my approach to development, problem-solving, and building practical digital experiences."
          />
          {projects.map((x) => (
            <Project key={x.id} item={x} />
          ))}
        </section>
        <section data-swarm-section="experience" className="wrap split">
          <Heading
            label="04 / EXPERIENCE"
            title="Learning by doing.|Growing by building."
          />
          <div className="timeline">
            <h3>{experience.company}</h3>
            {experience.title} {experience.dates}
            <div className="tags">
              {experience.areas.map((a) => (
                <span key={a}>{a}</span>
              ))}
            </div>
          </div>
        </section>
        <section data-swarm-section="education" className="wrap split">
          <Heading label="05 / EDUCATION" title="A foundation|in technology." />
          <article className="degree">
            <GraduationCap size={32} />
            <h3>{education[0]}</h3>
            {education[1]}
            <p>{education[2]}</p>
            <p>
              An academic foundation in computer science, programming,
              databases, software development, and problem-solving.
            </p>
          </article>
        </section>
        <section className="wrap">
          <Heading
            swarmId="process-heading"
            label="06 / MY APPROACH"
            title="Good software starts|with the right approach."
          />
          <div className="steps" data-swarm-rows="process-grid">
            {p.process.map(([t, d], i) => (
              <article key={t}>
                <small>0{i + 1}</small>
                <h3>{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        </section>
        <section data-swarm-section="exploring" className="dark">
          <div className="wrap split">
            <Heading
              title="Always building.|Always learning."
              sub="Technology keeps evolving, and so does my approach to development. I'm currently exploring modern application architecture and intelligent software systems."
            />
            <div className="tags">
              {p.topics.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>
        </section>
        <section data-swarm-section="contact" id="contact" className="wrap">
          <Heading
            label="07 / GET IN TOUCH"
            title="Have something|in mind?"
            sub="I'm interested in meaningful projects, development opportunities, and collaborations. Let's connect and build something useful together."
          />
          <div className="actions">
            <a className="btn" href={connect}>
              Let’s Connect <ArrowUpRight size={17} />
            </a>
            <a className="btn light" href={p.github}>
              Explore GitHub <ArrowUpRight size={17} />
            </a>
            {p.linkedin && p.email && <a href={p.linkedin}>LinkedIn</a>}
          </div>
        </section>
      </main>
      <footer data-swarm-section="footer" className="wrap">
  <div>
    <a className="brand" href="#home">
      {p.brand}
    </a>

    <p>Designed with purpose. Built with code.</p>

    <div className="footer-contact">
      <a href="tel:+918435070096">
        +91 84350 70096
      </a>

      <a href="tel:+917509472887">
        +91 75094 72887
      </a>

      <a href="mailto:sahilsdl019@gmail.com">
        sahilsdl019@gmail.com
      </a>
    </div>

    © {new Date().getFullYear()} {p.name} · {p.location}
  </div>

  <div className="links">
    {[...p.nav, "Contact"].map((n) => (
      <a key={n} href={"#" + n.toLowerCase()}>
        {n}
      </a>
    ))}
  </div>

  <a href="#home">
    Back to Top <ArrowUp size={16} />
  </a>
</footer>
    </>
  );
}
