// Next 15 passes route parameters as promises. Resolve them at the route
// boundary so the existing server component and SEO logic remains unchanged.
export type AsyncRouteProps<T> = {
  [K in keyof T]: K extends "params" | "searchParams" ? Promise<T[K]> : T[K];
};

export async function resolveRouteProps<T extends object>(
  props: AsyncRouteProps<T>,
): Promise<T> {
  const resolved = { ...props } as Record<string, unknown>;
  if ("params" in resolved) resolved.params = await resolved.params;
  if ("searchParams" in resolved) resolved.searchParams = await resolved.searchParams;
  return resolved as T;
}
