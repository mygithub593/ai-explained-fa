import type { LayerId } from "@/components/widgets/transformers/TransformerInAction/types";

/**
 * Short, accessible summaries shown when the user clicks a layer label.
 * Tied to the simple "the dog chased its tail" example used by the overview widget.
 */
export const LAYER_SUMMARIES: Record<LayerId, string> = {
  L0: "این‌ها فقط معانیِ لغت‌نامه‌ای هستند؛ «dog» یعنی سگ و «its» یعنی مالِ آن، پیش از اینکه مدل به این فکر کرده باشد که واژه‌ها چطور کنار هم قرار گرفته‌اند.",
  L1: "هر واژه یک نسخه از واژهٔ دقیقاً پیش از خودش را برمی‌دارد. ساده‌ترین نوع بافت: همسایهٔ من کیست؟",
  L2: "ضمیر «its» به عقب نگاه می‌کند تا اسم‌هایی را که ممکن است به آن‌ها ارجاع دهد پیدا کند. دو گزینه می‌یابد: «dog» (که پس از L1 معنای «یک سگِ مشخص» دارد) و «chased» (که پس از L1 معنای «دنبال کردن توسط یک سگ» دارد). هر دو نامِ سگ را با خود دارند، فقط با اطلاعات جانبیِ متفاوت؛ بنابراین «its» هر دو را وارد می‌کند.",
  L3: "(در این مثال استفاده نشده است)",
  L4: "(در این مثال استفاده نشده است)",
  L5: "(در این مثال استفاده نشده است)",
  Predict: "مدل ردیفِ آخرین واژه را می‌خواند و آن را با تک‌تک واژه‌های واژگانش مقایسه می‌کند. بهترین حدس: «tail» (دُم).",
};
