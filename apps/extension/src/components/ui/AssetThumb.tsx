import { useEffect, useState } from 'react';
import { ImageIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
import { getAssetBlob } from '@/lib/storage/assets';

interface AssetThumbProps {
  assetId: string;
  className?: string;
  imgClassName?: string;
}

export function AssetThumb({ assetId, className, imgClassName }: AssetThumbProps) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;
    void getAssetBlob(assetId).then((blob) => {
      if (!blob || cancelled) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [assetId]);

  return (
    <div className={cn('flex items-center justify-center overflow-hidden bg-ink-950', className)}>
      {url ? (
        <img
          src={url}
          alt=""
          className={cn('h-full w-full object-cover', imgClassName)}
          draggable={false}
        />
      ) : (
        <ImageIcon size={16} className="text-fg-dim" />
      )}
    </div>
  );
}
