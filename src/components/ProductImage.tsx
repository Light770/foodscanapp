import { useState } from 'react';
import { FoodPlaceholderIcon } from './Icons';

interface ProductImageProps {
  src: string | null;
  alt: string;
  className?: string;
  compact?: boolean;
}

export function ProductImage({
  src,
  alt,
  className = 'w-full h-full object-contain rounded-xl',
  compact = false,
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center text-slate-400 select-none"
        aria-hidden={alt === '' ? true : undefined}
      >
        <FoodPlaceholderIcon className={compact ? 'w-5 h-5' : 'w-8 h-8'} />
        {!compact && <span className="text-[10px] font-medium mt-1">No Image</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
