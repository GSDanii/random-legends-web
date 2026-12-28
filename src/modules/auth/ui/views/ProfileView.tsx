import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '#/modules/auth/hooks/use-current-user';
import { useLogout } from '#/modules/auth/hooks/use-logout';
import { FavouriteChampions } from '#/modules/champion/ui/components/FavouriteChampions';
import { ProfileHero } from '#/modules/player/ui/components/ProfileHero';
import { RiotSection } from '#/modules/player/ui/components/RiotSection';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { useLanguage } from '#/shared/hooks/use-language';
import { Button } from '#/shared/ui/Button';
import { Container } from '#/shared/ui/Container';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

export function ProfileView() {
  const { t } = useTranslation('auth');
  const { language } = useLanguage();
  const { data: user, error, refetch } = useCurrentUser();
  const { signOut, isPending } = useLogout();
  useDocumentTitle(t(($) => $.profile.title));

  const account = () => {
    if (!user) {
      return error ? (
        <ErrorState code={errorCodeOf(error)} onRetry={() => void refetch()} />
      ) : (
        <Spinner />
      );
    }
    return (
      <dl className="flex flex-col gap-4 wrap-anywhere wide:gap-x-10 wide:max-full:flex-row full:gap-y-3">
        <div>
          <dt className="text-sm text-muted">{t(($) => $.fields.username)}</dt>
          <dd className="font-semibold">{user.username}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{t(($) => $.fields.email)}</dt>
          <dd className="font-semibold">{user.email}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{t(($) => $.profile.memberSince)}</dt>
          <dd className="font-semibold">
            {new Intl.DateTimeFormat(language, { dateStyle: 'long' }).format(user.createdAt)}
          </dd>
        </div>
      </dl>
    );
  };

  return (
    <Container>
      <ProfileHero title={t(($) => $.profile.title)} />
      <RiotSection>
        <div>
          <h2 className="mb-3 text-xl">{t(($) => $.profile.favourites)}</h2>
          <FavouriteChampions />
        </div>
        <div className="flex flex-col items-start gap-4 panel">
          {account()}
          <Button variant="secondary" onClick={signOut} aria-disabled={isPending}>
            {t(($) => $.nav.signOut)}
          </Button>
        </div>
      </RiotSection>
    </Container>
  );
}
