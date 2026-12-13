import type { LoginActivityEventType } from "@hirelens/contracts/rest-login-activity-admin";
import { useDeferredValue, useState } from "react";
import {
  useLoginEventsQuery,
  useLoginStatsQuery,
} from "@/hooks/query/use-login-activity-admin-queries";

export function useLoginActivityAdmin(token: string | null) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);
  const [email, setEmailState] = useState("");
  const [type, setTypeState] = useState<LoginActivityEventType | "">("");
  const deferredEmail = useDeferredValue(email.trim());
  const statsQuery = useLoginStatsQuery(token);
  const eventsQuery = useLoginEventsQuery(token, {
    page,
    limit,
    email: deferredEmail,
    type,
  });

  return {
    statsQuery,
    eventsQuery,
    filters: {
      email,
      type,
      setEmail: (value: string) => {
        setEmailState(value);
        setPage(1);
      },
      setType: (value: LoginActivityEventType | "") => {
        setTypeState(value);
        setPage(1);
      },
    },
    pagination: { page, limit, setPage, setLimit },
    refresh: () => {
      statsQuery.refetch();
      eventsQuery.refetch();
    },
  };
}
