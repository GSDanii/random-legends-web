import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { ButtonLink } from './ButtonLink';
import { Container } from './Container';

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
      <div className="flex flex-col items-start gap-4 panel p-6 nav:p-8">
        <h1>{title}</h1>
        {description !== undefined && <p className="text-muted">{description}</p>}
        <ButtonLink to={to}>{linkLabel}</ButtonLink>
      </div>
    </Container>
  );
}
