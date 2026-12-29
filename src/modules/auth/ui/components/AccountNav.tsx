import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { useCurrentUser } from '#/modules/auth/hooks/use-current-user';
import { useLogout } from '#/modules/auth/hooks/use-logout';
import { useSessionId } from '#/shared/hooks/use-session-id';
import { buttonClassName } from '#/shared/ui/button-class-name';

const linkClassName =
  'flex min-h-10 min-w-0 items-center rounded-md px-2 text-sm font-semibold text-muted hover:bg-tint hover:text-on-tint';

export function AccountNav() {
  const { t } = useTranslation('auth');
  const sessionId = useSessionId();
  const { data: user } = useCurrentUser();
  const { signOut, isPending } = useLogout();

  return (
    <div className="flex min-w-0 items-center gap-1">
      {sessionId === null ? (
        <NavLink to="/login" className={buttonClassName('secondary')}>
          {t(($) => $.nav.signIn)}
        </NavLink>
      ) : (
        <>
          <NavLink to="/profile" className={linkClassName}>
            <span className="max-w-24 truncate nav:max-w-28 full:max-w-40">
              {user?.username ?? t(($) => $.nav.profile)}
            </span>
          </NavLink>
          <button
            type="button"
            onClick={signOut}
            aria-disabled={isPending}
            className={`${linkClassName} shrink-0 cursor-pointer aria-disabled:cursor-progress aria-disabled:opacity-60`}
          >
            {t(($) => $.nav.signOut)}
          </button>
        </>
      )}
    </div>
  );
}
