import {
  LOGIN_ACTIVITY_EVENT_TYPES,
  LOGIN_ACTIVITY_PAGE_SIZES,
  type LoginActivityEventsPage,
  type LoginActivityEventType,
} from "@hirelens/contracts/rest-login-activity-admin";
import { SelectField } from "@/components/primitives/select-field";
import { TextField } from "@/components/primitives/text-field";
import {
  StatusBadge,
  TableHeadCell,
  TableHeadRow,
  TablePaginationBar,
} from "@/components/primitives/ui-kit";
import {
  LOGIN_EVENT_LABELS,
  LOGIN_EVENT_TONES,
  LOGIN_METHOD_LABELS,
} from "@/constants/login-activity.constants";
import { formatAdminTimestamp } from "@/utils/format/date-time";
import {
  formatDeviceShortId,
  formatUserAgentLabel,
} from "@/utils/format/user-agent";

const CELL = "whitespace-nowrap px-6 py-3 text-fg text-sm";

export interface LoginEventsFilters {
  email: string;
  type: LoginActivityEventType | "";
  setEmail: (value: string) => void;
  setType: (value: LoginActivityEventType | "") => void;
}

export interface LoginEventsPagination {
  page: number;
  limit: number;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
}

const isEventType = (value: string): value is LoginActivityEventType =>
  (LOGIN_ACTIVITY_EVENT_TYPES as readonly string[]).includes(value);

export function LoginEventsTable({
  data,
  filters,
  pagination,
  isFetching,
}: {
  data: LoginActivityEventsPage | undefined;
  filters: LoginEventsFilters;
  pagination: LoginEventsPagination;
  isFetching: boolean;
}) {
  const events = data?.events ?? [];
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white shadow-xs">
      <div className="flex flex-col gap-2 border-border border-b px-6 py-3 sm:flex-row sm:items-center">
        <div className="sm:w-72">
          <TextField
            aria-label="Filter by email"
            onChange={(e) => filters.setEmail(e.target.value)}
            placeholder="Filter by email"
            type="search"
            value={filters.email}
            variant="compact"
          />
        </div>
        <div className="sm:w-52">
          <SelectField
            aria-label="Filter by event"
            onChange={(e) =>
              filters.setType(isEventType(e.target.value) ? e.target.value : "")
            }
            value={filters.type}
          >
            <option value="">All events</option>
            {LOGIN_ACTIVITY_EVENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {LOGIN_EVENT_LABELS[type]}
              </option>
            ))}
          </SelectField>
        </div>
        <span className="text-fg-muted text-xs sm:ml-auto">
          {isFetching ? "Loading…" : `${data?.total ?? 0} events`}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <TableHeadRow>
              <TableHeadCell className="whitespace-nowrap">Time</TableHeadCell>
              <TableHeadCell className="whitespace-nowrap">Email</TableHeadCell>
              <TableHeadCell className="whitespace-nowrap">Event</TableHeadCell>
              <TableHeadCell className="whitespace-nowrap">
                Method
              </TableHeadCell>
              <TableHeadCell className="whitespace-nowrap">IP</TableHeadCell>
              <TableHeadCell className="whitespace-nowrap">
                Device
              </TableHeadCell>
              <TableHeadCell className="whitespace-nowrap">
                Browser
              </TableHeadCell>
            </TableHeadRow>
          </thead>
          <tbody className="divide-y divide-border">
            {events.map((event) => (
              <tr key={event.id}>
                <td className={CELL}>
                  {formatAdminTimestamp(event.createdAt)}
                </td>
                <td className={CELL} title={event.userId}>
                  {event.email || event.userId}
                </td>
                <td className={CELL}>
                  <StatusBadge tone={LOGIN_EVENT_TONES[event.type]}>
                    {LOGIN_EVENT_LABELS[event.type]}
                  </StatusBadge>
                </td>
                <td className={CELL}>
                  {event.method
                    ? (LOGIN_METHOD_LABELS[event.method] ?? event.method)
                    : "—"}
                </td>
                <td className={CELL}>{event.ip || "—"}</td>
                <td className={CELL} title={event.deviceId || undefined}>
                  {formatDeviceShortId(event.deviceId)}
                </td>
                <td className={CELL} title={event.userAgent || undefined}>
                  {formatUserAgentLabel(event.userAgent)}
                </td>
              </tr>
            ))}
            {events.length === 0 && !isFetching ? (
              <tr>
                <td
                  className="px-6 py-12 text-center font-medium text-fg-muted text-sm"
                  colSpan={7}
                >
                  No login events match these filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <TablePaginationBar
        limit={pagination.limit}
        onLimitChange={pagination.setLimit}
        onPageChange={pagination.setPage}
        page={pagination.page}
        pageSizeOptions={[...LOGIN_ACTIVITY_PAGE_SIZES]}
        total={data?.total ?? 0}
        totalPages={data?.totalPages ?? 1}
      />
    </div>
  );
}
