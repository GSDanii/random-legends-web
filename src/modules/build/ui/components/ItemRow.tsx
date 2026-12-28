import { useTranslation } from 'react-i18next';
import type { Item } from '#/modules/build/domain/build';

interface ItemRowProps {
  readonly item: Item;
}

export function ItemRow({ item }: ItemRowProps) {
  const { t, i18n } = useTranslation('build');

  return (
    <li className="grid grid-cols-[2.75rem_1fr_auto] items-center gap-3 rounded-md bg-raised p-2 pr-3 font-medium">
      <img
        src={item.imageUrl}
        alt=""
        width={64}
        height={64}
        loading="lazy"
        className="size-11 rounded-sm"
      />
      <span lang="en">{item.name}</span>
      <span className="text-sm text-muted tabular-nums">
        {t(($) => $.gold, { gold: item.gold.toLocaleString(i18n.language) })}
      </span>
    </li>
  );
}
