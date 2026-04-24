export function Card({children}: {children: React.ReactNode;}) {
  return (
    <div className="flex flex-col gap-4 p-4 border border-border/50 rounded-2xl bg-secondary/20 max-w-sm">
        {children}
    </div>
  )
}