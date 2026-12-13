function cleanArrayData(arr: unknown[]): void {
  for (let i = 0; i < arr.length; i++) {
    const item = arr[i];
    if (typeof item === "string" && item.trim() === "") {
      arr.splice(i, 1);
      i--;
    } else if (typeof item === "object" && item !== null) {
      cleanParsedData(item);
    }
  }
}

function cleanRecordData(record: Record<string, unknown>): void {
  for (const key of Object.keys(record)) {
    const val = record[key];
    if (typeof val === "string" && val.trim() === "") {
      record[key] = null;
    } else if (typeof val === "object" && val !== null) {
      cleanParsedData(val);
    }
  }
}

export function cleanParsedData(obj: unknown): void {
  if (!obj || typeof obj !== "object") {
    return;
  }

  if (Array.isArray(obj)) {
    cleanArrayData(obj);
  } else {
    cleanRecordData(obj as Record<string, unknown>);
  }
}
