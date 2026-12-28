import type { Author, PostBuild } from '#/modules/community/domain/post';

export interface PostDto {
  readonly id: string;
  readonly author: Author;
  readonly title: string;
  readonly body: string;
  readonly build: PostBuild | null;
  readonly commentCount: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CommentDto {
  readonly id: string;
  readonly author: Author;
  readonly body: string;
  readonly createdAt: string;
}

export interface CursorPageDto<Item> {
  readonly items: readonly Item[];
  readonly nextCursor: string | null;
}

export interface CreatedDto {
  readonly id: string;
}
