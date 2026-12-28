export interface Author {
  readonly id: string;
  readonly username: string;
}

export interface BuildChampion {
  readonly id: string;
  readonly name: string;
  readonly imageUrl: string;
}

export interface BuildItem {
  readonly id: number;
  readonly name: string;
  readonly imageUrl: string;
}

export interface PostBuild {
  readonly champion: BuildChampion;
  readonly items: readonly BuildItem[];
}

export interface Post {
  readonly id: string;
  readonly author: Author;
  readonly title: string;
  readonly body: string;
  readonly build: PostBuild | null;
  readonly commentCount: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface PostComment {
  readonly id: string;
  readonly author: Author;
  readonly body: string;
  readonly createdAt: Date;
}

// What is sent to create or change a post. A build that is not sent is removed.
export interface PostInput {
  readonly title: string;
  readonly body: string;
  readonly build: { readonly championId: string; readonly itemIds: readonly number[] } | null;
}

// Null asks for the first page, and says that there are no more.
export type Cursor = string | null;

export interface CursorPage<Item> {
  readonly items: readonly Item[];
  readonly nextCursor: Cursor;
}

// Keeps only what a post shows, whatever else the champion and the items carry.
export const toPostBuild = (
  { id, name, imageUrl }: BuildChampion,
  items: readonly BuildItem[],
): PostBuild => ({
  champion: { id, name, imageUrl },
  items: items.map((item) => ({ id: item.id, name: item.name, imageUrl: item.imageUrl })),
});

// The id goes into the path of a request, so anything else is not even asked for.
export const isPostId = (value: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
