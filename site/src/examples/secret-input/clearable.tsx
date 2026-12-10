import { useRef, useState } from "react";

import { Button } from "@novic-vault/cipher/ui/button";
import { Field } from "@novic-vault/cipher/ui/field";
import { SecretInput } from "@novic-vault/cipher/ui/secret-input";

function ClearableSecret({
  label,
  initial,
  multiline,
  caption
}: {
  label: string;
  initial: string;
  multiline?: boolean;
  caption: string;
}) {
  const [value, setValue] = useState(initial);
  const input = useRef<HTMLTextAreaElement>(null);
  return (
    <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
      <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
        <Field label={label}>
          <SecretInput
            ref={input}
            multiline={multiline}
            value={value}
            onChange={setValue}
            placeholder="Paste a value"
            trailing={
              value !== "" && (
                <Button
                  type="button"
                  variant="ghost"
                  iconOnly
                  icon="x"
                  onClick={() => {
                    setValue("");
                    input.current?.focus();
                  }}
                >
                  Clear value
                </Button>
              )
            }
          />
        </Field>
      </div>
      <figcaption className="text-muted-foreground text-xs">{caption}</figcaption>
    </figure>
  );
}

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] items-start gap-x-6 gap-y-8">
      <ClearableSecret label="Webhook secret" initial="" caption="Empty, no Clear button" />
      <ClearableSecret
        label="Access token"
        initial="fabricated-example-token-7f3a"
        caption="Clear after Show value"
      />
      <ClearableSecret
        label="Signing key"
        initial="fabricated-example-signing-key-4b9e1c0d7a2f8e6b3c5d9a1f0e7b2c4d8a6f3e1b9c0d5a7f2e8b4c6d1a3f9e0b7c5d2a8f6e4b1c3d9a0f7e2b8c6d4a1f5e3b9c7d0a2f8e6b4c1d3a9f7e5b0c2d8a6f4e1b3c9d7a5f0e2b8c6d4a"
        caption="Long value"
      />
      <ClearableSecret
        label="Certificate"
        multiline
        initial={"-----BEGIN EXAMPLE-----\nnot-a-real-certificate\n-----END EXAMPLE-----"}
        caption="Multiline"
      />
    </div>
  );
}
