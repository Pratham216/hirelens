import { formatDate } from "@hirelens/shared-utils/date-utils";
import { OrgUserCreateForm } from "@/components/data-display/org-user-create-form";
import { RecordInspector } from "@/components/data-display/record-inspector";
import { FilterChipButton } from "@/components/primitives/filter-chip-button";
import { LinkButton } from "@/components/primitives/link-button";
import { SelectField } from "@/components/primitives/select-field";
import type { AdminOrgUser } from "@/types/admin";

const ROLES = ["admin", "recruiter", "viewer", "client"];

export function OrgUsersPanel({
  users,
  usersLoading,
  includeClients,
  onToggleClients,
  onSelectUser,
  selectedUserId,
  onRoleChange,
  onToggleActive,
  onDetachClient,
  onResetClientPassword,
  newPassword,
  onMoveUser,
  onCreateUser,
  isCreatingUser,
  recordUserId,
  userRecord,
  recordLoading,
  onShowRecord,
}: {
  users: AdminOrgUser[];
  usersLoading: boolean;
  includeClients: boolean;
  onToggleClients: () => void;
  onSelectUser: (userId: string | null) => void;
  selectedUserId: string | null;
  onRoleChange: (userId: string, role: string) => void;
  onToggleActive: (userId: string, deactivate: boolean) => void;
  onDetachClient: (userId: string) => void;
  onResetClientPassword: (userId: string) => void;
  newPassword: string | null;
  onMoveUser: (userId: string) => void;
  onCreateUser: (input: {
    email: string;
    password: string;
    firstName: string;
  }) => void;
  isCreatingUser: boolean;
  recordUserId: string | null;
  userRecord: Record<string, unknown> | null;
  recordLoading: boolean;
  onShowRecord: (userId: string | null) => void;
}) {
  return (
    <>
      <div className="mt-4 mb-2 flex items-center justify-between">
        <h3 className="font-semibold text-lg">Users</h3>
        <LinkButton onClick={onToggleClients}>
          {includeClients ? "Hide clients" : "Show clients"}
        </LinkButton>
      </div>
      <OrgUserCreateForm
        isCreatingUser={isCreatingUser}
        onCreateUser={onCreateUser}
      />
      {newPassword && (
        <p className="mb-2 rounded bg-surface-muted p-2 text-xs">
          New client password: <span className="font-mono">{newPassword}</span>
        </p>
      )}
      <div className="max-h-72vh overflow-auto text-sm">
        {!usersLoading && users.length === 0 && (
          <p className="text-fg-muted text-sm">
            No users in this organisation.
          </p>
        )}
        {users.map((user) => (
          <div className="mb-2 rounded border border-border p-2" key={user._id}>
            <LinkButton
              onClick={() =>
                onSelectUser(
                  selectedUserId === user.userId ? null : user.userId
                )
              }
            >
              <span className="font-semibold">
                {user.firstName} {user.lastName}
              </span>
            </LinkButton>
            <div className="text-fg-muted text-xs">
              {user.email ?? "no email"} · {user.role}
              {user.clientProfileName
                ? ` · client: ${user.clientProfileName}`
                : ""}
            </div>
            <div className="text-fg-muted text-xs">
              Joined {formatDate(user.createdAt)} ·{" "}
              {user.is_verified === false ? "unverified" : "verified"}
            </div>
            <div className="font-mono text-fg-muted text-xs">{user.userId}</div>
            {selectedUserId === user.userId && (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <SelectField
                  defaultValue={user.role}
                  onChange={(event) =>
                    onRoleChange(user.userId, event.target.value)
                  }
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </SelectField>
                <FilterChipButton
                  active={false}
                  onClick={() => onMoveUser(user.userId)}
                >
                  Move...
                </FilterChipButton>
                <FilterChipButton
                  active={recordUserId === user.userId}
                  onClick={() =>
                    onShowRecord(
                      recordUserId === user.userId ? null : user.userId
                    )
                  }
                >
                  {recordUserId === user.userId
                    ? "Hide full record"
                    : "Full record"}
                </FilterChipButton>
                <FilterChipButton
                  active={false}
                  onClick={() => onToggleActive(user.userId, true)}
                >
                  Deactivate
                </FilterChipButton>
                {user.role === "client" && (
                  <>
                    <FilterChipButton
                      active={false}
                      onClick={() => onDetachClient(user.userId)}
                    >
                      Detach client
                    </FilterChipButton>
                    <FilterChipButton
                      active={false}
                      onClick={() => onResetClientPassword(user.userId)}
                    >
                      Reset password
                    </FilterChipButton>
                  </>
                )}
              </div>
            )}
            {recordUserId === user.userId && (
              <div className="mt-2">
                {recordLoading ? (
                  <p className="text-fg-muted text-xs">Loading record...</p>
                ) : (
                  <RecordInspector record={userRecord} />
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
