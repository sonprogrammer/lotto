export function formatExpectedCount(expected: number): string {
  return String(Number(expected.toFixed(expected < 1 ? 2 : 1)));
}
