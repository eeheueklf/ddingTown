import { ChevronDown, ChevronUp } from "lucide-react"
import type { ReactNode } from "react"

type AccordionProps = {
  title: ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
  children: ReactNode;
  contentClassName?: string;
  headerClassName?: string;
};

export function Accordion({ title, isExpanded, onToggle, children, contentClassName, headerClassName }: AccordionProps) {
  return (
    <div className="border border-border rounded-xl overflow-hidden transition-all duration-300">
      <button
        className={`w-full p-4 flex justify-between items-center hover:bg-muted transition-colors ${headerClassName ?? ""}`}
        onClick={onToggle}
      >
        <span className="text-sm font-semibold text-foreground flex items-center gap-1.5">{title}</span>
        <span className="text-muted-foreground">
          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>
      {isExpanded && <div className={`animate-fade-in ${contentClassName ?? ""}`}>{children}</div>}
    </div>
  );
}
