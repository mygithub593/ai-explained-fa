import Link from "next/link";

/** Home-page banner for the PyTorch notebooks and the PyTorch appendix. */
export function PyTorchPromo() {
  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-orange-500/20 bg-gradient-to-l from-orange-500/10 to-orange-500/0 p-6 sm:flex-row sm:items-center">
      <div className="flex-1">
        <div className="text-xs font-bold text-orange-700 dark:text-orange-400">
          می‌خواهید خودتان کد بزنید؟
        </div>
        <h2 className="mt-1 text-xl font-bold text-foreground">
          هر فصل کد واقعی <bdi>PyTorch</bdi> دارد
        </h2>
        <p className="mt-1 text-sm text-muted">
          در پایان هر فصل یک نوت‌بوک اختیاری وجود دارد که می‌توانید بدون هیچ
          نصبی در <bdi>Google Colab</bdi> اجرا کنید. با <bdi>PyTorch</bdi>{" "}
          آشنا نیستید؟ ضمیمه{" "}
          <span className="font-medium text-foreground">
            <bdi>PyTorch</bdi> از صفر
          </span>{" "}
          به اندازه کافی شما را برای همراهی با کدها آماده می‌کند.
        </p>
      </div>
      <Link
        href="/appendix-pytorch"
        className="shrink-0 self-start rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 sm:self-center"
      >
        <bdi>PyTorch</bdi> از صفر ←
      </Link>
    </div>
  );
}
