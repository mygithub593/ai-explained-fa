import Link from "next/link";
import { ColabLink } from "./ColabLink";

const PYTORCH_APPENDIX_SLUG = "appendix-pytorch";

interface TryItInPyTorchProps {
  notebook: string;
  children: React.ReactNode;
}

export function TryItInPyTorch({ notebook, children }: TryItInPyTorchProps) {
  const branch = process.env.NEXT_PUBLIC_GIT_BRANCH ?? "main";
  const colabUrl = `https://colab.research.google.com/github/mygithub593/ai-explained-fa/blob/${branch}/notebooks/${notebook}.ipynb`;

  return (
    <div
      id="try-it-in-pytorch"
      data-nav-title="آزمایش در PyTorch"
      className="my-8 scroll-mt-20 rounded-xl border border-orange-500/20 bg-gradient-to-l from-orange-500/5 to-transparent p-6"
    >
      <p className="mb-2 text-xs font-bold text-orange-600 dark:text-orange-400">
        آزمایش در <bdi>PyTorch</bdi> (اختیاری)
      </p>
      <div className="mb-4 text-sm leading-relaxed text-foreground/80 [&>p]:my-1">
        {children}
      </div>
      <ColabLink href={colabUrl} />
      {notebook !== PYTORCH_APPENDIX_SLUG && (
        <div className="mt-3 text-xs text-muted">
          با <bdi>PyTorch</bdi> آشنا نیستید؟{" "}
          <Link
            href={`/${PYTORCH_APPENDIX_SLUG}`}
            className="font-medium text-orange-700 underline underline-offset-2 hover:text-orange-800 dark:text-orange-400 dark:hover:text-orange-300"
          >
            از ضمیمه PyTorch از صفر شروع کنید
          </Link>
          ؛ یک راهنمای ساده برای مبتدی‌ها.
        </div>
      )}
    </div>
  );
}
