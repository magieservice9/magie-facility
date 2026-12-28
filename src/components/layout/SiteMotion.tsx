"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const targetSelector = "[data-site-reveal]";
const stateAttribute = "data-site-motion";

const readyByPath = new Map<string, Set<string>>();
const readyListeners = new Set<() => void>();

function notifyReady() {
  for (const listener of readyListeners) listener();
}

function isMotionReady(pathname: string) {
  const ready = readyByPath.get(pathname);
  return Boolean(ready?.has("content") && ready?.has("footer"));
}

/** Signals that a streamed Suspense boundary has hydrated so motion can safely touch the DOM. */
export function MotionReady({ id }: { id: "content" | "footer" }) {
  const pathname = usePathname();

  useEffect(() => {
    const ready = readyByPath.get(pathname) ?? new Set<string>();
    ready.add(id);
    readyByPath.set(pathname, ready);
    notifyReady();
    return () => {
      ready.delete(id);
      if (!ready.size) readyByPath.delete(pathname);
      notifyReady();
    };
  }, [id, pathname]);

  return null;
}

/** One scroll observer for the public site; independently animated regions must not be nested. */
export default function SiteMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.includes("/editor/")) return;
    let cancelled = false;
    let scheduled = false;
    let loadHandler: (() => void) | undefined;
    let startFrame = 0;
    let motionCleanup = () => {};

    const start = () => {
      if (cancelled || !("IntersectionObserver" in window)) return;
      const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (preference.matches) return;

      const root = document.body;
      const pending = new Set<HTMLElement>();
      let frame = 0;
      const finish = (element: HTMLElement, animate: boolean) => {
        if (!pending.delete(element)) return;
        intersection.unobserve(element);
        element.setAttribute(stateAttribute, animate ? "running" : "done");
      };
      const intersection = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) finish(entry.target as HTMLElement, true);
      }, { threshold: 0.06 });

      const register = () => {
        frame = 0;
        for (const target of root.querySelectorAll<HTMLElement>(targetSelector)) {
          const state = target.getAttribute(stateAttribute);
          if (state === "running" || state === "done" || target.parentElement?.closest(targetSelector)) continue;
          if (target.matches(":focus-within")) {
            pending.delete(target);
            intersection.unobserve(target);
            target.setAttribute(stateAttribute, "done");
            continue;
          }
          if (!pending.has(target)) {
            target.setAttribute(stateAttribute, "pending");
            pending.add(target);
            intersection.observe(target);
          }
        }
        for (const target of pending) if (!target.isConnected) { intersection.unobserve(target); pending.delete(target); }
      };
      const mutations = new MutationObserver(records => {
        if (!frame && records.some(record => Array.from(record.addedNodes).some(node => node instanceof Element))) {
          frame = requestAnimationFrame(register);
        }
      });
      const focus = (event: FocusEvent) => {
        if (!(event.target instanceof Element)) return;
        const target = event.target.closest<HTMLElement>(targetSelector);
        if (!target) return;
        finish(target, false);
        if (target.getAttribute(stateAttribute) === "running") target.setAttribute(stateAttribute, "done");
      };
      const animationEnd = (event: AnimationEvent) => {
        if (event.target instanceof HTMLElement && event.target.matches(`${targetSelector}[${stateAttribute}="running"]`) && event.animationName.startsWith("magie-site-")) {
          event.target.setAttribute(stateAttribute, "done");
        }
      };
      const reduceMotion = () => {
        if (!preference.matches) return;
        intersection.disconnect();
        mutations.disconnect();
        cancelAnimationFrame(frame);
        root.querySelectorAll<HTMLElement>(targetSelector).forEach(target => target.setAttribute(stateAttribute, "done"));
        pending.clear();
      };

      register();
      mutations.observe(root, { childList: true, subtree: true });
      root.addEventListener("focusin", focus);
      root.addEventListener("animationend", animationEnd);
      preference.addEventListener("change", reduceMotion);
      motionCleanup = () => {
        intersection.disconnect();
        mutations.disconnect();
        cancelAnimationFrame(frame);
        for (const target of pending) if (target.isConnected) target.removeAttribute(stateAttribute);
        root.removeEventListener("focusin", focus);
        root.removeEventListener("animationend", animationEnd);
        preference.removeEventListener("change", reduceMotion);
      };
    };

    const schedule = () => {
      if (scheduled || cancelled) return;
      scheduled = true;
      const run = () => {
        startFrame = requestAnimationFrame(() => {
          startFrame = requestAnimationFrame(() => {
            if (!cancelled) start();
          });
        });
      };
      if (document.readyState === "complete") {
        run();
      } else {
        loadHandler = run;
        window.addEventListener("load", loadHandler, { once: true });
      }
    };

    const onReady = () => {
      if (isMotionReady(pathname)) schedule();
    };
    readyListeners.add(onReady);
    onReady();

    return () => {
      cancelled = true;
      readyListeners.delete(onReady);
      cancelAnimationFrame(startFrame);
      if (loadHandler) window.removeEventListener("load", loadHandler);
      motionCleanup();
    };
  }, [pathname]);

  return null;
}
