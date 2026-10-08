import type { Wavelength, LogEntry } from "@lucent/schemas";
export type Data = { wavelengths: Wavelength[]; log: LogEntry[] };
export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export async function loadData(): Promise<Data> {
  const g = async <T,>(n: string) => (await fetch(`${base}/data/${n}.json`)).json() as Promise<T>;
  const [wavelengths, log] = await Promise.all([g<Wavelength[]>("wavelengths"), g<LogEntry[]>("log")]);
  return { wavelengths, log };
}
