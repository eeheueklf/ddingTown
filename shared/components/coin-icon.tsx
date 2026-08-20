import { cn } from "@/lib/utils/format";

const COIN_BASE64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAYCAYAAAD6S912AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAOdEVYdFNvZnR3YXJlAEZpZ21hnrGWYwAAAP5JREFUeAGtlUESgjAMRfOZjhfBvUfQM3hRzuLWEe8hA42AKbQUWir9GzpNePnpBIr2c2XKqIIyS3k7oDRxDKgTwOznKS/hBa/qJmw4sDM7UBcIy+EeaVpxiEVVs2H29cJugTkXsnAc8qIiS1mWZAfAUsAi6H5dsAV8WkFmah61Azvdy/lg2j5evYk6gaOP03l8bjjECJ32jBmTDzkClljBkbGxXzYtQgJYga9IUVAY25wqtBQdKRViDe01VT07NK3iH6CRFnd2oSSHo4tAX3YIiAF/o7D/O44Bh7m6lJSk4M9BoEekcBDgAXWX9QYg1LcyK1FxS1mlKO8R5r/1vouYVj5qziUvAAAAAElFTkSuQmCC";

export function CoinIcon({ size = 12, className }: { size?: number; className?: string }) {
  return (
    <img
      src={COIN_BASE64}
      alt="coin"
      width={size}
      height={size}
      className={cn("[image-rendering:pixelated]", className)}
    />
  );
}
