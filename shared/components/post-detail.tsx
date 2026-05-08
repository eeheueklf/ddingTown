import Link from "next/link"
import { Badge } from "@/shared/ui/badge"
import { Skeleton } from "@/shared/ui/skeleton"
import { MinecraftPreview } from "@/shared/components/minecraft-preview"
import { AlertCircle } from "lucide-react"
import { formatKoreanUnit } from "@/lib/utils/format"
import Image from "next/image";

// 가격 및 흥정 가능 뱃지 공통 컴포넌트
export function PriceDisplay({ price, canHaggle }: { price: number; canHaggle?: boolean }) {
  return (
    <div className="flex items-center gap-2 border-t pt-4">
      <Image
        src="/img/coin.png"
        alt="coin"
        width={20}
        height={20}
        unoptimized
        className="w-5 h-5 [image-rendering:pixelated]"
      />
      <span className="font-a2z text-gold text-lg">{formatKoreanUnit(price)}</span>
      <span className="text-sm text-muted-foreground">({price.toLocaleString()})</span>
      {canHaggle && (
        <Badge className="ml-auto px-2 text-xs bg-green-500/10 text-green-500 border-green-500/20">
          흥정가능
        </Badge>
      )}
    </div>
  )
}

// 길었던 SVG 분리
function DiscordIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.492c-1.53-.69-3.17-1.2-4.885-1.49a.075.075 0 0 0-.079.036c-.21.369-.444.85-.608 1.23a18.566 18.566 0 0 0-5.487 0 12.36 12.36 0 0 0-.617-1.23A.077.077 0 0 0 8.562 3c-1.714.29-3.354.8-4.885 1.491a.07.07 0 0 0-.032.027C.533 9.093-.32 13.555.099 17.961a.08.08 0 0 0 .031.055 20.03 20.03 0 0 0 5.993 2.98.078.078 0 0 0 .084-.026c.462-.62.874-1.275 1.226-1.963a.074.074 0 0 0-.041-.104 13.201 13.201 0 0 1-1.872-.878.075.075 0 0 1-.008-.125c.126-.093.252-.19.372-.287a.075.075 0 0 1 .078-.01c3.927 1.764 8.18 1.764 12.061 0a.075.075 0 0 1 .079.009c.12.098.245.195.372.288a.075.075 0 0 1-.006.125c-.598.344-1.22.635-1.873.877a.075.075 0 0 0-.041.105c.36.687.772 1.341 1.225 1.962a.077.077 0 0 0 .084.028 19.963 19.963 0 0 0 6.002-2.981.076.076 0 0 0 .032-.054c.5-5.094-.838-9.52-3.549-13.442a.06.06 0 0 0-.031-.028zM8.02 15.278c-1.182 0-2.157-1.069-2.157-2.38 0-1.312.956-2.38 2.157-2.38 1.21 0 2.176 1.077 2.157 2.38 0 1.312-.956 2.38-2.157 2.38zm7.975 0c-1.183 0-2.157-1.069-2.157-2.38 0-1.312.955-2.38 2.157-2.38 1.21 0 2.176 1.077 2.157 2.38 0 1.312-.946 2.38-2.157 2.38z" />
    </svg>
  )
}

// UserInfo 타이핑
export interface TradeUser {
  id?: string;
  name?: string;
  avatar_url?: string;
  minecraft_id?: string;
  discord_id?: string;
  provider_id?: string;
  created_at?: string;
}

export function UserInfo({ user }: { user: TradeUser }) {
  if (!user) return null;

  const discordHref = `discord://discord.com/users/${user.provider_id}`
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        {user.avatar_url ? (
          <Image
            src={user.avatar_url}
            alt={user.name || 'User avatar'}
            width={36}
            height={36}
            unoptimized
            className="rounded-full [image-rendering:pixelated]"
          />
        ) : (
          <div className="w-9 h-9 rounded-full bg-secondary" />
        )}
        <div>
          <p className="text-sm font-medium">{user.name}</p>
          {user.minecraft_id && (
            <p className="text-xs text-muted-foreground">{user.discord_id}</p>
          )}
        </div>
      </div>

      {user.minecraft_id && <MinecraftPreview avatarId={user.minecraft_id} />}
      
      <a target="_blank" href={discordHref} className="flex items-center gap-2 bg-[#5865F2]/10 text-[#5865F2] rounded-lg px-3 py-2 text-sm">
        <DiscordIcon />
        <span className="font-medium">디스코드로 메세지 보내기(PC 앱 필요)</span>
      </a>
      <div className="flex items-start gap-2 text-[10px] text-muted-foreground/70 leading-tight">
        <AlertCircle className="h-3 w-3 shrink-0" />
        <span>
          디스코드 앱 필요 / '띵타이쿤 디스코드 서버' 가입 필요 / 디스코드 접속 필요
          <br/>작동하지 않을 경우 디스코드 아이디로 친구추가 후 메세지를 보내주시기 바랍니다.
        </span>
      </div>
      
      {user.created_at && (
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-muted-foreground/80 font-medium">띵타운 가입일</span>
          <Badge variant="secondary" className="text-xs px-2 py-0 h-5 bg-secondary/50 border-none">
            {new Date(user.created_at).toLocaleDateString('ko-KR')}
          </Badge>
        </div>
      )}
      
    </div>
  )
}

export function DetailSkeleton() {
  return (
    <div className="max-w-lg mx-auto space-y-4">
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-60 w-full rounded-xl" />
      <Skeleton className="h-32 w-full rounded-xl" />
    </div>
  )
}

export function NotFound({ fallbackUrl, fallbackText }: { fallbackUrl: string; fallbackText: string }) {
  return (
    <div className="max-w-lg mx-auto py-20 text-center space-y-3">
      <p className="text-muted-foreground">게시글을 찾을 수 없습니다.</p>
      <Link href={fallbackUrl} className="text-sm text-primary underline underline-offset-4">
        {fallbackText}
      </Link>
    </div>
  )
}