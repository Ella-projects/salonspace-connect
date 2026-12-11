import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE = "https://beautyconnect.uk";

// Pages search engines should index. Any route not listed here gets noindex.
// Keep public/sitemap.xml in step with this list.
const pages: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Beauty Connect | Rent a salon chair by the day",
    description:
      "Beauty Connect is where hairdressers book space in other people's salons by the day, and salon owners fill their empty chairs.",
  },
  "/search": {
    title: "Find a salon chair to rent | Beauty Connect",
    description:
      "Search salon spaces by city, address or salon name and book the days you need.",
  },
  "/about-us": {
    title: "About us | Beauty Connect",
    description:
      "Beauty Connect is for renting salon chairs by the day. Owners list spare space and hairdressers book it.",
  },
  "/contact": {
    title: "Common questions | Beauty Connect",
    description:
      "What it costs, how to list your salon, how payments work and how to cancel a booking.",
  },
  "/privacy": {
    title: "Privacy | Beauty Connect",
    description: "How Beauty Connect handles your personal data.",
  },
  "/terms": {
    title: "Terms | Beauty Connect",
    description: "The terms for using Beauty Connect.",
  },
};

function setTag(selector: string, create: () => Element, attr: string, value: string | null) {
  let tag = document.head.querySelector(selector);
  if (value === null) {
    tag?.remove();
    return;
  }
  if (!tag) tag = document.head.appendChild(create());
  tag.setAttribute(attr, value);
}

function setMeta(key: "name" | "property", name: string, content: string | null) {
  setTag(
    `meta[${key}="${name}"]`,
    () => {
      const meta = document.createElement("meta");
      meta.setAttribute(key, name);
      return meta;
    },
    "content",
    content,
  );
}

export default function PageMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.replace(/\/+$/, "") || "/";
    const page = pages[path];
    const url = page ? SITE + path : null;
    const title = page?.title ?? "Beauty Connect";
    const description = page?.description ?? "Rent a salon chair by the day";

    document.title = title;
    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    setMeta("name", "robots", page ? null : "noindex");
    setTag(
      'link[rel="canonical"]',
      () => {
        const link = document.createElement("link");
        link.rel = "canonical";
        return link;
      },
      "href",
      url,
    );
  }, [pathname]);

  return null;
}
