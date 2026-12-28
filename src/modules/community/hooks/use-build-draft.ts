import { useStore } from 'zustand';
import {
  attachBuild,
  buildDraftStore,
  discardBuildDraft,
} from '#/modules/community/infra/build-draft-store';

export function useBuildDraft() {
  const build = useStore(buildDraftStore, (state) => state.build);

  return { build, attach: attachBuild, discard: discardBuildDraft };
}
