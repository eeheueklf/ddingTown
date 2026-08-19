"use client";


import { cdn } from '@/lib/utils/cdn'
import { useGamePrices } from "@/shared/hooks/use-game-prices";
import { CoinIcon } from "@/shared/components/coin-icon";

interface PriceRowProps {
  label: string;
  sublabel?: string;
  value: number;
  onChange: (v: number) => void;
  placeholder?: string;
  icon?: React.ReactNode;
}

function PriceRow({ label, sublabel, value, onChange, placeholder, icon }: PriceRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-border last:border-0">
      <div className="flex items-center gap-2.5 min-w-0">
        {icon && <span className="shrink-0">{icon}</span>}
        <div>
          <div className="text-sm font-medium text-foreground">{label}</div>
          {sublabel && <div className="text-[11px] text-muted-foreground">{sublabel}</div>}
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <input
          type="number"
          min={0}
          value={value === 0 ? "" : value}
          placeholder={placeholder ?? "0"}
          onChange={(e) => onChange(Number(e.target.value) || 0)}
          className="w-32 h-9 px-3 rounded-md text-sm font-mono text-right bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <span className="text-xs text-muted-foreground">G</span>
      </div>
    </div>
  );
}

export function GamePricesClient() {
  const {
    skillPointPrice, setSkillPointPrice,
    abilityStonePrice, setAbilityStonePrice,
    lifestoneLow, setLifestoneLow,
    lifestoneMid, setLifestoneMid,
    lifestoneHigh, setLifestoneHigh,
  } = useGamePrices();

  return (
    <div className="text-foreground font-sans">
      <div className="max-w-2xl mx-auto space-y-6">

        <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5">
          <div className="flex items-center gap-3">
            <CoinIcon size={28} />
            <div>
              <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Market Prices</span>
              <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
                게임 공통 시세
              </h1>
              <p className="text-muted-foreground text-xs mt-0.5">
                모든 계산기에서 공유되는 재료 시세를 설정합니다
              </p>
            </div>
          </div>
        </header>

        <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
          <h2 className="text-sm font-semibold text-muted-foreground mb-1">스킬 재료</h2>
          <p className="text-[11px] text-muted-foreground/70 mb-4">전문가에 사용되는 재료 시세입니다.</p>

          <PriceRow
            label="스킬포인트"
            sublabel="전문가 비용 계산에 사용"
            value={skillPointPrice}
            onChange={setSkillPointPrice}
            placeholder="미설정 시 비용 미반영"
            icon={<img src={cdn("/img/shared/skill_arc.png")} alt="sp" className="w-5 h-5 object-contain [image-rendering:pixelated]" />}
          />
          <PriceRow
            label="어빌리티 스톤"
            sublabel="전문가 비용 계산에 사용"
            value={abilityStonePrice}
            onChange={setAbilityStonePrice}
            icon={<img src={cdn("/img/shared/ability_stone.png")} alt="stone" className="w-5 h-5 object-contain [image-rendering:pixelated]" />}
          />
        </section>

        <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
          <h2 className="text-sm font-semibold text-muted-foreground mb-1">라이프스톤</h2>
          <p className="text-[11px] text-muted-foreground/70 mb-4">세이지 도구 강화 비용 계산에 사용됩니다.</p>

          <PriceRow
            label="하급 라이프스톤"
            value={lifestoneLow}
            onChange={setLifestoneLow}
            icon={<img src={cdn("/img/miner/enhance/low.png")} alt="하급" className="w-5 h-5 object-contain [image-rendering:pixelated]" />}
          />
          <PriceRow
            label="중급 라이프스톤"
            value={lifestoneMid}
            onChange={setLifestoneMid}
            icon={<img src={cdn("/img/miner/enhance/mid.png")} alt="중급" className="w-5 h-5 object-contain [image-rendering:pixelated]" />}
          />
          <PriceRow
            label="상급 라이프스톤"
            value={lifestoneHigh}
            onChange={setLifestoneHigh}
            icon={<img src={cdn("/img/miner/enhance/high.png")} alt="상급" className="w-5 h-5 object-contain [image-rendering:pixelated]" />}
          />
        </section>

        <p className="text-[11px] text-muted-foreground text-center px-4">
          설정값은 브라우저에 자동 저장되며, 채광·해양 계산기에 즉시 반영됩니다.
        </p>

      </div>
    </div>
  );
}
