// === CONFIG ===
const TARGET_PATH = "/concerten/lenteconcerten-2011";
const SEARCH_TEXT = "Concert voorbij";
const REPLACEMENT_TEXT = "Dit concert is voorbij";

const CASE_SENSITIVE = false;
const WHOLE_WORD = false;
const MAX_REPLACEMENTS = 0; // 0 = unlimited

// Common visible elements (skip <script>, <style>, etc.)
const VISIBLE_SELECTORS = [
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "li",
  "a",
  "span",
  "div",
  "strong",
  "em",
  "small",
  "figcaption",
  "button",
  "label",
  "td",
  "th",
  "blockquote",
];

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    // Only run on a specific page
    if (url.pathname !== TARGET_PATH) {
      return fetch(request);
    }

    const upstream = await fetch(request);
    const ct = upstream.headers.get("content-type") || "";
    if (!ct.includes("text/html")) return upstream;

    const regex = buildSearchRegex(SEARCH_TEXT, { CASE_SENSITIVE, WHOLE_WORD });
    const replacer = new TextReplacer(
      regex,
      REPLACEMENT_TEXT,
      MAX_REPLACEMENTS
    );

    let rewriter = new HTMLRewriter();
    for (const sel of VISIBLE_SELECTORS) {
      rewriter = rewriter.on(sel, replacer);
    }

    // Ensure scripts/styles/title aren't modified
    rewriter = rewriter
      .on("script", new NoopText())
      .on("style", new NoopText())
      .on("title", new NoopText())
      .on("meta", new NoopText())
      .on("link", new NoopText());

    return rewriter.transform(upstream);
  },
};

class TextReplacer {
  private regex: RegExp;
  private replacement: string;
  private max: number;
  private count = 0;

  constructor(regex: RegExp, replacement: string, max: number) {
    this.regex = regex;
    this.replacement = replacement;
    this.max = max;
  }

  text(t: Text): void {
    if (this.max && this.count >= this.max) return;

    const original = t.text;
    if (!this.regex.test(original)) return;

    this.regex.lastIndex = 0;
    const replaced = original.replace(this.regex, (match) => {
      if (this.max && this.count >= this.max) return match;
      this.count++;
      return this.replacement;
    });

    if (replaced !== original) t.replace(replaced);
  }
}

class NoopText {
  text(_t: Text): void {}
}

function buildSearchRegex(
  s: string,
  opts: { CASE_SENSITIVE: boolean; WHOLE_WORD: boolean }
): RegExp {
  const escaped = s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const source = opts.WHOLE_WORD ? `\\b${escaped}\\b` : escaped;
  const flags = opts.CASE_SENSITIVE ? "g" : "gi";
  return new RegExp(source, flags);
}
