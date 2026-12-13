import { useState } from "react";
import { Button } from "../src/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../src/dropdown-menu";

export default {
  title: "Primitives/DropdownMenu",
  component: DropdownMenuContent,
};

export function Default() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button">Open menu</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Row actions</DropdownMenuLabel>
        <DropdownMenuItem>View candidate</DropdownMenuItem>
        <DropdownMenuItem>Transfer</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>Download</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function WithCheckbox() {
  const [checked, setChecked] = useState(true);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button">Filters</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuCheckboxItem
          checked={checked}
          onCheckedChange={setChecked}
        >
          Shortlisted only
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={false}>
          Maybe
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
