import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '#/modules/auth/hooks/use-current-user';
import { useLogout } from '#/modules/auth/hooks/use-logout';
import { FavouriteChampions } from '#/modules/champion/ui/components/FavouriteChampions';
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
      <dl className="flex flex-col gap-4 wrap-anywhere lg:flex-row lg:gap-10">
        <div>
          <dt className="text-sm text-muted">{t(($) => $.fields.username)}</dt>
          <dd className="font-bold">{user.username}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{t(($) => $.fields.email)}</dt>
          <dd className="font-bold">{user.email}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{t(($) => $.profile.memberSince)}</dt>
          <dd className="font-bold">
            {new Intl.DateTimeFormat(language, { dateStyle: 'long' }).format(user.createdAt)}
          </dd>
        </div>
      </dl>
    );
  };

  return (
    <Container>
      <h1 className="mt-4 mb-6 text-6xl">{t(($) => $.profile.title)}</h1>
      <div className="flex flex-col items-start gap-6">
        {account()}
        <Button variant="outline" onClick={signOut} aria-disabled={isPending}>
          {t(($) => $.nav.signOut)}
        </Button>
      </div>
      <RiotSection />
      <h2 className="mt-10 mb-4 text-4xl">{t(($) => $.profile.favourites)}</h2>
      <FavouriteChampions />
    </Container>
  );
}
