import { Anchor } from "lucide-react"

export function Header() {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400">
          <Anchor className="w-6 h-6" />
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Ocean Craft Optimizer</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            심해 어패류 가공 계산기
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">LNS V2 정밀 담금질 모델</p>
        </div>
      </div>
    </header>
  );
}
