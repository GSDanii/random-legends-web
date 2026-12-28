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
      <div className="mx-auto max-w-md">
        <h1 className="mt-4 mb-6 text-6xl">{t(($) => $.register.title)}</h1>
        <RegisterForm
          onSignInFailed={() =>
            void navigate(withNext('/login', next), { state: 'account-created' })
          }
        />
        <p className="mt-6">
          {t(($) => $.register.haveAccount)}{' '}
          <Link to={withNext('/login', next)} className="font-semibold underline">
            {t(($) => $.register.signIn)}
          </Link>
        </p>
      </div>
    </Container>
  );
}
