import { useRiotAccount } from '#/modules/player/hooks/use-riot-account';
import { AccountHero } from '#/modules/player/ui/components/AccountHero';
import { Banner } from '#/shared/ui/Banner';

interface ProfileHeroProps {
  readonly title: string;
}

export function ProfileHero({ title }: ProfileHeroProps) {
  const { data: account } = useRiotAccount();

  if (account) return <AccountHero account={account} title={title} />;
  return (
    <Banner art={undefined}>
      <h1 className="display-title">{title}</h1>
    </Banner>
  );
}
