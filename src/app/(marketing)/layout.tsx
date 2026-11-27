import { fontDisplay } from "@/components/landing/fonts";
import { MotionRoot } from "@/components/landing/motion-root";
import { cn } from "@/lib/utils";
import "./landing.css";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-theme="light" className={cn("landing landing-grain min-h-dvh", fontDisplay.variable)}>
      <MotionRoot>{children}</MotionRoot>
    </div>
  );
}
