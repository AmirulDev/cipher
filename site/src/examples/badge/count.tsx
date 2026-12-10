import { Count } from "@novic-vault/cipher/ui/badge";
import { hueScope } from "@novic-vault/cipher/lib/hue";

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] items-start justify-items-center gap-x-6 gap-y-8">
      {(["accent", "ink", "neutral", "hue"] as const).map((tone) => (
        <figure
          key={tone}
          className="m-0 flex w-full min-w-0 flex-col items-center gap-3 text-center"
          {...(tone === "hue" ? hueScope(18, "pop") : {})}
        >
          <div className="flex min-h-8 w-full min-w-0 flex-col items-center gap-3">
            <span className="flex items-center gap-2">
              Waiting requests
              <Count tone={tone} aria-label="4 waiting requests">
                4
              </Count>
            </span>
          </div>
          <figcaption className="text-muted-foreground text-xs">
            {tone === "hue" ? "hue, in a hue 18 scope" : tone}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
