import { useTranslation } from 'react-i18next';

export function HomeView() {
  const { t } = useTranslation();

  return (
    <>
      <h1 className="mt-2 text-[clamp(5.25rem,18vw,14.375rem)] leading-[0.9]">
        {t(($) => $.app.name)}
      </h1>
      <p className="mt-14 max-w-[46ch] border-t border-line pt-6 text-xl">
        {t(($) => $.home.pitch)}
      </p>
    </>
  );
}
