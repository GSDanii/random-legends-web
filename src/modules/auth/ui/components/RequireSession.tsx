import { Navigate, Outlet, useLocation } from 'react-router';
import { useSessionId } from '#/shared/hooks/use-session-id';
import { withNext } from '#/shared/domain/with-next';

export function RequireSession() {
  const sessionId = useSessionId();
  const { pathname, search } = useLocation();

  if (sessionId === null) {
    return <Navigate to={withNext('/login', `${pathname}${search}`)} replace />;
  }
  return <Outlet />;
}
