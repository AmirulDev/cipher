import { Button } from "@novic-vault/cipher/ui/button";
import * as UI from "@novic-vault/cipher/ui/dropdown-menu";
import { Icon } from "@novic-vault/cipher/ui/icon";

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] items-start justify-items-center gap-x-6 gap-y-8">
      <figure className="m-0 flex w-full min-w-0 flex-col items-center gap-3 text-center">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-center gap-3">
          <UI.DropdownMenu>
            <UI.DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" icon="plus">
                Add method
              </Button>
            </UI.DropdownMenuTrigger>
            <UI.DropdownMenuContent>
              <UI.DropdownMenuItem description="Devices enroll over HTTPS">
                <Icon name="server" />
                EST
              </UI.DropdownMenuItem>
              <UI.DropdownMenuItem
                description="Clients request certificates with an ACME client"
                disabledReason="ACME is already enabled on this profile"
              >
                <Icon name="globe" />
                ACME
              </UI.DropdownMenuItem>
              <UI.DropdownMenuItem
                description="Windows machines and users enroll through Group Policy"
                disabledHint="Needs an Active Directory connection"
                disabledReason="Microsoft Autoenrollment needs an Active Directory connection with certificate enrollment rights. Add one under App Connections, then come back to enable it on this profile."
              >
                <Icon name="building" />
                Microsoft Autoenrollment
              </UI.DropdownMenuItem>
              <UI.DropdownMenuItem disabledReason="Your role can't manage enrollment methods">
                <Icon name="braces" />
                API
              </UI.DropdownMenuItem>
            </UI.DropdownMenuContent>
          </UI.DropdownMenu>
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"Reason in a tooltip"}
        </figcaption>
      </figure>
    </div>
  );
}
