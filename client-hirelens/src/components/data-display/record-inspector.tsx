function formatScalar(value: unknown): string {
  if (value === null) {
    return "null";
  }
  if (value === undefined) {
    return "—";
  }
  if (typeof value === "string") {
    return value.length > 0 ? value : "(empty)";
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return "";
}

function isIdLike(key: string): boolean {
  return key === "_id" || key === "id" || key.endsWith("Id");
}

function RecordEntries({
  record,
  depth,
}: {
  record: Record<string, unknown>;
  depth: number;
}) {
  const entries = Object.entries(record).filter(
    ([key]) => key !== "__v" && key !== "$__"
  );
  if (entries.length === 0) {
    return <p className="text-fg-muted text-xs">No fields.</p>;
  }
  return (
    <div className="flex flex-col gap-1">
      {entries.map(([key, value]) => {
        if (value !== null && typeof value === "object") {
          if (Array.isArray(value)) {
            return (
              <div className="text-xs" key={key}>
                <span className="font-semibold">{key}</span>
                <span className="text-fg-muted"> [{value.length}]</span>
                {depth < 2 && value.length > 0 && (
                  <div className="mt-1 ml-3 flex flex-col gap-1 border-border border-l pl-2">
                    {value.slice(0, 10).map((item) =>
                      item !== null &&
                      typeof item === "object" &&
                      !Array.isArray(item) ? (
                        <RecordEntries
                          depth={depth + 1}
                          key={JSON.stringify(item).slice(0, 64)}
                          record={item as Record<string, unknown>}
                        />
                      ) : (
                        <span
                          className={isIdLike(key) ? "font-mono" : undefined}
                          key={formatScalar(item)}
                        >
                          {formatScalar(item)}
                        </span>
                      )
                    )}
                    {value.length > 10 && (
                      <span className="text-fg-muted">
                        …and {value.length - 10} more
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          }
          return (
            <div className="text-xs" key={key}>
              <span className="font-semibold">{key}</span>
              {depth < 2 ? (
                <div className="mt-1 ml-3 border-border border-l pl-2">
                  <RecordEntries
                    depth={depth + 1}
                    record={value as Record<string, unknown>}
                  />
                </div>
              ) : (
                <span className="text-fg-muted"> {"{…}"}</span>
              )}
            </div>
          );
        }
        return (
          <div className="text-xs" key={key}>
            <span className="font-semibold">{key}: </span>
            <span className={isIdLike(key) ? "font-mono" : undefined}>
              {formatScalar(value)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function RecordInspector({ record }: { record: unknown }) {
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    return <p className="text-fg-muted text-sm">No record loaded.</p>;
  }
  return (
    <div className="rounded border border-border bg-surface-muted p-2">
      <RecordEntries depth={0} record={record as Record<string, unknown>} />
    </div>
  );
}
