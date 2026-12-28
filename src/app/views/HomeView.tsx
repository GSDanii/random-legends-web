import { HomeHero } from '#/app/views/HomeHero';
import { ChampionRotation } from '#/modules/champion/ui/components/ChampionRotation';
import { Container } from '#/shared/ui/Container';

export function HomeView() {
  return (
    <>
      <HomeHero />
      <Container>
        <ChampionRotation />
      </Container>
    </>
  );
}
