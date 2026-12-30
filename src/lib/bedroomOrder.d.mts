export function isBedroomFurniture(productType: string | null | undefined): boolean;
export function photoFinish(
  image: string | null | undefined,
  variants: ReadonlyArray<{ sku?: string | null; image?: string | null; finish?: string | null }>
): string;
export function mixBedroom<T>(
  items: readonly T[],
  describe: (item: T) => { title: string; productType: string; finish: string }
): T[];
