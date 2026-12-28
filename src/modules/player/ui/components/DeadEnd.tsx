import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { ButtonLink } from '#/shared/ui/ButtonLink';
import { Container } from '#/shared/ui/Container';

interface DeadEndProps {
  readonly title: string;
  readonly description?: string;
  readonly to: string;
  readonly linkLabel: string;
}

export function DeadEnd({ title, description, to, linkLabel }: DeadEndProps) {
  useDocumentTitle(title);

  return (
    <Container>
      <div className="flex flex-col items-start gap-6 py-12">
        <h1 className="text-6xl">{title}</h1>
        {description !== undefined && <p>{description}</p>}
        <ButtonLink to={to}>{linkLabel}</ButtonLink>
      </div>
    </Container>
  );
}
