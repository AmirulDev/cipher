import { useState } from "react";

import { CodeEditor, type CodeEditorLanguage } from "@novic-vault/cipher/ui/code-editor";
import { Field } from "@novic-vault/cipher/ui/field";

const notes = [
  "Rotation window: Sundays 02:00 to 04:00 UTC",
  "Owner: platform-infrastructure-oncall@example.com",
  "",
  "If the payments-ledger-replication-readwrite-us-east-1-primary rotation fails twice, page the database team and pause the schedule.",
  '# Not a heading, *not emphasis*, {"not": "json"}'
].join("\n");

export default function Example() {
  const [text, setText] = useState(notes);
  const [unknown, setUnknown] = useState("[core]\n  editor = vim\n  autocrlf = input");
  const [empty, setEmpty] = useState("");
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-6">
      <Field label="ROTATION.txt">
        <CodeEditor value={text} onChange={setText} language="text" lineNumbers rows={6} />
      </Field>
      <Field label=".gitconfig, an unknown language">
        <CodeEditor
          value={unknown}
          onChange={setUnknown}
          language={"gitconfig" as CodeEditorLanguage}
          rows={3}
        />
      </Field>
      <Field label="Empty">
        <CodeEditor
          value={empty}
          onChange={setEmpty}
          language="text"
          placeholder="Notes for this rotation"
          rows={2}
        />
      </Field>
    </div>
  );
}
