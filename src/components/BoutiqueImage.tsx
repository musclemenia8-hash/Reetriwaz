import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface BoutiqueImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  loading?: 'eager' | 'lazy';
}

export function BoutiqueImage({
  src,
  alt,
  className = '',
  objectPosition = 'object-top',
  loading = 'lazy',
}: BoutiqueImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#D9C4AF] via-[#CCAFA9] to-[#B68283] text-[#3B1B20] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sparkles className="w-6 h-6 mb-2 opacity-60" />
        <span className="font-serif-luxury text-sm font-medium tracking-wide opacity-80">
          REET RIWAZ
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${objectPosition} ${className}`}
    />
  );
}
