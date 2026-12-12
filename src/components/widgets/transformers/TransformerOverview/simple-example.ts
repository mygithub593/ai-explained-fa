// Minimal data for the bird's-eye overview widget.
// This is intentionally separate from the astronaut example used by
// TransformerInAction: the overview's job is to convey "stacked layers + attention flow",
// not the meaning-tracking that TransformerInAction does.

import type { LayerId } from "@/components/widgets/transformers/TransformerInAction/types";

export interface OverviewToken {
  token: string;
  /**
   * Very short phrase showing what this token's vector "means" after each layer.
   * Keyed by layer id; only L0/L1/L2 are populated for this widget.
   */
  reps: Record<"L0" | "L1" | "L2", string>;
}

export interface OverviewAttentionPull {
  fromTokenIndex: number;
  toTokenIndex: number;
  weight: number;
  /** Stable id so multiple heads at the same layer can be distinguished if needed. */
  headId: string;
}

export interface OverviewLayer {
  id: LayerId;
  label: string;
  /** Pulls that the heads at this layer perform. Empty for L0 and Predict. */
  attention: OverviewAttentionPull[];
}

export interface OverviewExample {
  tokens: OverviewToken[];
  layers: OverviewLayer[];
  /** Top-k next-word predictions shown on the Predict cell. */
  predictions: { token: string; probability: number }[];
  /** Short text shown in the rep-box when the Predict cell is selected. */
  predictRep: string;
}

// Token indices: 0=the, 1=dog, 2=chased, 3=its
const tokens: OverviewToken[] = [
  {
    token: "the",
    reps: {
      L0: "حرف تعریف «the»",
      L1: "حرف تعریف «the»",
      L2: "حرف تعریف «the»",
    },
  },
  {
    token: "dog",
    reps: {
      L0: "سگ",
      L1: "یک سگِ مشخص",
      L2: "یک سگِ مشخص",
    },
  },
  {
    token: "chased",
    reps: {
      L0: "دنبال کرد",
      L1: "دنبال کردن توسط یک سگ",
      L2: "دنبال کردن توسط یک سگ",
    },
  },
  {
    token: "its",
    reps: {
      L0: "مالِ آن (its)",
      L1: "متعلق به موجودی که در حال دنبال کردن است",
      L2: "متعلق به یک سگِ مشخص که در حال دنبال کردن است",
    },
  },
];

const layers: OverviewLayer[] = [
  { id: "L0", label: "ورودی", attention: [] },
  {
    id: "L1",
    label: "توکن قبلی",
    attention: [
      { fromTokenIndex: 0, toTokenIndex: 1, weight: 1.0, headId: "prev" },
      { fromTokenIndex: 1, toTokenIndex: 2, weight: 1.0, headId: "prev" },
      { fromTokenIndex: 2, toTokenIndex: 3, weight: 1.0, headId: "prev" },
    ],
  },
  {
    id: "L2",
    label: "ارجاع ضمایر",
    attention: [
      // its (3) <- dog (1): picks up the noun "a specific dog"
      { fromTokenIndex: 1, toTokenIndex: 3, weight: 0.5, headId: "refers" },
      // its (3) <- chased (2): picks up the noun via "a dog that is chasing"
      { fromTokenIndex: 2, toTokenIndex: 3, weight: 0.5, headId: "refers" },
    ],
  },
  { id: "Predict", label: "پیش‌بینی", attention: [] },
];

export const simpleOverviewExample: OverviewExample = {
  tokens,
  layers,
  predictions: [
    { token: "tail", probability: 0.42 },
    { token: "owner", probability: 0.21 },
    { token: "leash", probability: 0.11 },
  ],
  predictRep: "tail (دُم)",
};
