/**
 * Byte counts as `B`/`KB`/`MB`/`GB` for the recorder and the clipboard picker.
 *
 * The unit is picked after rounding, so a size just under a boundary moves up
 * a unit instead of showing as `1024.0 KB` or `1024 KB`: 1 048 575 bytes is
 * `1.0 MB`, not `1024.0 KB`.
 */
const UNITS = ["B", "KB", "MB", "GB"] as const;

function scaled(bytes: number, fractionDigits: (unit: number) => number): { text: string; unit: string } {
  let value = Math.max(0, bytes);
  let unit = 0;
  while (unit < UNITS.length - 1) {
    const digits = fractionDigits(unit);
    if (Number(value.toFixed(digits)) < 1024) break;
    value /= 1024;
    unit += 1;
  }
  return { text: value.toFixed(fractionDigits(unit)), unit: UNITS[unit] };
}

/** Recording and upload sizes: whole bytes, one decimal from KB up (`1.5 MB`). */
export function formatRecordingBytes(bytes: number | null): string {
  if (bytes === null || !(bytes > 0)) return "0 B";
  const { text, unit } = scaled(bytes, (unit) => (unit === 0 ? 0 : 1));
  return `${text} ${unit}`;
}

/** Clipboard image sizes: whole bytes and KB, one decimal from MB up (`512 KB`, `2.4 MB`). */
export function formatClipBytes(bytes: number): string {
  const { text, unit } = scaled(bytes, (unit) => (unit < 2 ? 0 : 1));
  return `${text} ${unit}`;
}
