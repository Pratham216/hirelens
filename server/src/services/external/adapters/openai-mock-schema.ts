export interface JsonSchema {
  type?: string | string[];
  properties?: Record<string, JsonSchema>;
  items?: JsonSchema;
  enum?: unknown[];
  const?: unknown;
  anyOf?: JsonSchema[];
  oneOf?: JsonSchema[];
  $ref?: string;
  minItems?: number;
  maxItems?: number;
  minimum?: number;
  format?: string;
}

export interface SchemaDocument extends JsonSchema {
  definitions?: Record<string, JsonSchema>;
  $defs?: Record<string, JsonSchema>;
  components?: { schemas?: Record<string, JsonSchema> };
}

const MAX_MOCK_ARRAY_ITEMS = 2;

const REF_PREFIX_REGEX = /^#\//;
const ESCAPED_SLASH_REGEX = /~1/g;
const ESCAPED_TILDE_REGEX = /~0/g;
const asTypeList = (type: string | string[] | undefined): string[] => {
  if (Array.isArray(type)) {
    return type;
  }
  return type === undefined ? [] : [type];
};

const effectiveType = (schema: JsonSchema): string | undefined => {
  const types = asTypeList(schema.type);
  return types.find((entry) => entry !== "null") ?? types[0];
};

const firstNonNullOption = (options: JsonSchema[]): JsonSchema | null => {
  const nonNull = options.find(
    (option) => !asTypeList(option.type).includes("null")
  );
  return nonNull ?? options[0] ?? null;
};

const lookupRefTarget = (
  ref: string,
  root: SchemaDocument
): JsonSchema | null => {
  const normalized = ref
    .replace(REF_PREFIX_REGEX, "")
    .replace(ESCAPED_SLASH_REGEX, "/")
    .replace(ESCAPED_TILDE_REGEX, "~");
  let current: unknown = root;
  for (const segment of normalized.split("/")) {
    if (typeof current !== "object" || current === null) {
      return null;
    }
    current = (current as Record<string, unknown>)[decodeURIComponent(segment)];
  }
  return typeof current === "object" && current !== null
    ? (current as JsonSchema)
    : null;
};

const mockString = (
  schema: JsonSchema,
  key: string | null | undefined
): string => {
  if (schema.format === "date") {
    return "2024-01-01";
  }
  if (schema.format === "date-time") {
    return "2024-01-01T00:00:00Z";
  }
  if (schema.format === "email") {
    return "mock@example.com";
  }
  if (schema.format === "uri") {
    return "https://mock.local/example";
  }
  return key ? `Mock ${key}` : "Mock value";
};

const mockObject = (
  schema: JsonSchema,
  document: SchemaDocument | undefined,
  seen: string[]
): Record<string, unknown> => {
  const result: Record<string, unknown> = {};
  for (const [property, propertySchema] of Object.entries(
    schema.properties ?? {}
  )) {
    result[property] = mockValueForSchema(
      propertySchema,
      document,
      seen,
      property
    );
  }
  return result;
};

const mockArray = (
  schema: JsonSchema,
  document: SchemaDocument | undefined,
  seen: string[],
  key: string | null | undefined
): unknown[] => {
  if (!schema.items || typeof schema.items !== "object") {
    return [];
  }
  const count = Math.min(
    schema.maxItems ?? MAX_MOCK_ARRAY_ITEMS,
    Math.max(schema.minItems ?? 0, 1)
  );
  return Array.from({ length: count }, () =>
    mockValueForSchema(schema.items as JsonSchema, document, seen, key)
  );
};

const mockPrimitive = (
  schema: JsonSchema,
  key: string | null | undefined
): unknown => {
  switch (effectiveType(schema)) {
    case "string": {
      return mockString(schema, key);
    }
    case "number":
    case "integer": {
      return schema.minimum ?? 0;
    }
    case "boolean": {
      return false;
    }
    case "null": {
      return null;
    }
    default: {
      return null;
    }
  }
};

interface UnionResult {
  handled: boolean;
  value: unknown;
}

const mockReference = (
  schema: JsonSchema,
  document: SchemaDocument | undefined,
  seen: string[],
  key: string | null | undefined
): UnionResult => {
  if (!(schema.$ref && document)) {
    return { handled: false, value: null };
  }
  if (seen.includes(schema.$ref)) {
    return { handled: true, value: null };
  }
  const target = lookupRefTarget(schema.$ref, document);
  return {
    handled: true,
    value: target
      ? mockValueForSchema(target, document, [...seen, schema.$ref], key)
      : null,
  };
};

const mockUnionOptions = (
  options: JsonSchema[] | undefined,
  document: SchemaDocument | undefined,
  seen: string[],
  key: string | null | undefined
): UnionResult => {
  if (!options || options.length === 0) {
    return { handled: false, value: null };
  }
  const option = firstNonNullOption(options);
  return {
    handled: true,
    value: option ? mockValueForSchema(option, document, seen, key) : null,
  };
};

export function mockValueForSchema(
  schema: JsonSchema | null | undefined,
  root?: SchemaDocument,
  seen: string[] = [],
  key?: string | null
): unknown {
  const document = root ?? (schema as SchemaDocument | null) ?? undefined;
  if (!schema || typeof schema !== "object") {
    return null;
  }
  const reference = mockReference(schema, document, seen, key);
  if (reference.handled) {
    return reference.value;
  }
  if (Array.isArray(schema.enum) && schema.enum.length > 0) {
    return schema.enum[0];
  }
  if (schema.const !== undefined) {
    return schema.const;
  }
  const unioned = mockUnionOptions(schema.anyOf, document, seen, key);
  if (unioned.handled) {
    return unioned.value;
  }
  const alternate = mockUnionOptions(schema.oneOf, document, seen, key);
  if (alternate.handled) {
    return alternate.value;
  }
  if (effectiveType(schema) === "object") {
    return mockObject(schema, document, seen);
  }
  if (effectiveType(schema) === "array") {
    return mockArray(schema, document, seen, key);
  }
  return mockPrimitive(schema, key);
}
