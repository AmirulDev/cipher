import * as React from "react";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmAutolinkLiteralFromMarkdown } from "mdast-util-gfm-autolink-literal";
import { gfmStrikethroughFromMarkdown } from "mdast-util-gfm-strikethrough";
import { gfmTableFromMarkdown } from "mdast-util-gfm-table";
import { gfmTaskListItemFromMarkdown } from "mdast-util-gfm-task-list-item";
import { gfmAutolinkLiteral } from "micromark-extension-gfm-autolink-literal";
import { gfmStrikethrough } from "micromark-extension-gfm-strikethrough";
import { gfmTable } from "micromark-extension-gfm-table";
import { gfmTaskListItem } from "micromark-extension-gfm-task-list-item";

import type { CipherLinkTarget } from "../lib/link";
import { cn } from "../lib/utils";
import { Checkbox } from "./checkbox";
import { Code } from "./code";
import { CodeBlock } from "./code-block";
import { Link } from "./link";
import { Separator } from "./separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";
import { Heading } from "./text";

import styles from "./markdown.module.css";

/** What a link in the document opens: a link target the app's router renders, or an action for a link with no href, such as opening a sibling file in an editor. */
export type MarkdownLink = CipherLinkTarget | { onSelect: () => void };

export type MarkdownProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  /** The Markdown source: CommonMark with GFM tables, task lists, strikethrough and bare URLs. Raw HTML is dropped. */
  children: string;
  /** Maps each link's href to what it opens. Return undefined to keep the default: an anchor with that href, and a new tab with a safe rel for an absolute http(s) URL. A javascript: or data: URL never renders as a link. */
  resolveLink?: (href: string) => MarkdownLink | undefined;
  ref?: React.Ref<HTMLDivElement>;
};

type Node = {
  type: string;
  children?: Node[];
  value?: string;
  depth?: number;
  ordered?: boolean | null;
  start?: number | null;
  checked?: boolean | null;
  lang?: string | null;
  url?: string;
  alt?: string | null;
  identifier?: string;
  align?: ("left" | "right" | "center" | null)[] | null;
};

const parse = (source: string) =>
  fromMarkdown(source, {
    extensions: [gfmTable(), gfmTaskListItem(), gfmStrikethrough(), gfmAutolinkLiteral()],
    mdastExtensions: [
      gfmTableFromMarkdown(),
      gfmTaskListItemFromMarkdown(),
      gfmStrikethroughFromMarkdown(),
      gfmAutolinkLiteralFromMarkdown()
    ]
  }) as unknown as Node;

const safeHref = (href: string) =>
  !/^(javascript|vbscript|data|file):/i.test(href.replace(/[\u0000-\u0020\u007f]/g, ""));
const externalHref = (href: string) => /^https?:\/\//i.test(href);
const decodeFragment = (fragment: string) => {
  try {
    return decodeURIComponent(fragment);
  } catch {
    return fragment;
  }
};
const textOf = (node: Node): string =>
  node.type === "html"
    ? ""
    : node.type === "image" || node.type === "imageReference"
      ? (node.alt ?? "")
      : (node.value ?? (node.children ?? []).map(textOf).join(""));
const slug = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");

type Context = {
  definitions: Map<string, string>;
  headingIds: Map<Node, string>;
  fragments: Map<string, string>;
  resolveLink?: MarkdownProps["resolveLink"];
  inLink?: boolean;
};

