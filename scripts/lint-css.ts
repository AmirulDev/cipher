import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = join(import.meta.dirname, "..");
const rowClass = /\.([A-Za-z][\w-]*(?:Row|Pair|Item))\b/g;
const borderBottom = /(?:^|;)\s*border-(?:bottom|block-end)\s*:/;
const anyBorderBottom = /(?:^|;)\s*border-(?:bottom|block-end)(?:-[a-z]+)?\s*:/;
const allow = "lint-css-allow: single-row";
const reset = /:last-child|:last-of-type|\[data-last\b/;

const cssFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return cssFiles(path);
    return entry.name.endsWith(".css") && !entry.name.endsWith(".generated.css") ? [path] : [];
  });

const rules = (css: string) => {
  const found: { selector: string; body: string; raw: string; line: number }[] = [];
  const text = css.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "));
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "{") {
      const selector = text.slice(start, i).trim();
      const close = text.indexOf("}", i);
      const next = text.indexOf("{", i + 1);
      if (selector.startsWith("@") || (next !== -1 && next < close)) {
        start = i + 1;
        continue;
      }
      found.push({
        selector,
        body: text.slice(i + 1, close),
        raw: css.slice(i + 1, close),
        line: text.slice(0, i).split("\n").length
      });
      i = close;
      start = close + 1;
    } else if (text[i] === "}") start = i + 1;
  }
  return found;
};

const lastCompound = (selector: string) =>
  selector
    .split(/\s+|>|~/)
    .filter(Boolean)
    .at(-1) ?? "";

const problems: string[] = [];
for (const file of cssFiles(join(root, "src"))) {
  const parsed = rules(readFileSync(file, "utf8"));
  for (const rule of parsed) {
    if (!borderBottom.test(rule.body) || rule.raw.includes(allow)) continue;
    for (const selector of rule.selector.split(",").map((part) => part.trim())) {
      if (selector.includes("+") || reset.test(selector)) continue;
      for (const [, name] of lastCompound(selector).matchAll(rowClass)) {
        const resetInFile = parsed.some(
          (other) =>
            anyBorderBottom.test(other.body) &&
            other.selector
              .split(",")
              .some((part) => part.includes(`.${name}`) && (reset.test(part) || part.includes("+")))
        );
        if (!resetInFile)
          problems.push(
            `${relative(root, file)}:${rule.line} .${name} sets border-bottom on every row. Splice rows with .${name} + .${name} { border-top }, reset the last one with :last-child or [data-last], or mark a lone row with /* ${allow}: <reason> */.`
          );
      }
    }
  }
}

