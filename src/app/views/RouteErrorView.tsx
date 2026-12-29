import { useTranslation } from 'react-i18next';
import { useRouteError } from 'react-router';
import { ApiError } from '#/shared/domain/api-error';
import { reloadPage } from '#/shared/hooks/reload-page';
import { Container } from '#/shared/ui/Container';
import { ErrorState } from '#/shared/ui/ErrorState';

export function RouteErrorView() {
  const { t } = useTranslation();
  const error = useRouteError();

  return (
    <Container>
      <div className="flex flex-col gap-4">
        <h1>{t(($) => $.routeError.title)}</h1>
        <ErrorState
          code={error instanceof ApiError ? error.code : 'unexpected'}
          onRetry={reloadPage}
          retryLabel={t(($) => $.common.reload)}
        />
      </div>
    </Container>
  );
}
