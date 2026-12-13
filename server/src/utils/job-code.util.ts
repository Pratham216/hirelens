const JOB_CODE_PREFIX_LENGTH = 3;
const JOB_CODE_NUMBER_WIDTH = 3;

export const buildJobCodePrefix = (baseName: string): string => {
  const letters = baseName.replace(/[^a-zA-Z]/g, "").toUpperCase();
  return letters
    .slice(0, JOB_CODE_PREFIX_LENGTH)
    .padEnd(JOB_CODE_PREFIX_LENGTH, "X");
};

// Job codes look like PRA001, PRA002: the first three letters of the
// poster's first name, then the next number for that prefix.
export const generateJobCode = async (
  baseName: string,
  findExistingCodes: (prefix: string) => Promise<string[]>
): Promise<string> => {
  const prefix = buildJobCodePrefix(baseName);
  const existing = await findExistingCodes(prefix);
  let highest = 0;
  for (const code of existing) {
    const n = Number.parseInt(code.slice(prefix.length), 10);
    if (Number.isFinite(n) && n > highest) {
      highest = n;
    }
  }
  return `${prefix}${String(highest + 1).padStart(JOB_CODE_NUMBER_WIDTH, "0")}`;
};
