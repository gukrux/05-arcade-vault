const scoreFormatter = new Intl.NumberFormat("es-ES");

/** Single place where scores get their thousands separators. */
export function formatScore(value: number): string {
  return scoreFormatter.format(value);
}