const leadTarget =
  /(?:^|[\s>+~(,])(?:svg|img)\b|\[data-menu-icon\]|\.[A-Za-z-]*(?:[Mm]edia|[Ll]ead|[Ii]con)\b/;
const leadOffset = [
  /(?:^|;)\s*transform\s*:\s*translateY\(/,
  /(?:^|;)\s*translate\s*:\s*0\s+[^;]*\d/,
  /(?:^|;)\s*margin-(?:top|block-start|block)\s*:\s*(?:-?\d*\.?\d+px|var\(--cipher-space-|calc\(|max\()/
];
const leadAllow = "lint-css-allow: lead";
const withoutConditions = (selector: string) => {
  let out = "";
  for (let i = 0; i < selector.length; i++) {
    const open = selector.slice(i).match(/^:(?:has|not)\(/);
    if (!open) {
      out += selector[i];
      continue;
    }
    let depth = 0;
    for (i += open[0].length - 1; i < selector.length; i++) {
      if (selector[i] === "(") depth++;
      else if (selector[i] === ")" && --depth === 0) break;
    }
  }
  return out;
};
for (const file of cssFiles(join(root, "src"))) {
  for (const rule of rules(readFileSync(file, "utf8"))) {
    if (rule.raw.includes(leadAllow)) continue;
    if (
      !rule.selector
        .split(",")
        .some((part) => leadTarget.test(lastCompound(withoutConditions(part.trim()))))
    )
      continue;
    if (!leadOffset.some((pattern) => pattern.test(rule.body))) continue;
    problems.push(
      `${relative(root, file)}:${rule.line} offsets leading media by hand. Use .cipher-lead-line for a glyph no taller than the line, or .cipher-lead-block for media beside a title and description, or mark a deliberate offset with /* ${leadAllow}: <reason> */.`
    );
  }
}

const topLevel = (selector: string, at: (char: string) => boolean) => {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < selector.length; i++) {
    const char = selector[i];
    if (char === "(" || char === "[") depth++;
    else if (char === ")" || char === "]") depth--;
    else if (depth === 0 && at(char)) {
      parts.push(selector.slice(start, i), char);
      start = i + 1;
    }
  }
  parts.push(selector.slice(start));
  return parts;
};
const selectorList = (list: string) =>
  topLevel(list, (char) => char === ",").filter((part) => part !== ",");
const functionArgs = (compound: string) =>
  [...compound.matchAll(/:([\w-]+)\(/g)]
    .filter((match) => {
      const before = compound.slice(0, match.index);
      return before.split("(").length === before.split(")").length;
    })
    .map((match) => {
      let depth = 0;
      const open = match.index + match[0].length - 1;
      let i = open;
      for (; i < compound.length; i++) {
        if (compound[i] === "(") depth++;
        else if (compound[i] === ")" && --depth === 0) break;
      }
      return {
        name: match[1],
        args: compound.slice(open + 1, i),
        rest: compound.slice(0, match.index) + compound.slice(i + 1)
      };
    });
const combinator = (char: string) => /[\s>+~]/.test(char);
const keyed = (compound: string): boolean => {
  const outer = compound.replace(/\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g, "()");
  if (/^[A-Za-z&]|[.#[]/.test(outer.trim())) return true;
  return functionArgs(compound).some(
    ({ name, args }) =>
      ["is", "where", "global", "matches"].includes(name) &&
      selectorList(args).every((arg) => keyed(topLevel(arg.trim(), combinator).at(-1) ?? ""))
  );
};
const universalSiblings = (complex: string, subjectKeyed = false): string[] => {
  const parts = topLevel(complex.trim(), combinator);
  const tokens: string[] = [];
  for (const part of parts) {
    if (/^[\s>+~]$/.test(part)) {
      const last = tokens.at(-1);
      if (last !== undefined && /^[\s>+~]$/.test(last)) {
        if (/\s/.test(last)) tokens[tokens.length - 1] = part;
      } else tokens.push(part);
    } else if (part) tokens.push(part);
  }
  const found: string[] = [];
  tokens.forEach((token, index) => {
    if (token !== "+" && token !== "~") return;
    const left = tokens[index - 1];
    const right = tokens[index + 1] ?? "";
    const rightKeyed = keyed(right) || (index + 1 === tokens.length - 1 && subjectKeyed);
    if ((left !== undefined && !keyed(left)) || !rightKeyed) found.push(complex.trim());
  });
  for (const token of tokens)
    for (const { name, args, rest } of functionArgs(token)) {
      if (name === "has" || name.startsWith("nth-")) continue;
      const inherits = ["is", "where", "matches"].includes(name) && keyed(rest);
      for (const arg of selectorList(args)) found.push(...universalSiblings(arg, inherits));
    }
  return found;
};
for (const file of cssFiles(join(root, "src"))) {
  for (const rule of rules(readFileSync(file, "utf8"))) {
    const found = selectorList(rule.selector).flatMap((complex) => universalSiblings(complex));
    for (const complex of new Set(found))
      problems.push(
        `${relative(root, file)}:${rule.line} ${complex} puts a universal compound beside a sibling combinator, so inserting any element (a portal or focus guard into body) restyles the next sibling's whole subtree. Give both sides of + and ~ a class, attribute or type, or use :not(:first-child), :nth-child() or gap.`
      );
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
