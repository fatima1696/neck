import React, { useEffect, useState } from 'react';
import { staticFile } from 'remotion';

export const FetchedIconSlot: React.FC<{
  assetKey: 'brain' | 'neuron' | 'spine' | 'blood_vessel' | 'red_blood_cell';
  size?: number;
  x?: number;
  y?: number;
  color?: string;
  opacity?: number;
}> = ({ assetKey, size = 140, x = 0, y = 0, color = '#f59e0b', opacity = 0.9 }) => {
  const [svgHtml, setSvgHtml] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(staticFile(`assets/fetched/${assetKey}.svg`))
      .then((r) => (r.ok ? r.text() : ''))
      .then((txt) => {
        if (!active || !txt || !txt.includes('<svg')) return;
        const sized = txt.replace(
          /<svg([^>]*)>/i,
          `<svg$1 width="${size}" height="${size}" style="display:block;color:${color};fill:currentColor;">`
        );
        setSvgHtml(sized);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [assetKey, size, color]);

  if (!svgHtml) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        opacity,
        pointerEvents: 'none',
      }}
      dangerouslySetInnerHTML={{ __html: svgHtml }}
    />
  );
};
