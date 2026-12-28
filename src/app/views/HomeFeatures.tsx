import { useTranslation } from 'react-i18next';
import { HomeFeature } from '#/app/views/HomeFeature';
import { useRandomBuild } from '#/modules/build/hooks/use-random-build';
import { useCatalogSample } from '#/modules/champion/hooks/use-showcase-champions';
import { useLanguage } from '#/shared/hooks/use-language';

const SAMPLE_MATCHES = [
  { result: 'win', kda: 6.7 },
  { result: 'loss', kda: 1.3 },
  { result: 'win', kda: 11.5 },
] as const;

const SAMPLE_TINTS = {
  win: { row: 'from-win/15', text: 'text-win' },
  loss: { row: 'from-lose/15', text: 'text-lose' },
};

export function HomeFeatures() {
  const { t } = useTranslation();
  const { t: tPlayer } = useTranslation('player');
  const { language } = useLanguage();
  const champions = useCatalogSample();
  const { build } = useRandomBuild(null);
  const items = build ? [build.boots, ...build.items] : [];
  const kda = new Intl.NumberFormat(language, { minimumFractionDigits: 1 });

  const face = (position: number, className: string) => {
    const champion = champions[position];
    return champion ? (
      <img src={champion.imageUrl} alt="" loading="lazy" className={className} />
    ) : (
      <span className={`bg-raised ${className}`} />
    );
  };

  const posts = [t(($) => $.home.features.sampleRoaming), t(($) => $.home.features.samplePatience)];

  return (
    <div className="grid gap-5 wide:grid-cols-3">
      <HomeFeature
        to="/champions"
        title={t(($) => $.home.features.championsTitle)}
        description={t(($) => $.home.features.championsText)}
        sample={
          <div className="mx-auto grid w-full max-w-96 grid-cols-6 gap-2">
            {Array.from({ length: 12 }, (_, position) => (
              <span key={position}>{face(position, 'block aspect-square w-full rounded-md')}</span>
            ))}
          </div>
        }
      />
      <HomeFeature
        to="/community"
        title={t(($) => $.home.features.communityTitle)}
        description={t(($) => $.home.features.communityText)}
        sample={posts.map((title, position) => (
          <div key={title} className="flex items-center gap-3 rounded-lg bg-background p-2.5">
            {face(position + 12, 'size-9 shrink-0 rounded-sm')}
            <div className="min-w-0">
              <p className="truncate font-semibold">{title}</p>
              <div className="mt-1 flex h-5 gap-1.5">
                {items.map((item, slot) => (
                  <img key={slot} src={item.imageUrl} alt="" className="size-5 rounded-[5px]" />
                ))}
              </div>
            </div>
          </div>
        ))}
      />
      <HomeFeature
        to="/profile"
        title={t(($) => $.home.features.matchesTitle)}
        description={t(($) => $.home.features.matchesText)}
        sample={SAMPLE_MATCHES.map((match, position) => (
          <div
            key={match.kda}
            className={`flex items-center gap-3 rounded-lg bg-linear-to-r to-background to-60% py-1.5 pr-3 pl-1.5 ${SAMPLE_TINTS[match.result].row}`}
          >
            {face(position + 14, 'size-8 shrink-0 rounded-sm')}
            <span className={`font-semibold ${SAMPLE_TINTS[match.result].text}`}>
              {tPlayer(($) => $.results[match.result])}
            </span>
            <span className="ml-auto text-muted tabular-nums">
              {kda.format(match.kda)} {tPlayer(($) => $.matches.kda)}
            </span>
          </div>
        ))}
      />
    </div>
  );
}
