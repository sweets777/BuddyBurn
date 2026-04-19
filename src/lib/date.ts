export function dateOnly(input: Date = new Date()): Date {
  return new Date(Date.UTC(input.getFullYear(), input.getMonth(), input.getDate()));
}
