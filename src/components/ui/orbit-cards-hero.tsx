"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";

import Image from "next/image";
import { FileText } from "lucide-react";
import { SiGithub } from "react-icons/si";
import Nav from "../layout/mobile-navbar";
import Tech from "./technology-icon";
import { portfolio } from "@/data/portfolio";
import { projects } from "@/data/projects";
import "./orbit.css";

// Orbit Hero by floodesign. Preserve the original polar coordinates and layer order.
type Panel = [
  number,
  number,
  number,
  number,
  "card" | "tile" | "glass" | "drk",
  number?,
];
// [angle, arc, y, height, kind, extra]
const P: Panel[] = [
  [-18.1, 33.5, -34.3, 84.2, "card", 0],
  [-4.9, 29.2, 102, 74.5, "card", 1],
  [47.3, 32, 43.6, 74.1, "card", 2],
  [-41.5, 29.6, 86.4, 89.7, "tile", 0],
  [44.3, 29, 157.6, 75.6, "tile", 1],
  [-103.8, 24, -30, 92, "card", 3],
  [112.6, 20.8, -22, 90, "drk"],
  [-105.2, 21, 90.9, 73, "tile", 2],
  [-129, 14, 72.5, 68, "glass"],
  [115.5, 28, 120, 70, "card", 4],
  [150, 22, -30, 92, "card", 5],
  [-71.5, 26, 12, 66, "card", 6],
  [81, 23, 111, 64, "card", 7],
  [178, 26, 70, 84, "tile", 3],
  [-150, 22, -25, 100, "glass"],
  [-175, 18, 150, 50, "glass"],
];
// Render the curved strips on the server too. Every panel has real dimensions
// and stays mounted while the common cylinder turns.
const radius = 339;
const rad = Math.PI / 180;
function OrbitPanel({ panel, cards }: { panel: Panel; cards: string[][] }) {
  const [phi, arc, y, height, kind, slot = 0] = panel;
  const count = Math.ceil(arc / 3.4);
  const step = arc / count;
  const width = radius * arc * rad;
  const slice = width / count;
  const chord = 2 * radius * Math.sin((step * rad) / 2) + 1.2;
  const depth = radius * Math.cos((step * rad) / 2);
  const card = kind === "card" ? cards[slot] : undefined;
  const face = card
    ? "glass technology" + (width < 180 ? " compact" : "")
    : kind;
  const background: CSSProperties =
    kind === "tile"
      ? {
          backgroundImage: "url(" + projects[slot].image + ")",
          backgroundPosition: slot === 1 ? "70% 100%" : "50% 40%",
        }
      : {};
  return (
    <div
      className="pnl"
      data-angle={phi}
      data-kind={kind}
      data-name={card?.[0]}
      style={{
        width,
        height,
        left: -width / 2,
        top: y - height / 2,
        transform: "rotateY(" + phi + "deg)",
      }}
    >
      {Array.from({ length: count }, (_, i) => {
        const angle = -arc / 2 + step * (i + 0.5);
        const offset = -(i * slice) - (chord - slice) / 2;
        return (
          <div
            key={i}
            className="st"
            style={{
              width: chord,
              height,
              left: (width - chord) / 2,
              transform: `rotateY(${angle.toFixed(3)}deg) translateZ(${depth.toFixed(2)}px)`,
            }}
          >
            <div className="oh-front">
              <div
                className={"pn " + face}
                style={{ width, height, left: offset, ...background }}
              >
                {card && (
                  <div className="ct">
                    <i>
                      <Tech name={card[0]} />
                    </i>
                    <b>{card[0]}</b>
                    <small>{card[1]}</small>
                  </div>
                )}
              </div>
            </div>
            <div className="oh-back">
              <div style={{ width, height, left: chord - width - offset }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
const Arrow = ({ d }: { d: string }) => (
  <svg
    viewBox="0 0 12 12"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
);

export interface OrbitHeroProps {
  brand?: string;
  titleLine1?: string;
  titleLine2?: string;
  subtitle?: string;
  primaryCta?: string;
  secondaryCta?: string;
  /** Seconds for one full turn of the card ring. */
  ringSeconds?: number;
  className?: string;

  portrait?: string;
  portraitAlt?: string;
  portraitPosition?: string;
  resume?: string;
  href?: string;
  cards?: string[][];
  sides?: string[][];
  nav?: string[];
}
export function OrbitHero({
  brand = portfolio.brand,
  titleLine1 = portfolio.headline.split("\n")[0],
  titleLine2 = portfolio.headline.split("\n")[1],
  subtitle = portfolio.subtitle,
  primaryCta = "View Projects",
  resume = portfolio.resume,
  secondaryCta = resume ? "View Resume" : "View GitHub",
  href = "#projects",
  portrait = portfolio.portrait,
  portraitAlt = portfolio.portraitAlt,
  portraitPosition = portfolio.portraitPosition,
  cards = portfolio.cards,
  sides = portfolio.sides,
  nav = portfolio.nav,
  ringSeconds = 46,
  className,
}: OrbitHeroProps) {
  const root = useRef<HTMLElement>(null);

  // Keep one uniform scale for the entire reference coordinate system.
  useLayoutEffect(() => {
    const el = root.current!;
    function fit() {
      const width = el.clientWidth;
      el.style.setProperty(
        "--oh-s",
        String(Math.min(width / 1440, window.innerHeight / 981)),
      );
      el.style.setProperty(
        "--scene-scale",
        String(Math.min(0.85, width / 730)),
      );
    }
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("resize", fit);
    fit();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);
  // Visibility only controls playback. It never creates or removes the panels.
  useLayoutEffect(() => {
    const el = root.current!;
    el.classList.toggle(
      "still",
      new URLSearchParams(location.search).has("still"),
    );
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
      el.classList.toggle(
        "paused",
        !entries[entries.length - 1].isIntersecting,
      );
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const sub = subtitle.split("\n");
  const icons = ["React", "Node.js", "MongoDB", "GitHub"].map((name) => (
    <i key={name}>
      <Tech name={name} size={16} />
    </i>
  ));
  return (
    <section id="home" ref={root} className={"oh " + (className ?? "")}>
      <div className="oh-stage">
        <Nav brand={brand} nav={nav} />
        <div className="oh-copy">
          <h1 className="abs h1">
            <span className="l1">{titleLine1}</span>
            <span className="l2">{titleLine2}</span>
          </h1>
          <p className="abs sub">
            {sub.map((l, i) => (
              <span key={i}>
                {i > 0 && <br />}
                {l}
              </span>
            ))}
          </p>
          <div className="oh-actions">
            <a href={href} className="abs btn go">
              {primaryCta} <Arrow d="M1.5 6h9M7 2.5L10.5 6 7 9.5" />
            </a>

            <a className="abs btn watch" href={resume || portfolio.github}>
              {resume ? <FileText /> : <SiGithub />}
              {secondaryCta}
            </a>
          </div>
        </div>
        <svg className="abs lines" viewBox="0 0 1440 981">
          <path
            className="base"
            style={{ "--len": "240" } as CSSProperties}
            d="M219 446C219 520 262 598 420 612"
          />
          <path
            className="base"
            style={{ "--len": "230" } as CSSProperties}
            d="M1216 548C1214 604 1176 646 1016 662"
          />
          <path className="pulse" d="M219 446C219 520 262 598 420 612" />
          <path className="pulse r" d="M1216 548C1214 604 1176 646 1016 662" />
        </svg>
        <div className="abs scene">
          <div className="world">
            <Image
              className="man"
              style={{ objectPosition: portraitPosition }}
              src={portrait}
              alt={portraitAlt}
              width={720}
              height={537}
              preload
            />
            <div aria-hidden className="ringwrap">
              <div className="orb">
                <div className="path" />
                <div
                  className="spin"
                  style={{ animationDuration: Math.max(1, ringSeconds) + "s" }}
                >
                  {P.map((panel, i) => (
                    <OrbitPanel key={i} panel={panel} cards={cards} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card cardL">
          <div
            className="float card"
            style={{
              position: "absolute",
              inset: 0,
              boxShadow: "none",
              background: "transparent",
            }}
          >
            <span className="wave">
              <b />
              <b />
              <b />
              <b />
              <b />
            </span>

            <h3>{sides[0][0]}</h3>
            <p>{sides[0][1]}</p>
          </div>
        </div>
        <div className="card cardR">
          <div
            className="float card"
            style={{
              position: "absolute",
              inset: 0,
              boxShadow: "none",
              background: "transparent",
            }}
          >
            <span className="stack">{icons}</span>
            <h3>{sides[1][0]}</h3>
            <p>{sides[1][1]}</p>
          </div>
        </div>

        <div className="abs badge">
          <svg className="orb" viewBox="0 0 90 90">
            <defs>
              <path
                id="oh-circ"
                d="M45 45m-36 0a36 36 0 1 1 72 0a36 36 0 1 1 -72 0"
              />
            </defs>
            <text>
              <textPath href="#oh-circ" startOffset="0" textLength="222">
                DESIGN • DEVELOP • INNOVATE •
              </textPath>
            </text>
          </svg>
          <svg className="star" viewBox="-15 -15 30 30">
            <path
              d="M0-15C1-4 3-1.6 13 0C3 1.6 1 4 0 15C-1 4-3 1.6-13 0C-3-1.6-1-4 0-15Z"
              fill="#141414"
            />
          </svg>
        </div>

        <span className="abs tl-line corner" />
        <p className="abs trusted corner">
          Built with curiosity.
          <br />
          Driven by code.
        </p>
        <div className="abs avs">{icons}</div>

        <svg className="abs br-star" viewBox="-11 -12 22 24">
          <path
            d="M0-12C.8-3.2 2.4-1.2 10 0C2.4 1.2.8 3.2 0 12C-.8 3.2-2.4 1.2-10 0C-2.4-1.2-.8-3.2 0-12Z"
            fill="#141414"
          />
        </svg>
        <span className="abs br-line corner" />
        <p className="abs calm corner">
          Less complexity.
          <br />
          More impact.
        </p>
      </div>
    </section>
  );
}
export default OrbitHero;
