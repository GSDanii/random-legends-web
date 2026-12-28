import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ChampionSkin } from '#/modules/champion/domain/champion';

interface SkinGalleryProps {
  readonly skins: readonly ChampionSkin[];
}

export function SkinGallery({ skins }: SkinGalleryProps) {
  const { t } = useTranslation('champion');
  const [selectedNum, setSelectedNum] = useState(0);
  const [brokenNums, setBrokenNums] = useState<readonly number[]>([]);

  // Riot refuses some artwork, so that skin leaves the gallery.
  const available = skins.filter((skin) => !brokenNums.includes(skin.num));
  const selected = available.find((skin) => skin.num === selectedNum) ?? available[0];
  const discard = (num: number): void => {
    setBrokenNums((nums) => (nums.includes(num) ? nums : [...nums, num]));
  };

  if (!selected) return null;

  return (
    <div className="min-w-0 panel">
      <h2 className="mb-3">{t(($) => $.detail.skins)}</h2>
      <img
        key={selected.num}
        src={selected.splashUrl}
        alt={selected.name}
        lang="en"
        width={1215}
        height={717}
        onError={() => {
          discard(selected.num);
        }}
        className="aspect-[1215/717] h-auto w-full rounded-lg bg-raised object-cover"
      />
      <ul className="mt-3 flex gap-2 overflow-x-auto p-1">
        {available.map((skin) => (
          <li key={skin.num} className="w-32 shrink-0">
            <button
              type="button"
              aria-pressed={skin.num === selected.num}
              onClick={() => {
                setSelectedNum(skin.num);
              }}
              className="w-full cursor-pointer rounded-md text-left text-sm font-medium text-muted hover:text-fg aria-pressed:text-accent"
            >
              <img
                src={skin.splashUrl}
                alt=""
                width={1215}
                height={717}
                loading="lazy"
                onError={() => {
                  discard(skin.num);
                }}
                className="aspect-16/10 h-auto w-full rounded-md bg-raised object-cover"
              />
              <span lang="en" className="block py-1">
                {skin.name}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
