import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { useUnlinkRiotAccount } from '#/modules/player/hooks/use-unlink-riot-account';
import { RiotAccountForm } from '#/modules/player/ui/components/RiotAccountForm';
import { buttonClassName } from '#/shared/ui/button-class-name';
import { ConfirmAction } from '#/shared/ui/ConfirmAction';

interface RiotAccountSummaryProps {
  readonly account: RiotAccount;
  readonly onDone: () => void;
}

export function RiotAccountSummary({ account, onDone }: RiotAccountSummaryProps) {
  const { t } = useTranslation('player');
  const { unlink, isPending, error } = useUnlinkRiotAccount(onDone);
  const [isChanging, setChanging] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  if (isChanging) {
    return (
      <RiotAccountForm
        account={account}
        onLinked={() => {
          setChanging(false);
          onDone();
        }}
        onCancel={() => {
          // Rendered at once, so the focus can go back to the button that opened the form.
          flushSync(() => {
            setChanging(false);
          });
          trigger.current?.focus();
        }}
      />
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="font-semibold">{t(($) => $.platforms[account.platform])}</p>
      <div className="flex flex-wrap items-start gap-3">
        <button
          ref={trigger}
          type="button"
          className={buttonClassName('secondary')}
          onClick={() => {
            setChanging(true);
          }}
        >
          {t(($) => $.account.change)}
        </button>
        <ConfirmAction
          label={t(($) => $.account.remove)}
          isPending={isPending}
          error={error}
          onConfirm={unlink}
        />
      </div>
      <p className="w-full text-sm text-muted">{t(($) => $.account.notice)}</p>
    </div>
  );
}
