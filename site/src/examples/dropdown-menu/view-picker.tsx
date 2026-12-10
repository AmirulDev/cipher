import { useState } from "react";

import { Button } from "@novic-vault/cipher/ui/button";
import * as UI from "@novic-vault/cipher/ui/dropdown-menu";

import { OverlayStage } from "../overlay-stage";

const owned = [
  { id: "expiring", name: "Expiring in 30 days" },
  {
    id: "settlement",
    name: "Settlement and payments edge certificates owned by the platform team"
  }
];
const shared = [
  { id: "all", name: "All certificates" },
  { id: "revoked", name: "Revoked this quarter" }
];

export default function Example() {
  const [view, setView] = useState("settlement");
  const name = [...owned, ...shared].find((entry) => entry.id === view)?.name;
  return (
    <OverlayStage height={300}>
      <UI.DropdownMenu open modal={false}>
        <UI.DropdownMenuTrigger asChild>
          <Button variant="outline" layout="trigger" icon="layers" className="max-w-[min(100%,20rem)]">
            {name}
          </Button>
        </UI.DropdownMenuTrigger>
        <UI.DropdownMenuContent
          className="max-w-80 [&_[data-slot=dropdown-menu-item-actions]]:opacity-100!"
          onCloseAutoFocus={(event) => event.preventDefault()}
        >
          <UI.DropdownMenuRadioGroup value={view} onValueChange={setView}>
            <UI.DropdownMenuLabel>Your views</UI.DropdownMenuLabel>
            {owned.map((entry) => (
              <UI.DropdownMenuRadioItem
                key={entry.id}
                value={entry.id}
                closeOnSelect
                actions={[
                  { label: `Share ${entry.name}`, icon: "user-plus", onSelect: () => {} },
                  {
                    label: `Delete ${entry.name}`,
                    icon: "trash",
                    variant: "destructive",
                    onSelect: () => {}
                  }
                ]}
              >
                {entry.name}
              </UI.DropdownMenuRadioItem>
            ))}
            <UI.DropdownMenuSeparator />
            <UI.DropdownMenuLabel>Shared with you</UI.DropdownMenuLabel>
            {shared.map((entry) => (
              <UI.DropdownMenuRadioItem key={entry.id} value={entry.id} closeOnSelect>
                {entry.name}
              </UI.DropdownMenuRadioItem>
            ))}
          </UI.DropdownMenuRadioGroup>
        </UI.DropdownMenuContent>
      </UI.DropdownMenu>
    </OverlayStage>
  );
}
