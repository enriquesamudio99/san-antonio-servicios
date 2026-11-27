import {
  Car,
  Droplets,
  Hammer,
  KeyRound,
  Paintbrush,
  Scissors,
  Snowflake,
  Trees,
  Wrench,
  Zap,
} from 'lucide-react';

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
  if (key.includes('car') || key.includes('mecan')) {
    return <Car className={className} aria-hidden="true" />;
  }
  if (key.includes('tree') || key.includes('jardin')) {
    return <Trees className={className} aria-hidden="true" />;
  }
  if (key.includes('sciss') || key.includes('peluq')) {
    return <Scissors className={className} aria-hidden="true" />;
  }
  if (key.includes('hammer') || key.includes('alban')) {
    return <Hammer className={className} aria-hidden="true" />;
  }
  if (key.includes('paint') || key.includes('pintu')) {
    return <Paintbrush className={className} aria-hidden="true" />;
  }

  return <Wrench className={className} aria-hidden="true" />;
}
