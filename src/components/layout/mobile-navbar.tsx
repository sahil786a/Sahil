"use client";
import { useState, useEffect } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
export default function Nav({ brand, nav }: { brand: string; nav: string[] }) {
  const [open, toggle] = useState(false),
    [active, set] = useState("home");
  useEffect(() => {
    function update() {
      const sections = Array.from(document.querySelectorAll("section[id]"));
      set(
        sections
          .filter((s) => s.getBoundingClientRect().top < innerHeight * 0.4)
          .pop()?.id ?? "home",
      );
    }
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <a className="abs logo in-nav" href="#home" onClick={() => toggle(false)}>
        {brand.replace(/°$/, "")}
        <sup>°</sup>
      </a>
      <nav id="links" className={"abs menu in-nav" + (open ? " open" : "")}>
        {nav.map((n) => (
          <a
            key={n}
            aria-current={active === n.toLowerCase() ? "location" : undefined}
            href={"#" + n.toLowerCase()}
            onClick={() => toggle(false)}
          >
            {n}
          </a>
        ))}
      </nav>
      <a
        className="abs app in-nav"
        href="#contact"
        onClick={() => toggle(false)}
      >
        Let’s Talk <ArrowUpRight size={16} />
      </a>
      <button
        className="md:hidden"
        aria-controls="links"
        aria-expanded={open}
        aria-label="Menu"
        onClick={() => toggle(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
