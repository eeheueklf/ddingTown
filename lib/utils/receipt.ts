const STEPS = 40;

const edgePoints = Array.from({ length: STEPS + 1 }, (_, i) => ({
  pct: (i / STEPS) * 100,
  inset: i % 2 === 0 ? "0px" : "6px",
}));

export const RECEIPT_CLIP_PATH = `polygon(${[
  ...edgePoints.map(({ pct, inset }) => `${pct}% ${inset}`),
  ...edgePoints.map(({ pct, inset }) => `${100 - pct}% calc(100% - ${inset})`),
].join(", ")})`;
