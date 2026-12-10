import { useState } from "react";

import { Button } from "@novic-vault/cipher/ui/button";
import { Field } from "@novic-vault/cipher/ui/field";
import { Input } from "@novic-vault/cipher/ui/input";
import { MultiStep, type MultiStepStep } from "@novic-vault/cipher/ui/multi-step";
import { toast } from "@novic-vault/cipher/ui/sonner";

const useVariableSteps = (
  initialKey: string,
  scopes: string,
  cancel: MultiStepStep["cancel"],
  save?: () => Promise<void>
): MultiStepStep[] => {
  const [key, setKey] = useState(initialKey);
  return [
    {
      title: "Variable",
      heading: "Create OAuth variable",
      nextLabel: "Create and sign in",
      validate: async () => {
        if (!key.trim()) return { fields: { key: "Enter a key." } };
        await save?.();
        return true;
      },
      content: (
        <Field label="Key" name="key">
          <Input value={key} onChange={(event) => setKey(event.target.value)} />
        </Field>
      )
    },
    {
      title: "Signed in",
      cancel,
      content: (
        <>
          <Field label="Key">
            <Input value={key} readOnly />
          </Field>
          <Field label="Scopes">
            <Input value={scopes} readOnly />
          </Field>
        </>
      )
    }
  ];
};

const VariablePage = ({
  variableKey,
  scopes = "repo read:org",
  step = 1,
  cancel
}: {
  variableKey: string;
  scopes?: string;
  step?: number;
  cancel?: MultiStepStep["cancel"];
}) => (
  <MultiStep
    variant="page"
    defaultStep={step}
    steps={useVariableSteps(variableKey, scopes, cancel)}
    completeLabel="Done"
  />
);

const VariableSheet = () => (
  <MultiStep
    variant="sheet"
    title="Create OAuth variable"
    trigger={<Button variant="outline">Create OAuth variable</Button>}
    steps={useVariableSteps("GITHUB_OAUTH", "repo read:org", false, async () => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      toast("Variable created.");
    })}
    completeLabel="Done"
  />
);

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-start gap-x-6 gap-y-8">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-start gap-3">
          <VariableSheet />
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"Sheet: the save lands on the final step, which shows only Done"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <VariablePage variableKey="GITHUB_OAUTH" />
        </div>
        <figcaption className="text-muted-foreground text-xs">{"Default: Back"}</figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <VariablePage variableKey="GITHUB_OAUTH" cancel={{ label: "Close" }} />
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"cancel={{ label: \"Close\" }}: closes instead of going back"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <VariablePage variableKey="GITHUB_OAUTH" cancel={false} />
        </div>
        <figcaption className="text-muted-foreground text-xs">{"cancel={false}"}</figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <VariablePage
            variableKey="PAYMENTS_LEDGER_GOOGLE_WORKSPACE_OAUTH_SERVICE_ACCOUNT_DELEGATED_ADMIN_US_EAST_1"
            scopes="https://www.googleapis.com/auth/admin.directory.user.readonly https://www.googleapis.com/auth/admin.directory.group.readonly"
            cancel={{ label: "Close without reconnecting the account" }}
          />
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"Long key, scopes and Close label"}
        </figcaption>
      </figure>
    </div>
  );
}
