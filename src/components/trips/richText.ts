/**
 * Turns the HTML written in a trip's introduction into React elements. Only
 * listed tags and attributes get through, so scripts and event handlers never
 * run, and no markup is ever written into the page as a string.
 */

import { createElement, type ReactNode } from "react";

const BLOCK_TAGS = "address,article,blockquote,div,figure,h1,h2,h3,h4,h5,h6,hr,iframe,ol,p,pre,section,table,ul";
const ALLOWED_TAGS = new Set(
  [
    ...BLOCK_TAGS.split(","),
    ..."a,abbr,b,br,caption,cite,code,em,figcaption,i,img,li,mark,q,s,small,span,strong,sub,sup".split(","),
    ..."tbody,td,tfoot,th,thead,tr,u".split(","),
  ]
);
/** Removed along with everything inside. Other unlisted tags keep their content. */
const DROPPED_TAGS = new Set("applet,embed,form,math,noscript,object,script,select,style,svg,template,textarea".split(","));
/** Where stray spaces between tags are not allowed. */
const NO_TEXT_TAGS = new Set(["table", "tbody", "tfoot", "thead", "tr"]);

const SHARED_ATTRIBUTES = ["class", "style", "title"];
const TAG_ATTRIBUTES: Record<string, string[]> = {
  a: ["href", "target"],
  img: ["src", "alt", "width", "height"],
  iframe: ["src", "width", "height", "allow", "allowfullscreen"],
  td: ["colspan", "rowspan"],
  th: ["colspan", "rowspan"],
};
const REACT_NAMES: Record<string, string> = {
  allowfullscreen: "allowFullScreen",
  class: "className",
  colspan: "colSpan",
  rowspan: "rowSpan",
};
/** Lets embeds such as video players work, but not take over the page. */
const EMBED_SANDBOX = "allow-scripts allow-same-origin allow-popups allow-presentation";

/** True for an address with a harmless scheme: no "javascript:" or "data:". */
function isSafeAddress(tag: string, value: string) {
  // Embeds must be full addresses on a secure site.
  if (tag === "iframe") return value.trim().startsWith("https://");
  try {
    // The base only lets relative addresses parse.
    const { protocol } = new URL(value, "https://relative.invalid");
    return ["http:", "https:", "mailto:", "tel:"].includes(protocol);
  } catch (error) {
    console.warn("Ignoring an unreadable address in a trip introduction", error);
    return false;
  }
}

/** An inline style as the object React wants. */
function styleObject({ style }: HTMLElement) {
  return Object.fromEntries(
    Array.from(style, (name) => {
      const key = name.startsWith("--") ? name : name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
      return [key, style.getPropertyValue(name)];
    })
  );
}

function propsFor(element: HTMLElement, tag: string, key: number) {
  const props: Record<string, unknown> = { key };
  for (const name of [...SHARED_ATTRIBUTES, ...(TAG_ATTRIBUTES[tag] ?? [])]) {
    const value = element.getAttribute(name);
    if (value === null) continue;
    if ((name === "href" || name === "src") && !isSafeAddress(tag, value)) continue;
    if (name === "style") props.style = styleObject(element);
    else props[REACT_NAMES[name] ?? name] = name === "allowfullscreen" ? true : value;
  }
  if (tag === "a" && props.target) props.rel = "noopener noreferrer";
  if (tag === "iframe") props.sandbox = EMBED_SANDBOX;
  return props;
}

function toReact(node: Node, key: number): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (!(node instanceof HTMLElement)) return null;
  const name = node.tagName.toLowerCase();
  // An embed with no usable address would be an empty box.
  const isEmptyEmbed = name === "iframe" && !isSafeAddress(name, node.getAttribute("src") ?? "");
  if (DROPPED_TAGS.has(name) || isEmptyEmbed) return null;
  if (!ALLOWED_TAGS.has(name)) return childrenOf(node, name);
  // The page already has its one top heading.
  const tag = name === "h1" ? "h2" : name;
  return createElement(tag, propsFor(node, tag, key), ...childrenOf(node, tag));
}

function childrenOf(parent: Node, tag: string): ReactNode[] {
  const nodes = Array.from(parent.childNodes).filter(
    (node) => !(NO_TEXT_TAGS.has(tag) && node.nodeType === Node.TEXT_NODE && !node.textContent?.trim())
  );
  return nodes.map(toReact);
}

/**
 * The text as React elements. `isPlain` is true when it has no block tags, so
 * its own line breaks should be kept. Runs in the browser only.
 */
export function parseRichText(html: string) {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  return { content: childrenOf(body, "body"), isPlain: !body.querySelector(BLOCK_TAGS) };
}
