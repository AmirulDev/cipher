import { useState } from "react";

import { Button } from "@infisical/cipher/ui/button";
import { Field } from "@infisical/cipher/ui/field";
import { Input } from "@infisical/cipher/ui/input";
import { MultiStep, type MultiStepStep } from "@infisical/cipher/ui/multi-step";

type State = "new" | "connected" | "saved";

const completeLabels: Record<State, string> = {
  new: "Create variable",
  connected: "Save",
  saved: "Done"
};

const useVariableStep = (initialKey: string, state: State, closeLabel: string): MultiStepStep[] => {
  const [key, setKey] = useState(initialKey);
  return [
    {
      title: "Variable",
      heading: state === "new" ? "Create OAuth variable" : "OAuth variable",
      cancel: state === "saved" ? false : state === "connected" ? { label: closeLabel } : undefined,
      validate: () =>
        state === "saved" || key.trim() ? true : { fields: { key: "Enter a key." } },
      content: (
        <Field label="Key" name="key">
          <Input
            value={key}
            readOnly={state === "saved"}
            onChange={(event) => setKey(event.target.value)}
          />
        </Field>
      )
    }
  ];
};

const VariablePage = ({
  variableKey,
  state,
  closeLabel = "Close"
}: {
  variableKey: string;
  state: State;
  closeLabel?: string;
}) => (
  <MultiStep
    variant="page"
    steps={useVariableStep(variableKey, state, closeLabel)}
    completeLabel={completeLabels[state]}
  />
);

const VariableDialog = () => {
  const [saved, setSaved] = useState(false);
  return (
    <MultiStep
      variant="dialog"
      title="Create OAuth variable"
      steps={useVariableStep("GITHUB_OAUTH", saved ? "saved" : "new", "Close")}
      completeLabel={completeLabels[saved ? "saved" : "new"]}
      trigger={<Button variant="outline">Create OAuth variable</Button>}
      onOpenChange={(open) => {
        if (!open) setSaved(false);
      }}
      onComplete={async () => {
        if (saved) return true;
        await new Promise((resolve) => setTimeout(resolve, 300));
        setSaved(true);
        return false;
      }}
    />
  );
};

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-start gap-x-6 gap-y-8">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-start gap-3">
          <VariableDialog />
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"Dialog: Cancel before the save, Done alone after it"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <VariablePage variableKey="" state="new" />
        </div>
        <figcaption className="text-muted-foreground text-xs">{"Default Cancel"}</figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <VariablePage variableKey="GITHUB_OAUTH" state="connected" />
        </div>
        <figcaption className="text-muted-foreground text-xs">{"cancel={{ label: \"Close\" }}"}</figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <VariablePage variableKey="GITHUB_OAUTH" state="saved" />
        </div>
        <figcaption className="text-muted-foreground text-xs">{"cancel={false}"}</figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <VariablePage
            variableKey="PAYMENTS_LEDGER_GOOGLE_WORKSPACE_OAUTH_SERVICE_ACCOUNT_DELEGATED_ADMIN_US_EAST_1"
            state="connected"
            closeLabel="Close without reconnecting the account"
          />
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"Long key and a long Cancel label"}
        </figcaption>
      </figure>
    </div>
  );
}
