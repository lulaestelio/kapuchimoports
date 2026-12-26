import React, { useState } from 'react';
import { Smartphone } from 'lucide-react';
import { CameraLayout, IphoneColor } from '../types';
import { getIphonePhoto } from '../data/iphones';

interface IphoneDeviceArtProps {
  color: IphoneColor;
  layout: CameraLayout;
  modelId?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const IphoneDeviceArt: React.FC<IphoneDeviceArtProps> = ({
  color,
  layout,
  modelId,
  className = '',
  size = 'md',
}) => {
  const [failed, setFailed] = useState(false);
  const src = getIphonePhoto(layout, modelId);

  if (failed) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-[#F5F5F7] text-[#6E6E73] ${className}`}
      >
        <Smartphone className={size === 'sm' ? 'w-6 h-6' : 'w-10 h-10'} />
        {size !== 'sm' && <span className="text-xs font-medium">{color.name}</span>}
      </div>
    );
  }

  // Subtle neutral-preserving photographic filter only on dark/monochrome swatch selections
  const colorLower = color.name.toLowerCase();
  const isDarkSwatch =
    colorLower.includes('preto') ||
    colorLower.includes('meia-noite') ||
    colorLower.includes('grafite') ||
    colorLower.includes('cinza');
  const isSilverOrWhite =
    colorLower.includes('prateado') ||
    colorLower.includes('branco') ||
    colorLower.includes('estelar');

  let filterStyle: string | undefined;
  if (isDarkSwatch) {
    filterStyle = 'grayscale(0.85) brightness(0.76) contrast(1.12)';
  } else if (isSilverOrWhite && layout !== 'single-modern' && layout !== 'single-plateau') {
    filterStyle = 'grayscale(0.9) brightness(1.06) contrast(0.96)';
  }

  return (
    <img
      src={src}
      alt={`iPhone na cor ${color.name}`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={filterStyle ? { filter: filterStyle } : undefined}
      className={`w-full h-full object-cover object-center select-none transition-all duration-300 ${className}`}
    />
  );
};
