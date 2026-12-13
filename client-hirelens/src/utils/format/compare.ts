export function reasonsEqual(
  a: string[] | undefined,
  b: string[] | undefined
): boolean {
  const left = a || [];
  const right = b || [];
  if (left.length !== right.length) {
    return false;
  }
  return left.every((value, index) => value === right[index]);
}
