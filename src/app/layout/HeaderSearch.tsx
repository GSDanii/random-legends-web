import type { SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useMatch, useNavigate } from 'react-router';
import { MAX_SEARCH_LENGTH, toChampionQuery } from '#/modules/champion/domain/champion-filters';
import { Icon } from '#/shared/ui/Icon';

export function HeaderSearch() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  // The catalog has a search of its own.
  const isCatalog = useMatch('/champions') !== null;

  if (isCatalog) return null;

  const search = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const form = event.currentTarget;
    const value = new FormData(form).get('search');
    if (typeof value !== 'string') return;
    form.reset();
    void navigate(`/champions?${toChampionQuery({ tag: null, search: value.trim(), page: 1 })}`);
  };

  return (
    <form
      role="search"
      onSubmit={search}
      className="mr-auto hidden field-control max-w-75 min-w-0 flex-1 items-center gap-2 text-muted focus-within:border-accent wide:mr-0 wide:ml-auto wide:flex"
    >
      <Icon name="search" className="size-4" />
      <input
        type="search"
        name="search"
        aria-label={t(($) => $.nav.search)}
        placeholder={t(($) => $.nav.search)}
        maxLength={MAX_SEARCH_LENGTH}
        autoComplete="off"
        className="w-full min-w-0 bg-transparent text-fg placeholder:text-muted"
      />
    </form>
  );
}
