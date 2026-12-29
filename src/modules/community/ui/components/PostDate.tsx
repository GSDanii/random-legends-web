import { useLanguage } from '#/shared/hooks/use-language';

interface PostDateProps {
  readonly date: Date;
}

export function PostDate({ date }: PostDateProps) {
  const { language } = useLanguage();

  return (
    <time dateTime={date.toISOString()}>
      {new Intl.DateTimeFormat(language, { dateStyle: 'medium' }).format(date)}
    </time>
  );
}
