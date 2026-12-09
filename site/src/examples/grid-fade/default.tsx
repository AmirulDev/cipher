import { Card } from "@infisical/cipher/ui/card";
import { GridFade, type GridFadeAnchor } from "@infisical/cipher/ui/grid-fade";

const anchors: GridFadeAnchor[] = ["top", "bottom-right", "center"];

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] items-start gap-x-6 gap-y-8">
      {anchors.map((anchor) => (
        <figure key={anchor} className="m-0 flex w-full min-w-0 flex-col gap-3">
          <Card variant="framed" title="payments-api" backdrop={<GridFade anchor={anchor} />}>
            Card checkout and refunds.
          </Card>
          <figcaption className="text-muted-foreground text-xs">{anchor}</figcaption>
        </figure>
      ))}
    </div>
  );
}
