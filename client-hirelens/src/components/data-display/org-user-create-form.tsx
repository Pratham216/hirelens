import { useState } from "react";
import { FilterChipButton } from "@/components/primitives/filter-chip-button";
import { TextField } from "@/components/primitives/text-field";

export function OrgUserCreateForm({
  onCreateUser,
  isCreatingUser,
}: {
  onCreateUser: (input: {
    email: string;
    password: string;
    firstName: string;
  }) => void;
  isCreatingUser: boolean;
}) {
  const [newEmail, setNewEmail] = useState("");
  const [newPasswordValue, setNewPasswordValue] = useState("");
  const [newFirstName, setNewFirstName] = useState("");

  return (
    <div className="mb-2 flex flex-col gap-2 rounded border border-border p-2">
      <p className="text-fg-muted text-xs">Add user to this organisation</p>
      <TextField
        onChange={(event) => setNewFirstName(event.target.value)}
        placeholder="First name"
        value={newFirstName}
        variant="compact"
      />
      <TextField
        onChange={(event) => setNewEmail(event.target.value)}
        placeholder="Email"
        value={newEmail}
        variant="compact"
      />
      <TextField
        onChange={(event) => setNewPasswordValue(event.target.value)}
        placeholder="Temporary password (min 8 chars)"
        type="password"
        value={newPasswordValue}
        variant="compact"
      />
      <div>
        <FilterChipButton
          active={false}
          disabled={
            newEmail.trim().length === 0 ||
            newFirstName.trim().length === 0 ||
            newPasswordValue.length < 8 ||
            isCreatingUser
          }
          onClick={() => {
            onCreateUser({
              email: newEmail.trim(),
              password: newPasswordValue,
              firstName: newFirstName.trim(),
            });
            setNewEmail("");
            setNewPasswordValue("");
            setNewFirstName("");
          }}
        >
          {isCreatingUser ? "Adding..." : "Add user"}
        </FilterChipButton>
      </div>
    </div>
  );
}
