import { TilePicker } from "@novic-vault/cipher/patterns/tile-picker";
import { NoResultsState } from "@novic-vault/cipher/ui/no-results";
import { Grid } from "@novic-vault/cipher/ui/layout";

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-start gap-x-6 gap-y-8 md:grid-cols-2">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Grid empty={<NoResultsState filters onClear={() => {}} />} />
        <figcaption className="text-muted-foreground text-xs">
          {"A Grid filtered to nothing keeps its ghost cards"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <TilePicker
          items={[]}
          onSelect={() => {}}
          searchable={false}
          empty={<NoResultsState onClear={() => {}} />}
        />
        <figcaption className="text-muted-foreground text-xs">
          {"A TilePicker searched to nothing outside it keeps its ghost cards"}
        </figcaption>
      </figure>
    </div>
  );
}
