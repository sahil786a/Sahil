"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { buildSwarm } from "./swarm-timeline";
import "./swarm.css";

type Options = { cursorCount?: number; intensity?: number };

export default function SwarmRebuild({
  cursorCount = 10,
  intensity = 1,
}: Options) {
  // React can disconnect and reconnect layout effects during hydration.
  // Preserve an in-flight section clock across those effect lifetimes.
  const running = useRef(new Map<HTMLElement, () => void>());
  useLayoutEffect(() => {
    // Discover boundaries once. Animation targets are collected inside each unit.
    const grids = document.querySelectorAll<HTMLElement>("[data-swarm-rows]");
    for (const grid of grids) {
      if (grid.dataset.swarmState) continue;
      const cards = Array.from(
        grid.querySelectorAll<HTMLElement>(":scope > article"),
      );
      const rows = new Set(cards.map((card) => card.offsetTop));
      if (rows.size <= 1) {
        grid.dataset.swarmSection = grid.dataset.swarmRows;
      } else {
        // A responsive grid can stack on mobile. Keep its existing grid items
        // and CSS selectors intact, with a separate clock for each visible card.
        const hidden = getComputedStyle(grid).opacity === "0";
        cards.forEach((card, i) => {
          card.dataset.swarmSection = grid.dataset.swarmRows + "-" + (i + 1);
          card.dataset.swarmState = hidden ? "idle" : "completed";
        });
        grid.dataset.swarmState = "group";
      }
    }
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-swarm-section]"),
    );
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const active = running.current;
    const triggers = new Map<HTMLElement, ScrollTrigger>();
    const stopAll = () => active.forEach((stop) => stop());
    function complete(el: HTMLElement) {
      el.dataset.swarmState = "completed";
      active.delete(el);
      triggers.get(el)?.kill();
      triggers.delete(el);
    }
    function showAll() {
      stopAll();
      sections.forEach(complete);
    }
    function start(section: HTMLElement) {
      if (section.dataset.swarmState !== "idle") return;
      const rect = section.getBoundingClientRect();
      // Edge contact and zero-area boxes are not visible intersections.
      if (
        Math.min(rect.bottom, innerHeight) <= Math.max(rect.top, 0) ||
        Math.min(rect.right, innerWidth) <= Math.max(rect.left, 0)
      )
        return;
      try {
        const stop = buildSwarm(section, { cursorCount, intensity }, () =>
          complete(section),
        );
        if (stop) active.set(section, stop);
        else complete(section);
      } catch (error) {
        complete(section);
        console.error("Swarm initialization skipped", error);
      }
    }
    function checkViewport() {
      sections.forEach(start);
    }
    function focus(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      const section = event.target.closest<HTMLElement>("[data-swarm-section]");
      if (section && section.dataset.swarmState !== "completed") {
        active.get(section)?.();
        complete(section);
      }
    }
    let width = innerWidth;
    function resize() {
      if (width !== innerWidth) {
        width = innerWidth;
        stopAll();
      }
      checkViewport();
    }
    // Defer registration past React's development-only mount/cleanup cycle.
    // The server stylesheet already covers uninitialized sections.
    const frame = requestAnimationFrame(() => {
      try {
        if (motion.matches) {
          showAll();
          return;
        }
        gsap.registerPlugin(ScrollTrigger);
        for (const section of sections) {
          if (section.dataset.swarmState === "completed" || active.has(section))
            continue;
          // If CSS already failed open, never hide visible content again.
          if (getComputedStyle(section).opacity !== "0") {
            complete(section);
            continue;
          }
          section.dataset.swarmState = "idle";
          const trigger = ScrollTrigger.create({
            id: "swarm-" + section.dataset.swarmSection,
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            onEnter: () => start(section),
            onEnterBack: () => start(section),
            onRefresh: () => start(section),
          });
          triggers.set(section, trigger);
        }
        checkViewport();
      } catch (error) {
        showAll();
        console.error("Swarm unavailable", error);
      }
    });
    motion.addEventListener("change", showAll);
    document.addEventListener("focusin", focus);
    window.addEventListener("pageshow", checkViewport);
    window.addEventListener("hashchange", checkViewport);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      triggers.forEach((t) => t.kill());
      // A layout-effect cleanup is not necessarily a DOM removal. The timeline
      // already owns a five-second deadline, even if React suspends this tree.
      queueMicrotask(() => {
        active.forEach((stop, section) => {
          if (!section.isConnected) stop();
        });
      });
      motion.removeEventListener("change", showAll);
      document.removeEventListener("focusin", focus);
      window.removeEventListener("pageshow", checkViewport);
      window.removeEventListener("hashchange", checkViewport);
      window.removeEventListener("resize", resize);
    };
  }, [cursorCount, intensity]);
  return null;
}
