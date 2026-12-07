declare module 'lucide-react' {
  import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react';

  export type LucideProps = SVGProps<SVGSVGElement> & {
    size?: string | number;
    strokeWidth?: string | number;
    absoluteStrokeWidth?: boolean;
  };

  export type LucideIcon = ForwardRefExoticComponent<
    Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>
  >;

  export const AlertOctagon: LucideIcon;
  export const AlertTriangle: LucideIcon;
  export const ArrowRight: LucideIcon;
  export const BarChart3: LucideIcon;
  export const CheckCircle2: LucideIcon;
  export const Code2: LucideIcon;
  export const Cpu: LucideIcon;
  export const Download: LucideIcon;
  export const Eye: LucideIcon;
  export const FileCode2: LucideIcon;
  export const GitCompareArrows: LucideIcon;
  export const Info: LucideIcon;
  export const KeyRound: LucideIcon;
  export const Moon: LucideIcon;
  export const Settings: LucideIcon;
  export const ShieldAlert: LucideIcon;
  export const ShieldCheck: LucideIcon;
  export const Sparkles: LucideIcon;
  export const Sun: LucideIcon;
  export const Trash2: LucideIcon;
  export const Upload: LucideIcon;
  export const X: LucideIcon;
  export const Zap: LucideIcon;
}
