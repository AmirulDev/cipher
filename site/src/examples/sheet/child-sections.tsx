import { Button } from "@infisical/cipher/ui/button";
import * as UI from "@infisical/cipher/ui/sheet";

const EditSkill = ({ name }: { name: string }) => (
  <>
    <UI.SheetHeader>
      <UI.SheetTitle>Edit {name}</UI.SheetTitle>
    </UI.SheetHeader>
    <UI.SheetBody>
      <p>Instructions the agent follows when it runs this skill.</p>
    </UI.SheetBody>
    <UI.SheetFooter>
      <UI.SheetClose asChild>
        <Button variant="primary">Save</Button>
      </UI.SheetClose>
    </UI.SheetFooter>
  </>
);

export default function Example() {
  return (
    <UI.Sheet>
      <UI.SheetTrigger asChild>
        <Button variant="outline">Edit skill</Button>
      </UI.SheetTrigger>
      <UI.SheetContent>
        <EditSkill name="rotate-credentials" />
      </UI.SheetContent>
    </UI.Sheet>
  );
}
