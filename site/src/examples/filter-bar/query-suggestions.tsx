import { useEffect, useRef, useState } from "react";

import type {
  FilterBarField,
  FilterBarFilter,
  FilterBarOption
} from "@novic-vault/cipher/patterns/filter-bar";
import { QueryInput } from "@novic-vault/cipher/patterns/query-input";

import { OverlayStage } from "../overlay-stage";

const events = [
  "secret.read",
  "secret.create",
  "secret.update",
  "secret.delete",
  "secret.rotation.failed-after-maximum-retries-on-external-provider",
  "member.invite",
  "identity.login"
].map((event): FilterBarOption => ({ value: event, label: event }));

const actors: FilterBarOption[] = [
  "maya@example.com",
  "sam@example.com",
  "ci-deployer",
  "maximiliana.fernandez-oyelaran@payments-platform.example.com"
].map((actor) => ({ value: actor, label: actor }));

const useActorSearch = () => {
  const timer = useRef<number | undefined>(undefined);
  const [options, setOptions] = useState(actors);
  const [loading, setLoading] = useState(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const onSearch = (query: string) => {
    window.clearTimeout(timer.current);
    setLoading(true);
    timer.current = window.setTimeout(() => {
      setOptions(actors.filter((actor) => actor.value.includes(query.trim().toLowerCase())));
      setLoading(false);
    }, 500);
  };
  return { options, loading, onSearch };
};

const focusAfterPrefix = (node: HTMLTextAreaElement | null) => {
  if (!node) return;
  const caret = node.value.indexOf("secret.") + "secret.".length;
  node.setSelectionRange(caret, caret);
  node.focus({ preventScroll: true });
};

export default function Example() {
  const [filters, setFilters] = useState<FilterBarFilter[]>([
    { field: "actor", values: ["ci-deployer"] },
    { field: "event", values: ["secret.read"] }
  ]);
  const actor = useActorSearch();
  const fields: FilterBarField[] = [
    { key: "actor", label: "Actor", type: "select", ...actor },
    { key: "event", label: "Event", type: "multi-select", options: events },
    {
      key: "source",
      label: "Source",
      type: "select",
      options: ["web", "cli", "api", "k8s-operator"].map((source) => ({
        value: source,
        label: source
      }))
    },
    { key: "path", label: "Secret path", type: "text" }
  ];
  return (
    <OverlayStage height={300}>
      <QueryInput
        ref={focusAfterPrefix}
        label="Audit log query"
        fields={fields}
        value={filters}
        onChange={setFilters}
        placeholder="actor:maya@example.com event:secret.read"
      />
    </OverlayStage>
  );
}
