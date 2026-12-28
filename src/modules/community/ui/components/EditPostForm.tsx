import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import type { Post } from '#/modules/community/domain/post';
import { PostForm } from '#/modules/community/ui/components/PostForm';

interface EditPostFormProps {
  readonly post: Post;
}

export function EditPostForm({ post }: EditPostFormProps) {
  const { t } = useTranslation('community');
  const [build, setBuild] = useState(post.build);
  const navigate = useNavigate();

  return (
    <PostForm
      postId={post.id}
      defaultValues={{ title: post.title, body: post.body }}
      build={build}
      noBuildNote={t(($) => $.form.noBuild)}
      submitLabel={t(($) => $.form.save)}
      onRemoveBuild={() => {
        setBuild(null);
      }}
      onSaved={(id) => void navigate(`/community/${id}`, { replace: true })}
    />
  );
}
