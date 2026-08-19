import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { Calculator, ExternalLink, Info, LucideIcon } from "lucide-react";

export interface UtilLinkItem {
  id: string;
  title: string;
  description: string; 
  href: string;
  isComingSoon?: boolean;
}

interface UtilCardProps {
  links: UtilLinkItem[];
}

export function UtilCard({ 
  links 
}: UtilCardProps) {
  return (
    <Card className="border-border/50 bg-secondary/20 shadow-none overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <Calculator className="w-4 h-4 text-primary" />
          제작 도구
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {links.map((link) => {
          if (link.isComingSoon) {
            return (
              <div key={link.id} className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                <div className="flex gap-2 items-start text-[11px] text-muted-foreground leading-relaxed">
                  <Info className="w-3 h-3 mt-0.5 shrink-0 text-primary" />
                  <p>{link.title}는 현재 <span className="text-primary font-bold">준비 중</span>입니다.</p>
                </div>
              </div>
            );
          }

          return (
            <Link
              key={link.id}
              href={link.href}
              prefetch={false}
              className="group flex items-center justify-between p-3 rounded-lg bg-background border border-border/50 hover:border-primary/50 transition-all"
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-bold">{link.title}</span>
                <span className="text-xs text-muted-foreground">{link.description}</span>
              </div>
              <ExternalLink className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}