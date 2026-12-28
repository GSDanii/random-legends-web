import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useRandomBuild } from '#/modules/build/hooks/use-random-build';
import { useShowcaseChampions } from '#/modules/champion/hooks/use-showcase-champions';

// From left to right, around the champion of the build.
const SIDES = [
  '-rotate-22 z-0 brightness-60',
  '-rotate-11 z-1 brightness-80',
  'rotate-11 z-1 brightness-80',
  'rotate-22 z-0 brightness-60',
];

const cardClassName =
  'aspect-[4/6.6] w-full rounded-xl bg-panel object-cover shadow-2xl shadow-black/60';

export function HomeFan() {
  const { t } = useTranslation();
  const { build } = useRandomBuild(null);
  const champions = useShowcaseChampions(SIDES.length, build?.champion.id ?? null);

  return (
    <div className="relative isolate h-80 nav:h-115">
      <div
        aria-hidden="true"
        className="absolute inset-x-[5%] inset-y-[10%] -z-10 rounded-full bg-accent opacity-20 blur-[90px]"
      />
      {champions.map((champion, position) => (
        <div
          key={champion.id}
          className={`absolute top-5 left-1/2 w-[38%] max-w-55 origin-[50%_120%] -translate-x-1/2 ${SIDES[position] ?? ''}`}
        >
          <img src={champion.portraitUrl} alt="" className={cardClassName} />
        </div>
      ))}
      {build && (
        <Link
          to="/random-build"
          aria-label={t(($) => $.home.seeBuild, { name: build.champion.name })}
          className="absolute top-5 bottom-3 left-1/2 z-2 w-[38%] max-w-55 -translate-x-1/2 rounded-xl"
        >
          <img src={build.champion.portraitUrl} alt="" className={cardClassName} />
          <span className="shadow-black/60 absolute bottom-0 left-1/2 flex w-max -translate-x-1/2 flex-col items-center gap-1.5 rounded-xl bg-panel/95 p-2.5 shadow-xl">
            <span lang="en" className="text-sm font-semibold">
              {build.champion.name}
            </span>
            <span className="flex gap-1.5">
              {[build.boots, ...build.items].map((item, position) => (
                <img
                  key={position}
                  src={item.imageUrl}
                  alt=""
                  className="size-9 rounded-md nav:size-11"
                />
              ))}
            </span>
          </span>
        </Link>
      )}
    </div>
  );
}
