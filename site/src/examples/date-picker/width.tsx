import { useState } from "react";

import { DatePicker } from "@novic-vault/cipher/ui/date-picker";
import { Field } from "@novic-vault/cipher/ui/field";

export default function Example() {
  const [empty, setEmpty] = useState<Date | undefined>();
  const [validUntil, setValidUntil] = useState<Date | undefined>(new Date(2027, 8, 30));
  const [review, setReview] = useState<Date | undefined>();
  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] items-start gap-6">
      <Field label="Valid until">
        <DatePicker width="sm" value={validUntil} onValueChange={setValidUntil} />
      </Field>
      <Field label="Retirement date" optional>
        <DatePicker width="sm" value={empty} onValueChange={setEmpty} />
      </Field>
      <Field label="Next access review for every member of this organization">
        <DatePicker
          width="sm"
          value={review}
          onValueChange={setReview}
          placeholder="Choose the next review date"
        />
      </Field>
    </div>
  );
}
