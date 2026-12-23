import { ChevronDown } from "lucide-react"
import type { ReactNode } from "react"

type AccordionProps = {
  title: ReactNode;
  titleRight?: ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
  children: ReactNode;
  contentClassName?: string;
  headerClassName?: string;
};

export function Accordion({ title, titleRight, isExpanded, onToggle, children, contentClassName, headerClassName }: AccordionProps) {
  return (
    <div className="border border-border rounded-xl overflow-hidden transition-all duration-300">
      <button
        suppressHydrationWarning
        className={`w-full p-4 flex justify-between items-center hover:bg-muted transition-colors ${headerClassName ?? ""}`}
        onClick={onToggle}
      >
        <div className="flex-1 flex items-center justify-between mr-3 min-w-0">
          <span className="text-sm font-semibold text-foreground flex items-center gap-1.5 min-w-0 shrink-0">{title}</span>
          {titleRight && (
            <div className="flex items-center gap-1.5 ml-2 min-w-0 overflow-hidden" onClick={e => e.stopPropagation()}>
              {titleRight}
            </div>
          )}
        </div>
        <span className="text-muted-foreground shrink-0">
          <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`} />
        </span>
      </button>
      {isExpanded && <div className={`animate-in fade-in-0 duration-200 ${contentClassName ?? ""}`}>{children}</div>}
    </div>
  );
}

