import {
  Award, Lock, Fingerprint, ShieldCheck, CreditCard, Globe, Mail, Vault, Activity,
  BadgeCheck, Zap, Tag, Star, Gem, Shield, Landmark, Bell
} from "lucide-react";

const MAP: Record<string, any> = {
  award: Award,
  lock: Lock,
  fingerprint: Fingerprint,
  shieldCheck: ShieldCheck,
  creditCard: CreditCard,
  globe: Globe,
  mail: Mail,
  vault: Vault,
  activity: Activity,
  badgeCheck: BadgeCheck,
  zap: Zap,
  tag: Tag,
  star: Star,
  gem: Gem,
  shield: Shield,
  landmark: Landmark,
  bell: Bell,
};

export default function BadgeIcon({ name, size = 14, className }: { name: string; size?: number; className?: string }) {
  const Icon = MAP[name] ?? Shield;
  return <Icon size={size} className={className} />;
}
