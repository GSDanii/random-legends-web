import { useTranslation } from 'react-i18next';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router';
import { LoginForm } from '#/modules/auth/ui/components/LoginForm';
import { safeNextPath } from '#/shared/domain/safe-next-path';
import { withNext } from '#/shared/domain/with-next';
import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { useSessionId } from '#/shared/hooks/use-session-id';
import { Container } from '#/shared/ui/Container';

export function LoginView() {
  const { t } = useTranslation('auth');
  const sessionId = useSessionId();
  const [params] = useSearchParams();
  const accountCreated = useLocation().state === 'account-created';
  const next = params.get('next');
  useDocumentTitle(t(($) => $.login.title));

  // Also what moves on after signing in.
  if (sessionId !== null) return <Navigate to={safeNextPath(next)} replace />;

  return (
    <Container>
      <div className="mx-auto w-full max-w-md panel p-6 nav:mt-6 nav:p-8">
        <h1 className="mb-6">{t(($) => $.login.title)}</h1>
        {accountCreated && (
          <p role="status" className="mb-6 rounded-md bg-accent/12 p-4">
            {t(($) => $.login.accountCreated)}
          </p>
        )}
        <LoginForm />
        <p className="mt-6 text-muted">
          {t(($) => $.login.noAccount)}{' '}
          <Link
            to={withNext('/register', next)}
            className="font-semibold text-fg underline underline-offset-3 hover:text-accent"
          >
            {t(($) => $.login.register)}
          </Link>
        </p>
      </div>
    </Container>
  );
}
