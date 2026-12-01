interface SsrCounts {
  ssrStarts: number;
  ssrStops: number;
}

const host = globalThis as typeof globalThis & {
  __middlewareSsrCounts?: SsrCounts;
};

export const ssrCounts = (host.__middlewareSsrCounts ??= {
  ssrStarts: 0,
  ssrStops: 0,
});
