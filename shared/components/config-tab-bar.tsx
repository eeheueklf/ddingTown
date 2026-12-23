import { cn } from '@/lib/utils/format';
import { TabsList, TabsTrigger } from '@/shared/ui/tabs';

interface ConfigTab {
  key: string;
  label: string;
}

interface ConfigTabBarProps {
  tabs: readonly ConfigTab[];
  variant?: 'underline' | 'segment';
  className?: string;
}

const LIST_CLASS = {
  underline: 'h-auto w-full rounded-none bg-transparent p-0 border-b border-border',
  segment: 'w-full',
};

const TRIGGER_CLASS = {
  underline:
    'h-auto -mb-px rounded-none border-0 border-b-2 border-transparent py-3 text-xs font-semibold text-muted-foreground dark:text-muted-foreground hover:text-foreground transition-colors data-[state=active]:bg-transparent dark:data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-foreground dark:data-[state=active]:border-foreground data-[state=active]:text-foreground',
  segment: 'text-xs font-semibold',
};

export function ConfigTabBar({ tabs, variant = 'underline', className }: ConfigTabBarProps) {
  return (
    <TabsList className={cn(LIST_CLASS[variant], className)}>
      {tabs.map((tab) => (
        <TabsTrigger key={tab.key} value={tab.key} className={TRIGGER_CLASS[variant]}>
          {tab.label}
        </TabsTrigger>
      ))}
    </TabsList>
  );
}
