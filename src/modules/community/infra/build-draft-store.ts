import { createStore } from 'zustand/vanilla';
import type { PostBuild } from '#/modules/community/domain/post';

interface BuildDraftState {
  readonly build: PostBuild | null;
}

// The build waiting to be published. In memory only: it survives the login, not a reload.
export const buildDraftStore = createStore<BuildDraftState>()(() => ({ build: null }));

export function attachBuild(build: PostBuild): void {
  buildDraftStore.setState({ build });
}

export function discardBuildDraft(): void {
  buildDraftStore.setState({ build: null });
}