function renderLink(href: string, children: React.ReactNode, key: number, context: Context) {
  if (!safeHref(href)) return <React.Fragment key={key}>{children}</React.Fragment>;
  const resolved = context.resolveLink?.(href);
  if (resolved && "onSelect" in resolved)
    return (
      <button
        key={key}
        type="button"
        data-slot="markdown-link"
        className={styles.action}
        onClick={resolved.onSelect}
      >
        {children}
      </button>
    );
  if (resolved)
    return (
      <Link key={key} link={resolved} underline="always">
        {children}
      </Link>
    );
  const target = href.startsWith("#") && context.fragments.get(decodeFragment(href.slice(1)));
  if (target)
    return (
      <Link
        key={key}
        href={`#${target}`}
        underline="always"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById(target)?.scrollIntoView();
        }}
      >
        {children}
      </Link>
    );
  return (
    <Link
      key={key}
      href={href}
      underline="always"
      {...(externalHref(href) && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
    </Link>
  );
}

function render(nodes: Node[] | undefined, context: Context): React.ReactNode[] {
  return (nodes ?? []).map((node, key) => {
    const children = () => render(node.children, context);
    switch (node.type) {
      case "paragraph":
        return (
          <p key={key} className={styles.paragraph}>
            {children()}
          </p>
        );
      case "heading":
        return (
          <Heading
            key={key}
            id={context.headingIds.get(node)}
            level={node.depth as 1 | 2 | 3 | 4 | 5 | 6}
            size={node.depth === 1 ? "section" : "subsection"}
            className={cn(styles.heading, (node.depth ?? 1) > 2 && styles.minorHeading)}
          >
            {children()}
          </Heading>
        );
      case "thematicBreak":
        return <Separator key={key} className={styles.rule} />;
      case "blockquote":
        return (
          <blockquote key={key} className={styles.quote}>
            {children()}
          </blockquote>
        );
      case "list": {
        const List = node.ordered ? "ol" : "ul";
        return (
          <List
            key={key}
            start={node.ordered && node.start !== 1 ? (node.start ?? undefined) : undefined}
            className={styles.list}
            data-task={
              node.children?.some((item) => typeof item.checked === "boolean") || undefined
            }
          >
            {children()}
          </List>
        );
      }
      case "listItem": {
        if (typeof node.checked !== "boolean") return <li key={key}>{children()}</li>;
        const [first, ...rest] = node.children ?? [];
        return (
          <li key={key} data-task="">
            <Checkbox
              checked={node.checked}
              disabled
              label={first?.type === "paragraph" ? render(first.children, context) : null}
              className={styles.task}
            />
            {render(first?.type === "paragraph" ? rest : node.children, context)}
          </li>
        );
      }
      case "code":
        return (
          <CodeBlock
            key={key}
            className={styles.block}
            label={node.lang ?? undefined}
            language={node.lang ?? undefined}
            code={node.value ?? ""}
          />
        );
      case "table": {
        const [head, ...body] = node.children ?? [];
        const align = (index: number) => node.align?.[index] ?? undefined;
        return (
          <div key={key} className={styles.block}>
            <Table>
              <TableHeader>
                <TableRow>
                  {head?.children?.map((cell, index) => (
                    <TableHead key={index} style={{ textAlign: align(index) }}>
                      {render(cell.children, context)}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {body.map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {row.children?.map((cell, index) => (
                      <TableCell key={index} style={{ textAlign: align(index) }}>
                        {render(cell.children, context)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        );
      }
      case "text":
        return node.value;
      case "emphasis":
        return <em key={key}>{children()}</em>;
      case "strong":
        return <strong key={key}>{children()}</strong>;
      case "delete":
        return <del key={key}>{children()}</del>;
      case "inlineCode":
        return (
          <Code key={key} className={styles.inlineCode}>
            {node.value}
          </Code>
        );
      case "break":
        return <br key={key} />;
      case "link":
        return renderLink(
          node.url ?? "",
          render(node.children, { ...context, inLink: true }),
          key,
          context
        );
      case "linkReference": {
        const url = context.definitions.get(node.identifier ?? "");
        return url === undefined ? (
          <React.Fragment key={key}>{children()}</React.Fragment>
        ) : (
          renderLink(url, render(node.children, { ...context, inLink: true }), key, context)
        );
      }
      case "image":
      case "imageReference": {
        const url =
          node.type === "image" ? node.url : context.definitions.get(node.identifier ?? "");
        const label = node.alt || url || "";
        return url === undefined || context.inLink ? label : renderLink(url, label, key, context);
      }
      default:
        return null;
    }
  });
}

/**
 * Renders a Markdown document, such as a README or a skill file, in Cipher type: CommonMark plus GFM tables and
 * task lists. Raw HTML is dropped and images show as links to their source, so the document can't run script or
 * load anything. Fenced code renders in a CodeBlock in its language, and a wide table or a long code line scrolls
 * inside its own frame.
 */
function Markdown({ children, resolveLink, className, ref, ...props }: MarkdownProps) {
  const tree = React.useMemo(() => parse(children), [children]);
  const baseId = React.useId();
  const index = React.useMemo(() => {
    const definitions = new Map<string, string>();
    const headingIds = new Map<Node, string>();
    const fragments = new Map<string, string>();
    const visit = (node: Node) => {
      if (node.type === "definition" && node.identifier && !definitions.has(node.identifier))
        definitions.set(node.identifier, node.url ?? "");
      if (node.type === "heading") {
        const base = slug(textOf(node));
        let fragment = base;
        for (let count = 1; fragments.has(fragment); count += 1) fragment = `${base}-${count}`;
        const id = `${baseId}-${fragment}`;
        fragments.set(fragment, id);
        headingIds.set(node, id);
      }
      node.children?.forEach(visit);
    };
    visit(tree);
    return { definitions, headingIds, fragments };
  }, [tree, baseId]);
  return (
    <div ref={ref} data-slot="markdown" className={cn(styles.markdown, className)} {...props}>
      {render(tree.children, { ...index, resolveLink })}
    </div>
  );
}
Markdown.displayName = "Markdown";

export { Markdown };
