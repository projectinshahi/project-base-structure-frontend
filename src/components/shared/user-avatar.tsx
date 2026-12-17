import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { apiAssetUrl } from '@/lib/api/asset-url';
import { initials } from '@/lib/format';
import { cn } from '@/lib/utils';

/** A person's avatar (API-served image) with initials as the fallback. */
export function UserAvatar({
  name,
  avatarUrl,
  className,
}: {
  name: string;
  avatarUrl?: string | null;
  className?: string;
}) {
  const src = apiAssetUrl(avatarUrl);
  return (
    <Avatar className={cn('size-8', className)}>
      {src && <AvatarImage src={src} alt="" />}
      <AvatarFallback className="bg-primary-soft text-xs font-semibold text-primary">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
