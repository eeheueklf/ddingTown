import React from 'react';
import { RefreshCw, Link2, Check, CheckCheck, ExternalLink } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/ui/alert-dialog";
import { buttonVariants } from "@/shared/ui/button";

interface Props {
  title: string;
  images: string[];
  themeColor: 'green' | 'rose' | 'amber' | 'blue' | 'zinc';
  onReset: () => void;
  showUploadHint?: boolean;
  onShare?: () => void;
  shareCopied?: boolean;
  isSyncing?: boolean;
  wikiUrl?: string;
  lastUpdated?: string;
}

const COLOR_MAP = {
  green: {
    hoverLink: "hover:border-green-400 hover:text-green-600 dark:hover:text-green-400",
    pill: "text-green-700 dark:text-green-300 border border-green-300 dark:border-green-600",
    ping: "bg-green-500 dark:bg-green-400",
  },
  rose: {
    hoverLink: "hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400",
    pill: "text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-600",
    ping: "bg-rose-500 dark:bg-rose-400",
  },
  amber: {
    hoverLink: "hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400",
    pill: "text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-600",
    ping: "bg-amber-500 dark:bg-amber-400",
  },
  blue: {
    hoverLink: "hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400",
    pill: "text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-600",
    ping: "bg-blue-500 dark:bg-blue-400",
  },
  zinc: {
    hoverLink: "hover:border-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-400",
    pill: "text-zinc-700 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-650",
    ping: "bg-zinc-500 dark:bg-zinc-400",
  },
};

export function ExpertHeader({ title, images, themeColor, onReset, showUploadHint, onShare, shareCopied, isSyncing, wikiUrl, lastUpdated }: Props) {
  const colors = COLOR_MAP[themeColor];

  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex -space-x-2">
          {images.map((img, i) => (
            <img key={i} src={img} alt="" width={36} height={36} className="object-contain [image-rendering:pixelated]" />
          ))}
        </div>
        <div>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            {title}
          </h1>
          {showUploadHint && (
            <p className="text-muted-foreground text-xs mt-0.5">로그인시 프로필에 업로드됩니다.</p>
          )}
          {(wikiUrl || lastUpdated) && (
            <div className="flex flex-wrap items-center gap-2 mt-2">
              {wikiUrl && (
                <a
                  href={wikiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground border border-border px-2 py-1 rounded-full hover:border-foreground hover:text-foreground transition-colors"
                >
                  <ExternalLink className="w-3 h-3" />
                  공식 문서로 이동
                </a>
              )}
              {lastUpdated && (
                <span className="text-[10px] text-muted-foreground/70 font-mono">
                  최근 반영 {lastUpdated}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {onShare && (
          <button
            onClick={onShare}
            className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-blue-400 hover:text-blue-500 transition-colors"
          >
            {shareCopied ? <Check className="w-3 h-3 text-green-500" /> : <Link2 className="w-3 h-3" />}
            {shareCopied ? '복사됨!' : '시세 공유'}
          </button>
        )}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button
              className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-rose-400 hover:text-rose-500 transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              전체 초기화
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>전체 초기화할까요?</AlertDialogTitle>
              <AlertDialogDescription>
                이 화면에서 설정한 레벨이 모두 0이 되고 되돌릴 수 없어요.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction
                className={buttonVariants({ variant: "destructive" })}
                onClick={onReset}
              >
                초기화
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        {isSyncing === undefined ? (
          <div className={`flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-full ${colors.pill}`}>
            <span className="relative flex h-2 w-2">
              <span className={`relative inline-flex rounded-full h-2 w-2 ${colors.ping}`}></span>
            </span>
            자동 저장 중
          </div>
        ) : isSyncing ? (
          <div className={`flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-full ${colors.pill}`}>
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${colors.ping}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${colors.ping}`}></span>
            </span>
            동기화 중...
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-full text-green-700 dark:text-green-300 border border-green-300 dark:border-green-600">
            <CheckCheck className="w-3 h-3" />
            저장됨
          </div>
        )}
      </div>
    </header>
  );
}
