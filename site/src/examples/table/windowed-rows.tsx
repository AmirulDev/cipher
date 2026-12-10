import * as React from "react";

import { Button } from "@novic-vault/cipher/ui/button";
import { Icon } from "@novic-vault/cipher/ui/icon";
import { ScrollArea } from "@novic-vault/cipher/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRows
} from "@novic-vault/cipher/ui/table";

const stems = ["AUTH", "DATABASE", "PAYMENTS", "STORAGE", "EMAIL", "ANALYTICS", "QUEUE", "CACHE"];
const secrets = Array.from({ length: 5000 }, (_, index) => ({
  key: `${stems[index % stems.length]}_API_KEY_${String(index + 1).padStart(5, "0")}`,
  value: `sk_live_${(index * 2654435761).toString(36)}`
}));

function SecretRow({ secret }: { secret: (typeof secrets)[number] }) {
  const [revealed, setRevealed] = React.useState(false);
  return (
    <TableRow>
      <TableCell>
        <code>{secret.key}</code>
      </TableCell>
      <TableCell>
        <code>{revealed ? secret.value : "••••••••••••••••"}</code>
      </TableCell>
      <TableCell className="w-12 text-end">
        <Button
          variant="ghost"
          size="icon-xs"
          iconOnly
          aria-label={`${revealed ? "Hide" : "Reveal"} ${secret.key}`}
          onClick={() => setRevealed(!revealed)}
        >
          <Icon name="eye" />
        </Button>
      </TableCell>
    </TableRow>
  );
}

export default function WindowedRows() {
  const area = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const viewport = area.current?.querySelector('[data-slot="scroll-area-viewport"]');
    if (viewport) viewport.scrollTop = 100000;
  }, []);
  return (
    <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
      <ScrollArea
        ref={area}
        className="h-[420px] w-full border border-[color:var(--cipher-line-soft)]"
      >
        <Table aria-label="Fabricated import review" stickyHeader>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Key</TableHead>
              <TableHead scope="col">Value</TableHead>
              <TableHead scope="col" className="w-12">
                <span className="sr-only">Reveal</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRows
              count={secrets.length}
              getKey={(index) => secrets[index].key}
              renderRow={(index) => <SecretRow secret={secrets[index]} />}
            />
          </TableBody>
        </Table>
      </ScrollArea>
      <figcaption className="text-muted-foreground text-xs">
        5,000 rows through TableRows: only the rows near the visible part are mounted, the header
        stays stuck at the top of the scroll area with no fade over it, and a value revealed in a
        row stays revealed after scrolling away and back.
      </figcaption>
    </figure>
  );
}
