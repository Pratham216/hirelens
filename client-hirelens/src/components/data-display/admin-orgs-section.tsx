import { AdminDriftSection } from "@/components/data-display/admin-drift-section";
import { OrgDetailPanel } from "@/components/data-display/org-detail-panel";
import { OrgsPanel } from "@/components/data-display/orgs-panel";
import { UserMoveDialog } from "@/components/data-display/user-move-dialog";
import { UserSearchPanel } from "@/components/data-display/user-search-panel";
import { useOrgAdminDashboard } from "@/hooks/flow/use-org-admin-dashboard";

export function AdminOrgsSection() {
  const admin = useOrgAdminDashboard();
  const orgs = admin.orgsQuery.data ?? [];
  const users = admin.usersQuery.data ?? [];
  const jobs = admin.jobsQuery.data ?? [];
  const movingUserName = admin.movingUser
    ? `${admin.movingUser.firstName} ${admin.movingUser.lastName}`
    : "";

  return (
    <div className="flex flex-col gap-4">
      {!admin.showDrift && (
        <>
          <UserSearchPanel
            isLoading={admin.userSearchQuery.isFetching}
            onPick={(row) => {
              if (row.organisationId) {
                admin.setSelectedOrgId(row.organisationId);
              }
              admin.setSelectedUserId(row.userId);
              admin.setRecordUserId(row.userId);
            }}
            onSearch={admin.setUserSearchQ}
            results={admin.userSearchQuery.data ?? []}
          />
          <div className="flex flex-col gap-4 md:flex-row md:items-start">
            <OrgsPanel
              isCreating={admin.isMutating}
              isLoading={admin.orgsQuery.isPending}
              onCreate={admin.createOrg}
              onSearchChange={admin.setSearch}
              onSelect={admin.setSelectedOrgId}
              onShowDrift={() => admin.setShowDrift(true)}
              orgs={orgs}
              search={admin.search}
              selectedOrgId={admin.selectedOrgId}
            />
            <OrgDetailPanel
              adminToken={admin.token}
              companyUsers={admin.allUsersQuery.data ?? []}
              companyUsersLoading={admin.clientsUnavailable}
              includeClients={admin.includeClients}
              isCreatingUser={admin.isMutating}
              isDeleting={admin.isMutating}
              isSaving={admin.isMutating}
              jobRecord={admin.jobRecordQuery.data ?? null}
              jobRecordLoading={admin.jobRecordQuery.isFetching}
              jobs={jobs}
              jobsLoading={admin.jobsUnavailable}
              newPassword={admin.newPassword}
              onAssignCompany={admin.assignCompany}
              onCreateUser={(input) =>
                admin.selectedOrgId
                  ? admin.createUser({
                      ...input,
                      organisationId: admin.selectedOrgId,
                    })
                  : undefined
              }
              onDelete={admin.deleteOrg}
              onDetachClient={admin.detachClient}
              onMoveUser={admin.setMoveUserId}
              onResetClientPassword={admin.resetPassword}
              onRoleChange={admin.changeRole}
              onSave={admin.saveOrg}
              onSelectUser={admin.setSelectedUserId}
              onShowJobRecord={admin.setRecordJobId}
              onShowRecord={admin.setRecordUserId}
              onToggleActive={admin.toggleActive}
              onToggleClients={admin.toggleClients}
              org={admin.orgQuery.data ?? null}
              orgRecord={
                (admin.orgQuery.data as unknown as Record<
                  string,
                  unknown
                > | null) ?? null
              }
              recordJobId={admin.recordJobId}
              recordLoading={admin.userRecordQuery.isFetching}
              recordUserId={admin.recordUserId}
              selectedUserId={admin.selectedUserId}
              userRecord={admin.userRecordQuery.data ?? null}
              users={users}
              usersLoading={admin.usersQuery.isPending}
            />
          </div>
        </>
      )}
      {admin.showDrift && (
        <AdminDriftSection
          drift={admin.driftQuery.data ?? null}
          isLoading={admin.driftQuery.isPending}
          onClose={() => admin.setShowDrift(false)}
          onJumpToOrg={(orgId) => {
            admin.setShowDrift(false);
            admin.setSelectedOrgId(orgId);
          }}
        />
      )}
      <UserMoveDialog
        currentOrgId={admin.selectedOrgId}
        isMoving={admin.isMutating}
        isPreviewing={admin.previewQuery.isFetching}
        moveJobs={admin.moveJobs}
        onClose={() => {
          admin.setMoveUserId(null);
          admin.setTargetOrgId("");
        }}
        onConfirm={admin.confirmMove}
        onMoveJobsChange={admin.setMoveJobs}
        onTargetChange={admin.setTargetOrgId}
        open={admin.moveUserId !== null}
        orgs={admin.allOrgs}
        preview={admin.previewQuery.data ?? null}
        targetOrgId={admin.targetOrgId}
        userName={movingUserName}
      />
    </div>
  );
}
