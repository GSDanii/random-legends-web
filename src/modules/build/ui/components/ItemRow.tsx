import { useTranslation } from 'react-i18next';
import type { Item } from '#/modules/build/domain/build';

interface ItemRowProps {
  readonly item: Item;
}

export function ItemRow({ item }: ItemRowProps) {
  const { t, i18n } = useTranslation('build');

  return (
    <li className="grid grid-cols-[2.75rem_1fr_auto] items-center gap-3 border-t border-line py-2 font-semibold">
      <img src={item.imageUrl} alt="" width={64} height={64} loading="lazy" className="size-11" />
      <span lang="en">{item.name}</span>
      <span className="text-sm text-muted tabular-nums">
        {t(($) => $.gold, { gold: item.gold.toLocaleString(i18n.language) })}
      </span>
    </li>
  );
}
