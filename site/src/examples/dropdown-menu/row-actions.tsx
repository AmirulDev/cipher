import { Button } from "@novic-vault/cipher/ui/button";
import * as UI from "@novic-vault/cipher/ui/dropdown-menu";

import { OverlayStage } from "../overlay-stage";

const owned = [
  "Expiring in 30 days",
  "Settlement and payments edge certificates owned by the platform team"
];
const shared = ["All certificates", "Revoked this quarter"];

export default function Example() {
  return (
    <OverlayStage height={300}>
      <UI.DropdownMenu open modal={false}>
        <UI.DropdownMenuTrigger asChild>
          <Button variant="outline" layout="trigger" icon="layers" className="max-w-80">
            Expiring in 30 days
          </Button>
        </UI.DropdownMenuTrigger>
        <UI.DropdownMenuContent
          className="max-w-80"
          onCloseAutoFocus={(event) => event.preventDefault()}
        >
          <UI.DropdownMenuLabel>Your views</UI.DropdownMenuLabel>
          {owned.map((name, index) => (
            <UI.DropdownMenuItem
              key={name}
              ref={
                index === 0
                  ? (node) => {
                      if (node) requestAnimationFrame(() => node.focus({ preventScroll: true }));
                    }
                  : undefined
              }
              actions={[
                { label: `Share ${name}`, icon: "user-plus", onSelect: () => {} },
                {
                  label: `Delete ${name}`,
                  icon: "trash",
                  variant: "destructive",
                  onSelect: () => {}
                }
              ]}
            >
              {name}
            </UI.DropdownMenuItem>
          ))}
          <UI.DropdownMenuSeparator />
          <UI.DropdownMenuLabel>Shared with you</UI.DropdownMenuLabel>
          {shared.map((name) => (
            <UI.DropdownMenuItem key={name}>{name}</UI.DropdownMenuItem>
          ))}
        </UI.DropdownMenuContent>
      </UI.DropdownMenu>
    </OverlayStage>
  );
}
