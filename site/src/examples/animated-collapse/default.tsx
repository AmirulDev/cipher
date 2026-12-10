import { useState } from "react";

import { AnimatedCollapse } from "@novic-vault/cipher/ui/animated-collapse";
import { Button } from "@novic-vault/cipher/ui/button";
import { Field } from "@novic-vault/cipher/ui/field";
import { Input } from "@novic-vault/cipher/ui/input";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-6">
      <Button aria-expanded={open} aria-controls="advanced-settings" onClick={() => setOpen(!open)}>
        Advanced settings
      </Button>
      <AnimatedCollapse className="w-full" id="advanced-settings" open={open} lazy>
        <Field
          label="Retention note"
          description="This draft survives closing and reopening the region."
        >
          <Input defaultValue="Keep for 30 days" />
        </Field>
      </AnimatedCollapse>
    </div>
  );
}
