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
      <div className="mx-auto max-w-md">
        <h1 className="mt-4 mb-6 text-6xl">{t(($) => $.login.title)}</h1>
        {accountCreated && (
          <p role="status" className="mb-6 border-l-4 border-accent bg-panel p-4">
            {t(($) => $.login.accountCreated)}
          </p>
        )}
        <LoginForm />
        <p className="mt-6">
          {t(($) => $.login.noAccount)}{' '}
          <Link to={withNext('/register', next)} className="font-semibold underline">
            {t(($) => $.login.register)}
          </Link>
        </p>
      </div>
    </Container>
  );
}
