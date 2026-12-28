import { HomeFeatures } from '#/app/views/HomeFeatures';
import { HomeHero } from '#/app/views/HomeHero';
import { ChampionRotation } from '#/modules/champion/ui/components/ChampionRotation';
import { LatestPosts } from '#/modules/community/ui/components/LatestPosts';
import { Container } from '#/shared/ui/Container';

export function HomeView() {
  return (
    <Container>
      <HomeHero />
      <HomeFeatures />
      <div className="grid items-start gap-5 wide:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <ChampionRotation />
        <LatestPosts />
      </div>
    </Container>
  );
}
