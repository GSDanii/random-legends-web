import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { RegisterForm } from '#/modules/auth/ui/components/RegisterForm';
import { safeNextPath } from '#/shared/domain/safe-next-path';
import { withNext } from '#/shared/domain/with-next';
import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { useSessionId } from '#/shared/hooks/use-session-id';
import { Container } from '#/shared/ui/Container';

export function RegisterView() {
  const { t } = useTranslation('auth');
  const sessionId = useSessionId();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const next = params.get('next');
  useDocumentTitle(t(($) => $.register.title));

  // Also what moves on after signing up.
  if (sessionId !== null) return <Navigate to={safeNextPath(next)} replace />;

  return (
    <Container>
      <div className="mx-auto w-full max-w-md panel p-6 nav:mt-6 nav:p-8">
        <h1 className="mb-6">{t(($) => $.register.title)}</h1>
        <RegisterForm
          onSignInFailed={() =>
            void navigate(withNext('/login', next), { state: 'account-created' })
          }
        />
        <p className="mt-6 text-muted">
          {t(($) => $.register.haveAccount)}{' '}
          <Link
            to={withNext('/login', next)}
            className="font-semibold text-fg underline underline-offset-3 hover:text-accent"
          >
            {t(($) => $.register.signIn)}
          </Link>
        </p>
      </div>
    </Container>
  );
}
