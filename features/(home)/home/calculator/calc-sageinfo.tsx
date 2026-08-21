import { Badge } from "@/shared/ui/badge";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { useState } from "react";
import { TrendingUp } from "lucide-react";
import { ALL_DATA } from "@/lib/data/sageInfo";

export function SageInfo() {
  const [selectedTool, setSelectedTool] = useState('mining');
  const [selectedLv, setSelectedLv] = useState(15);

  const currentData = ALL_DATA[selectedTool][selectedLv - 1];
  const prevData = selectedLv > 1 ? ALL_DATA[selectedTool][selectedLv - 2] : null;

  // 도구별 능력치 라벨 및 단위 설정
  const getStatConfig = (tool: string) => {
    switch (tool) {
      case 'weapon':
        return [
          { key: 'atk', label: '공격력', unit: '' },
          { key: 'speed', label: '공격 속도', unit: '초', inverse: true },
          { key: 'drop', label: '전리품 드롭', unit: '개' },
          { key: 'stone', label: '각인석 조각', unit: '%' },
          { key: 'exp', label: '사냥 경험치', unit: '' },
        ];
      case 'mining':
        return [
          { key: 'power', label: '채광력', unit: '' },
          { key: 'speed', label: '채광 속도', unit: '초', inverse: true },
          { key: 'drop', label: '광물 드롭', unit: '개' },
          { key: 'artifact', label: '유물 확률', unit: '%' },
          { key: 'kobi', label: '코비 확률', unit: '%' },
          { key: 'exp', label: '채광 경험치', unit: '' },
        ];
      case 'fishing':
        return [
          { key: 'timeReduc', label: '시간 감소율', unit: '%' },
          { key: 'waterPower', label: '수중 어획력', unit: '' },
          { key: 'waterSpeed', label: '어획 속도', unit: '초', inverse: true },
          { key: 'skip', label: '스킵 확률', unit: '%' },
          { key: 'shellDrop', label: '어패류 드롭', unit: '개' },
          { key: 'expFish', label: '낚시 경험치', unit: '' },
          { key: 'expWater', label: '수중 경험치', unit: '' },
        ];
      case 'hoe':
        return [
          { key: 'power', label: '채집력', unit: '' },
          { key: 'speed', label: '채집 속도', unit: '초', inverse: true },
          { key: 'drop', label: '씨앗 드롭', unit: '개' },
          { key: 'mole', label: '두더지 확률', unit: '%' },
          { key: 'gold', label: '금 가루 확률', unit: '%' },
          { key: 'exp', label: '채집 경험치', unit: '' },
        ];
      default:
        return [];
    }
  };

  const statConfig = getStatConfig(selectedTool);

  return (
    <Card className="border-border/50 bg-card/80 shadow-xl">
      <CardHeader className="pb-4 ">
        <div className="flex flex-wrap gap-2 mb-4">
          <ToolButton active={selectedTool === 'mining'} onClick={() => setSelectedTool('mining')} label="곡괭이" />
          <ToolButton active={selectedTool === 'hoe'} onClick={() => setSelectedTool('hoe')} label="괭이" />
          <ToolButton active={selectedTool === 'fishing'} onClick={() => setSelectedTool('fishing')} label="낚싯대" />
          <ToolButton active={selectedTool === 'weapon'} onClick={() => setSelectedTool('weapon')} label="대검" />
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {Array.from({ length: 15 }, (_, i) => (
            <button
              key={i + 1}
              onClick={() => setSelectedLv(i + 1)}
              className={`h-10 rounded-md text-xs font-bold transition-all ${
                selectedLv === i + 1 
                ? 'bg-primary text-primary-foreground shadow-md scale-105' 
                : 'bg-secondary/40 text-muted-foreground hover:bg-secondary'
              }`}
            >
              {i + 1}강
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
           <span className="text-xs font-bold text-muted-foreground mr-1 flex items-center gap-1">
             <TrendingUp className="w-3.5 h-3.5" /> 특이사항
           </span>
          {selectedLv === 15 && <Badge variant="default" className="bg-amber-500 hover:bg-amber-600 shadow-sm border-none">👑 종결 스펙</Badge>}
          {(currentData.speed < (prevData?.speed || 9) || currentData.waterSpeed < (prevData?.waterSpeed || 9)) && (
            <Badge variant="secondary" className="bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30">⚡ 작업 속도 UP</Badge>
          )}
          {(currentData.drop > (prevData?.drop || 0) || currentData.shellDrop > (prevData?.shellDrop || 0)) && (
            <Badge variant="secondary" className="bg-green-500/15 text-green-600 dark:text-green-400 border border-green-500/30">📦 수확량 증가</Badge>
          )}
        </div>

        <div className="rounded-xl border border-border/60 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <tbody className="divide-y divide-border/40">
              {statConfig.map((stat, index) => (
                <StatRow 
                  key={stat.key}
                  label={stat.label} 
                  current={currentData[stat.key]} 
                  prev={prevData?.[stat.key]} 
                  unit={stat.unit}
                  inverse={stat.inverse}
                  isEven={index % 2 === 0}
                />
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

function StatRow({ label, current, prev, unit, inverse = false }: any) {
  // 수치 변화 계산
  const diff = prev !== undefined ? (inverse ? prev - current : current - prev) : 0;
  
  return (
    <tr className="bg-card/40">
      <td className="px-4 py-3 text-muted-foreground text-xs font-medium">{label}</td>
      <td className="px-4 py-3 font-mono font-bold text-right">
        {current}{unit}
        {diff !== 0 && (
          <span className={`ml-2 text-[10px] ${diff > 0 ? 'text-success' : 'text-destructive'}`}>
            ({diff > 0 ? '+' : ''}{diff.toFixed(diff < 1 && diff !== 0 ? 1 : 0)})
          </span>
        )}
      </td>
    </tr>
  )
}

function ToolButton({ active, onClick, label }: any) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
        active 
          ? 'bg-secondary text-foreground shadow-sm' 
          : 'text-muted-foreground hover:bg-secondary/50'
      }`}
    >
      {label}
    </button>
  );
}