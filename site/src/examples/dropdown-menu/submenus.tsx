import { useEffect, useState } from "react";

import { Button } from "@novic-vault/cipher/ui/button";
import * as UI from "@novic-vault/cipher/ui/dropdown-menu";

import { environments, OverlayStage } from "../overlay-stage";

export default function Example() {
  const [more, setMore] = useState(false);
  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setMore(true));
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <OverlayStage height={400}>
      <UI.DropdownMenu open modal={false}>
        <UI.DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" icon="plus">
            Add new
          </Button>
        </UI.DropdownMenuTrigger>
        <UI.DropdownMenuContent onCloseAutoFocus={(event) => event.preventDefault()}>
          <UI.DropdownMenuItem>Secret</UI.DropdownMenuItem>
          <UI.DropdownMenuItem>Folder</UI.DropdownMenuItem>
          <UI.DropdownMenuItem>Dynamic secret</UI.DropdownMenuItem>
          <UI.DropdownMenuItem>Secret rotation</UI.DropdownMenuItem>
          <UI.DropdownMenuSeparator />
          <UI.DropdownMenuSub open={more} onOpenChange={setMore}>
            <UI.DropdownMenuSubTrigger>More</UI.DropdownMenuSubTrigger>
            <UI.DropdownMenuSubContent>
              <UI.DropdownMenuItem>Copy secret from another environment</UI.DropdownMenuItem>
              <UI.DropdownMenuSub>
                <UI.DropdownMenuSubTrigger>Import from</UI.DropdownMenuSubTrigger>
                <UI.DropdownMenuSubContent>
                  {environments.map((name) => (
                    <UI.DropdownMenuItem key={name}>{name}</UI.DropdownMenuItem>
                  ))}
                </UI.DropdownMenuSubContent>
              </UI.DropdownMenuSub>
              <UI.DropdownMenuItem>Replicate a folder with its imports</UI.DropdownMenuItem>
            </UI.DropdownMenuSubContent>
          </UI.DropdownMenuSub>
        </UI.DropdownMenuContent>
      </UI.DropdownMenu>
    </OverlayStage>
  );
}
