import { cn } from '@/lib/utils/format';

interface ConfigTab {
  key: string;
  label: string;
}

interface ConfigTabBarProps {
  tabs: ConfigTab[];
  activeTab: string;
  onTabChange: (key: string) => void;
}

export function ConfigTabBar({ tabs, activeTab, onTabChange }: ConfigTabBarProps) {
  return (
    <div className="flex border-b border-border">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onTabChange(tab.key)}
          className={cn(
            "flex-1 py-3 text-xs font-semibold transition-colors",
            activeTab === tab.key
              ? "text-foreground border-b-2 border-foreground -mb-px"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
