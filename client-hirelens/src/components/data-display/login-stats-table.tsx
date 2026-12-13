import type { LoginActivityUserStats } from "@hirelens/contracts/rest-login-activity-admin";
import { TableHeadCell, TableHeadRow } from "@/components/primitives/ui-kit";
import { formatAdminTimestamp } from "@/utils/format/date-time";

const CELL = "whitespace-nowrap px-6 py-3 text-fg text-sm";

export function LoginStatsTable({
  users,
}: {
  users: LoginActivityUserStats[];
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-white shadow-xs">
      <table className="w-full border-collapse text-left">
        <thead>
          <TableHeadRow>
            <TableHeadCell className="whitespace-nowrap">Email</TableHeadCell>
            <TableHeadCell align="right" className="whitespace-nowrap">
              Sign-ins
            </TableHeadCell>
            <TableHeadCell align="right" className="whitespace-nowrap">
              Sign-outs
            </TableHeadCell>
            <TableHeadCell align="right" className="whitespace-nowrap">
              OTPs sent
            </TableHeadCell>
            <TableHeadCell align="right" className="whitespace-nowrap">
              Devices today
            </TableHeadCell>
            <TableHeadCell className="whitespace-nowrap">
              Last sign-in
            </TableHeadCell>
            <TableHeadCell className="whitespace-nowrap">
              Last sign-in IP
            </TableHeadCell>
            <TableHeadCell className="whitespace-nowrap">
              Last flagged day
            </TableHeadCell>
          </TableHeadRow>
        </thead>
        <tbody className="divide-y divide-border">
          {users.map((user) => (
            <tr key={user.userId}>
              <td className={CELL} title={user.userId}>
                {user.email || user.userId}
              </td>
              <td className={`${CELL} text-right`}>{user.signIns}</td>
              <td className={`${CELL} text-right`}>{user.signOuts}</td>
              <td className={`${CELL} text-right`}>{user.otpsSent}</td>
              <td className={`${CELL} text-right`}>{user.devicesToday}</td>
              <td className={CELL}>
                {formatAdminTimestamp(user.lastSignInAt)}
              </td>
              <td className={CELL}>{user.lastSignInIp ?? "—"}</td>
              <td className={CELL}>{user.lastFlaggedDay ?? "—"}</td>
            </tr>
          ))}
          {users.length === 0 ? (
            <tr>
              <td
                className="px-6 py-12 text-center font-medium text-fg-muted text-sm"
                colSpan={8}
              >
                No sign-in activity recorded yet.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
