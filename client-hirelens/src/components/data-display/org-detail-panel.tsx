import { useState } from "react";
import { OrgCompaniesPanel } from "@/components/data-display/org-companies-panel";
import { OrgDeleteDialog } from "@/components/data-display/org-delete-dialog";
import { OrgFieldsEditor } from "@/components/data-display/org-fields-editor";
import { OrgJobsPanel } from "@/components/data-display/org-jobs-panel";
import { OrgUsersPanel } from "@/components/data-display/org-users-panel";
import { RecordInspector } from "@/components/data-display/record-inspector";
import { LinkButton } from "@/components/primitives/link-button";
import type { AdminOrgDetail, AdminOrgJob, AdminOrgUser } from "@/types/admin";

export function OrgDetailPanel({
  adminToken,
  org,
  users,
  usersLoading,
  includeClients,
  companyUsers,
  companyUsersLoading,
  onAssignCompany,
  onToggleClients,
  onSelectUser,
  selectedUserId,
  onSave,
  isSaving,
  onDelete,
  isDeleting,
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
  jobs,
  jobsLoading,
  recordJobId,
  jobRecord,
  jobRecordLoading,
  onShowJobRecord,
  orgRecord,
}: {
  adminToken: string | null;
  org: AdminOrgDetail | null;
  users: AdminOrgUser[];
  usersLoading: boolean;
  includeClients: boolean;
  companyUsers: AdminOrgUser[];
  companyUsersLoading: boolean;
  onAssignCompany: (input: {
    orgId: string;
    kind: "job" | "client";
    recordId: string;
    profileId: string;
    expectedProfileId: string | null;
  }) => Promise<unknown>;
  onToggleClients: () => void;
  onSelectUser: (userId: string | null) => void;
  selectedUserId: string | null;
  onSave: (body: Record<string, unknown>) => Promise<unknown> | undefined;
  isSaving: boolean;
  onDelete: () => void;
  isDeleting: boolean;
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
  jobs: AdminOrgJob[];
  jobsLoading: boolean;
  recordJobId: string | null;
  jobRecord: Record<string, unknown> | null;
  jobRecordLoading: boolean;
  onShowJobRecord: (jobId: string | null) => void;
  orgRecord: Record<string, unknown> | null;
}) {
  const [showDelete, setShowDelete] = useState(false);

  if (!org) {
    return (
      <div className="w-full rounded-lg bg-white p-4 shadow md:w-1/2">
        <p className="text-fg-muted text-sm">
          Select an organisation to manage it.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full rounded-lg bg-white p-4 shadow md:w-1/2">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-semibold text-xl">Organisation</h2>
        <LinkButton disabled={isDeleting} onClick={() => setShowDelete(true)}>
          {isDeleting ? "Deleting..." : "Delete if empty"}
        </LinkButton>
      </div>
      <OrgDeleteDialog
        isDeleting={isDeleting}
        onDelete={onDelete}
        org={org}
        setShowDelete={setShowDelete}
        showDelete={showDelete}
      />
      <div className="flex flex-col gap-2 text-sm">
        <OrgFieldsEditor
          isSaving={isSaving}
          onSave={onSave}
          org={org}
          token={adminToken}
        />
        <div className="text-fg-muted text-xs">
          {org.users} users · {org.jobs} jobs · {org.applications} applications
        </div>
        <div className="font-mono text-fg-muted text-xs">{org._id}</div>
      </div>
      <OrgCompaniesPanel
        jobs={jobs}
        loading={companyUsersLoading || jobsLoading}
        onAssign={onAssignCompany}
        org={org}
        token={adminToken}
        users={companyUsers}
      />
      <OrgUsersPanel
        includeClients={includeClients}
        isCreatingUser={isCreatingUser}
        newPassword={newPassword}
        onCreateUser={onCreateUser}
        onDetachClient={onDetachClient}
        onMoveUser={onMoveUser}
        onResetClientPassword={onResetClientPassword}
        onRoleChange={onRoleChange}
        onSelectUser={onSelectUser}
        onShowRecord={onShowRecord}
        onToggleActive={onToggleActive}
        onToggleClients={onToggleClients}
        recordLoading={recordLoading}
        recordUserId={recordUserId}
        selectedUserId={selectedUserId}
        userRecord={userRecord}
        users={users}
        usersLoading={usersLoading}
      />
      <OrgJobsPanel
        isLoading={jobsLoading}
        jobRecord={jobRecord}
        jobs={jobs}
        onShowRecord={onShowJobRecord}
        recordJobId={recordJobId}
        recordLoading={jobRecordLoading}
      />
      <div className="mt-4">
        <h3 className="mb-2 font-semibold text-lg">Full organisation record</h3>
        <RecordInspector record={orgRecord} />
      </div>
    </div>
  );
}
