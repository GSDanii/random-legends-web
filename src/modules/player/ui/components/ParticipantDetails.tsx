import { useTranslation } from 'react-i18next';
import { multiKillOf } from '#/modules/player/domain/match';
import type { Participant, RuneTree } from '#/modules/player/domain/match-detail';
import { Stat } from '#/modules/player/ui/components/Stat';
import { useLanguage } from '#/shared/hooks/use-language';
import { Tag } from '#/shared/ui/Tag';

interface ParticipantDetailsProps {
  readonly participant: Participant;
}

export function ParticipantDetails({ participant }: ParticipantDetailsProps) {
  const { t } = useTranslation('player');
  const { language } = useLanguage();
  const { runes, visionScore, wardsPlaced, wardsKilled, controlWards, damageTaken } = participant;
  const multiKill = multiKillOf(participant);
  const number = new Intl.NumberFormat(language);

  const stat = (value: number | null, label: string) =>
    value !== null && <Stat value={number.format(value)} label={label} />;

  const tree = ({ style, selections }: RuneTree) => (
    <div className="min-w-0">
      <h3 className="mb-1.5 text-sm text-muted">{style.name ?? t(($) => $.match.runes)}</h3>
      <ul className="flex flex-col gap-1.5">
        {selections.map(({ name, imageUrl }, slot) => (
          <li key={slot} className="flex items-center gap-2 text-sm">
            {imageUrl === null ? (
              <span aria-hidden="true" className="size-7 shrink-0 rounded-full bg-raised" />
            ) : (
              <img src={imageUrl} alt="" className="size-7 shrink-0 rounded-full bg-background" />
            )}
            <span className="min-w-0 wrap-anywhere">{name ?? t(($) => $.match.unknownRune)}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="flex flex-col gap-4 rounded-md bg-background/60 p-3.5 wide:flex-row wide:gap-10">
      <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
        <div className="grid w-full grid-cols-2 gap-x-4 gap-y-3 nav:grid-cols-3">
          {stat(
            visionScore,
            t(($) => $.matches.vision),
          )}
          {stat(
            wardsPlaced,
            t(($) => $.match.wardsPlaced),
          )}
          {stat(
            wardsKilled,
            t(($) => $.match.wardsKilled),
          )}
          {stat(
            controlWards,
            t(($) => $.match.controlWards),
          )}
          {stat(
            damageTaken,
            t(($) => $.match.damageTaken),
          )}
        </div>
        {multiKill !== null && <Tag tone="accent">{t(($) => $.multiKills[multiKill])}</Tag>}
      </div>
      {runes && (
        <div className="grid min-w-0 flex-1 grid-cols-2 gap-4">
          {tree(runes.primary)}
          {tree(runes.secondary)}
        </div>
      )}
    </div>
  );
}
