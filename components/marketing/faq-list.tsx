import { faqs } from "@/lib/content/site";

export function FaqList() {
  return (
    <div className="divide-y divide-line border-y border-line">
      {faqs.map((item) => (
        <details key={item.id} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-base font-semibold text-ink">
            {item.question}
            <span className="text-lg text-secondary transition-transform duration-200 group-open:rotate-45" aria-hidden="true">
              +
            </span>
          </summary>
          <div className="pb-5 pr-8 text-[15px] leading-7 text-secondary">{item.answer}</div>
        </details>
      ))}
    </div>
  );
}
