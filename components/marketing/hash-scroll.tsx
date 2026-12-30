"use client";

import { useEffect } from "react";

export function HashScroll() {
  useEffect(() => {
    const id = window.location.hash.replace("#", "");
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: "auto", block: "start" });
    if (id === "waitlist") target.querySelector<HTMLElement>("input, textarea, select")?.focus();
  }, []);

  return null;
}
