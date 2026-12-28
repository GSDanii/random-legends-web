import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { useCurrentUser } from '#/modules/auth/hooks/use-current-user';
import { useLogout } from '#/modules/auth/hooks/use-logout';
import { useSessionId } from '#/shared/hooks/use-session-id';
import { navClassName } from '#/shared/ui/nav-class-name';

export function AccountNav() {
  const { t } = useTranslation('auth');
  const sessionId = useSessionId();
  const { data: user } = useCurrentUser();
  const { signOut, isPending } = useLogout();

  // Takes a row of its own when it does not fit next to the links.
  return (
    <div className="ml-auto flex max-w-full min-w-0 items-center gap-3 lg:ml-0 lg:gap-6">
      {sessionId === null ? (
        <NavLink to="/login" className={navClassName}>
          {t(($) => $.nav.signIn)}
        </NavLink>
      ) : (
        <>
          <NavLink to="/profile" className={(state) => `min-w-0 ${navClassName(state)}`}>
            <span className="truncate lg:max-w-40">
              {user?.username ?? t(($) => $.nav.profile)}
            </span>
          </NavLink>
          <button
            type="button"
            onClick={signOut}
            aria-disabled={isPending}
            className="min-h-11 shrink-0 cursor-pointer text-sm font-semibold hover:text-accent aria-disabled:cursor-progress aria-disabled:opacity-60"
          >
            {t(($) => $.nav.signOut)}
          </button>
        </>
      )}
    </div>
  );
}
