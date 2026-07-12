import { cn } from "@/lib/utils/format"
import { MINECRAFT_AVATAR_API, MINECRAFT_BODY_API } from "../../features/(home)/auth/constants/profile-constants"
import Image from "next/image";
import Link from "next/link";

interface MinecraftPreviewProps {
  avatarId?: string;
  nickname?: string;
  className?: string;
  size?: "sm" | "md";
  href?: string;
  id?: string;
}

export function MinecraftPreview({ avatarId, nickname }: MinecraftPreviewProps) {
  const avatarUrl = MINECRAFT_AVATAR_API(avatarId || "Steve");

  return (
    <div className={cn(
      "relative flex flex-col items-center gap-2 p-3 border border-border/50 rounded-xl bg-background",
      "transition-all duration-200 hover:border-primary/30",
    )}>
      <p className="w-fit px-2 py-0.5 bg-black/60 text-white text-[13px] font-bold shadow-sm drop-shadow-[1.5px_1.5px_0px_rgba(0,0,0,0.8)] tracking-tight whitespace-nowrap">
        {nickname || avatarId || "Player"}
      </p>

      <div className="size-16 rounded-lg overflow-hidden border-2 border-primary/20 bg-muted flex items-center justify-center">
        <Image
          src={avatarUrl}
          alt={`${avatarId} minecraft avatar`}
          width={64}
          height={64}
          unoptimized
          className="object-cover dark:saturate-[0.8]"
        />
      </div>
    </div>
  )
}

export function MinecraftProfile({ avatarId, className, href, id }: MinecraftPreviewProps) {
  const avatarUrl = MINECRAFT_AVATAR_API(avatarId || "Steve");
  const resolvedHref = href ?? (id ? `/profile/${id}` : undefined);

  const inner = (
    <div className={cn(
      "w-13 h-13 rounded-lg overflow-hidden border-2 border-primary/20 bg-muted flex items-center justify-center group-hover:border-rose-400/10 group-hover:ring-2 group-hover:ring-rose-400/20 transition-all active:scale-95",
      className
    )}>
      <Image
        src={avatarUrl}
        alt={`${avatarId} minecraft avatar`}
        width={64}
        height={64}
        unoptimized
        className="object-cover dark:saturate-[0.8]"
      />
    </div>
  );

  if (resolvedHref) return <Link href={resolvedHref} prefetch={false}>{inner}</Link>;
  return inner;
}


export function MinecraftProfileMini({ avatarId, className }: MinecraftPreviewProps) {
  const avatarUrl = MINECRAFT_AVATAR_API(avatarId || "Steve");

  return (
    <div className={cn(
      "overflow-hidden border-2 border-primary/20 flex items-center justify-center",
      className
    )}>
      <Image
        src={avatarUrl}
        alt={`${avatarId} minecraft avatar`}
        width={64}
        height={64}
        unoptimized
        className="object-cover dark:saturate-[0.8]"
      />
    </div>
  );
}

export function MinecraftBody({ avatarId, className, href, id }: MinecraftPreviewProps) {
  const avatarUrl = MINECRAFT_BODY_API(avatarId || "Steve");
  const resolvedHref = href ?? (id ? `/profile/${id}` : undefined);

  const inner = (
    <div className={cn(
      "w-13 h-26 flex items-center justify-center overflow-hidden",
      className
    )}>
      <Image
        src={avatarUrl}
        alt={`${avatarId} minecraft avatar`}
        width={40}
        height={80}
        unoptimized
        className="w-full h-full object-cover object-top dark:saturate-[0.8]"
      />
    </div>
  );

  if (resolvedHref) return <Link href={resolvedHref} prefetch={false}>{inner}</Link>;
  return inner;
}