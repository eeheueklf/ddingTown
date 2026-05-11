import { cn } from "@/lib/utils/format"
import { AuthStatus } from "@/features/_layouts/ui/auth-status"
import { ThemeToggle } from "./theme-toggle"
import { AlertCircle } from "lucide-react"

export function HeaderNavigation({
  className,
}: {
  className?: string
}) {

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b border-border/50 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70",
        className
      )}
    >
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-14 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* 버전 및 비공식 뱃지 (항상 노출) */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black font-mono bg-primary/10 text-primary px-1.5 py-0.5 rounded shadow-sm">
                v0.5.0
              </span>
              <span className="text-[10px] font-bold border border-amber-500/30 bg-amber-500/10 text-amber-600 px-1.5 py-0.5 rounded shadow-sm">
                비공식
              </span>
            </div>

            {/* 안내 문구 (화면이 작을 땐 숨김, md 이상에서 노출) */}
            <div className="hidden lg:flex items-center text-[11px] text-muted-foreground/80 font-medium">
              <AlertCircle className="w-3.5 h-3.5 mr-1 opacity-70" />
              본 사이트는 띵타이쿤 유저가 개인적으로 제작한 비공식 유저 웹사이트이며, 공식 서비스가 아닙니다.
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <AuthStatus />
          </div>

        </div>
      </div>
    </header>
  )
}