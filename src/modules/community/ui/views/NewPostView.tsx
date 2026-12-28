import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useBuildDraft } from '#/modules/community/hooks/use-build-draft';
import { PostForm } from '#/modules/community/ui/components/PostForm';
import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { Container } from '#/shared/ui/Container';

export function NewPostView() {
  const { t } = useTranslation('community');
  const { build, discard } = useBuildDraft();
  const navigate = useNavigate();
  useDocumentTitle(t(($) => $.form.newTitle));

  return (
    <Container>
      <div className="mx-auto max-w-2xl">
        <h1 className="mt-4 mb-6 text-6xl">{t(($) => $.form.newTitle)}</h1>
        <PostForm
          postId={null}
          defaultValues={{ title: '', body: '' }}
          build={build}
          noBuildNote={t(($) => $.form.noDraft)}
          submitLabel={t(($) => $.form.publish)}
          onRemoveBuild={discard}
          onSaved={(id) => void navigate(`/community/${id}`, { replace: true })}
        />
      </div>
    </Container>
  );
}
