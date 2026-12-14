// The only way the page builds elements. Text always enters through text nodes; elements and attributes come from
// fixed lists; the one place an href is set is hashLink, which writes "#/..." from a route whose names are encoded.
// tests/test_ui_sinks.py fails if any shipped module touches an HTML sink, sets an on* attribute, or sets href or
// src outside the marked block below.

import { formatRoute } from "./model.js";

const ATTRIBUTES = new Set([
  "id", "role", "type", "name", "value", "placeholder", "for", "tabindex", "title", "lang", "dir",
  "colspan", "rowspan", "scope", "start", "autocomplete", "spellcheck", "inputmode", "hidden", "open",
  "selected", "disabled", "datetime", "checked", "list", "popover", "popovertarget", "popovertargetaction",
]);

// No element that runs, loads, styles or submits anything: no script, style, iframe, object, embed, base, meta, link,
// form, img or svg.
const TAGS = new Set([
  "a", "button", "caption", "code", "datalist", "dd", "details", "div", "dl", "dt", "fieldset", "h1", "h2", "h3",
  "input", "label", "legend", "li", "nav", "ol", "option", "p", "pre", "section", "select", "selectedcontent", "span",
  "strong", "summary", "table", "tbody", "td", "th", "thead", "time", "tr", "ul",
]);

export function allowedAttribute(name) {
  return ATTRIBUTES.has(name) || /^aria-[a-z]+$/.test(name);
}

export function allowedTag(tag) {
  return TAGS.has(tag);
}

export function el(tag, props = {}, ...children) {
  if (!allowedTag(tag)) throw new Error(`el: the element ${tag} is not on the allowed list`);
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === "class") {
      node.className = Array.isArray(value) ? value.filter(Boolean).join(" ") : String(value);
    } else if (key === "data") {
      for (const [k, v] of Object.entries(value)) node.dataset[k] = String(v);
    } else if (key === "on") {
      for (const [type, handler] of Object.entries(value)) node.addEventListener(type, handler);
    } else if (allowedAttribute(key)) {
      node.setAttribute(key, value === true ? "" : String(value));
    } else {
      throw new Error(`el: the attribute ${key} is not on the allowed list`);
    }
  }
  return append(node, children);
}

export function append(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child === undefined || child === null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

// Sets or removes one attribute from the allowed list (aria-current, for one).
export function setAttr(node, name, value) {
  if (!allowedAttribute(name)) throw new Error(`setAttr: the attribute ${name} is not on the allowed list`);
  if (value === undefined || value === null || value === false) node.removeAttribute(name);
  else node.setAttribute(name, value === true ? "" : String(value));
  return node;
}

export function clear(node) {
  node.replaceChildren();
  return node;
}

// Empties a node and appends the children through append(), which skips null, undefined and
// false. The DOM's own node.append would print a null part as the word "null".
export function fill(node, ...children) {
  return append(clear(node), children);
}

// sink-allow-start: the one href setter in the shipped code
export function hashLink(route, ...children) {
  const target = formatRoute(route);
  if (!/^#\/[^\s"<>\\]*$/.test(target)) throw new Error("hashLink: not a hash route");
  const link = el("a", {}, ...children);
  link.href = target;
  return link;
}
// sink-allow-end
