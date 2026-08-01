type PlatWithDecimalPrice = {
  prix: {
    toNumber(): number;
  };
};

export function serializePlat<T extends PlatWithDecimalPrice>(
  plat: T
): Omit<T, "prix"> & { prix: number } {
  return {
    ...plat,
    prix: plat.prix.toNumber(),
  };
}
