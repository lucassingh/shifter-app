import {
  Activity,
  Apple,
  Baby,
  Bone,
  Brain,
  Droplet,
  Ear,
  Eye,
  HeartPulse,
  ScanFace,
  Smile,
  Stethoscope,
  Syringe,
  Venus,
  Wind,
  Droplets,
  type LucideIcon,
} from "lucide-react";
import type { AreaIcono } from "@/mocks/data/centros";

const ICONOS: Record<AreaIcono, LucideIcon> = {
  clinica: Stethoscope,
  pediatria: Baby,
  cardiologia: HeartPulse,
  dermatologia: ScanFace,
  orl: Ear,
  odontologia: Smile,
  ginecologia: Venus,
  oftalmologia: Eye,
  traumatologia: Bone,
  urologia: Droplets,
  neumonologia: Wind,
  endocrinologia: Droplet,
  "salud-mental": Brain,
  nutricion: Apple,
  kinesiologia: Activity,
  vacunatorio: Syringe,
};

export function AreaIcon({ icono, className }: { icono: AreaIcono; className?: string }) {
  const Icon = ICONOS[icono];
  return <Icon aria-hidden className={className} strokeWidth={1.75} />;
}
