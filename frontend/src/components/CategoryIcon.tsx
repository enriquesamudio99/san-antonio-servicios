import { Droplets, KeyRound, Snowflake, Wrench, Zap } from 'lucide-react';

interface CategoryIconProps {
  iconName?: string | null;
  slug?: string;
  className?: string;
}

export function CategoryIcon({ iconName, slug, className = 'h-5 w-5' }: CategoryIconProps) {
  const key = (iconName || slug || '').toLowerCase();

  if (key.includes('zap') || key.includes('electr')) {
    return <Zap className={className} aria-hidden="true" />;
  }
  if (key.includes('drop') || key.includes('plom')) {
    return <Droplets className={className} aria-hidden="true" />;
  }
  if (key.includes('key') || key.includes('cerraj')) {
    return <KeyRound className={className} aria-hidden="true" />;
  }
  if (key.includes('snow') || key.includes('refrig')) {
    return <Snowflake className={className} aria-hidden="true" />;
  }

  return <Wrench className={className} aria-hidden="true" />;
}
