import type {
  Cursor,
  CursorPage,
  Post,
  PostComment,
  PostInput,
} from '#/modules/community/domain/post';
import { httpClient } from '#/shared/infra/http/http-client';
import type { CommentDto, CreatedDto, CursorPageDto, PostDto } from './community.dto';

const PAGE_SIZE = 20;

const toPost = (post: PostDto): Post => ({
  ...post,
  createdAt: new Date(post.createdAt),
  updatedAt: new Date(post.updatedAt),
});

const toComment = (comment: CommentDto): PostComment => ({
  ...comment,
  createdAt: new Date(comment.createdAt),
});

export async function getPosts(
  championId: string | null,
  cursor: Cursor,
  signal: AbortSignal,
): Promise<CursorPage<Post>> {
  const { data } = await httpClient.get<CursorPageDto<PostDto>>('/posts', {
    params: { championId: championId ?? undefined, cursor: cursor ?? undefined, limit: PAGE_SIZE },
    signal,
  });
  return { items: data.items.map(toPost), nextCursor: data.nextCursor };
}

export async function getPost(id: string, signal: AbortSignal): Promise<Post> {
  const { data } = await httpClient.get<PostDto>(`/posts/${id}`, { signal });
  return toPost(data);
}

export async function createPost(post: PostInput): Promise<string> {
  const { data } = await httpClient.post<CreatedDto>('/posts', post);
  return data.id;
}

export async function updatePost(id: string, post: PostInput): Promise<void> {
  await httpClient.put(`/posts/${id}`, post);
}

export async function deletePost(id: string): Promise<void> {
  await httpClient.delete(`/posts/${id}`);
}

export async function getComments(
  postId: string,
  cursor: Cursor,
  signal: AbortSignal,
): Promise<CursorPage<PostComment>> {
  const { data } = await httpClient.get<CursorPageDto<CommentDto>>(`/posts/${postId}/comments`, {
    params: { cursor: cursor ?? undefined, limit: PAGE_SIZE },
    signal,
  });
  return { items: data.items.map(toComment), nextCursor: data.nextCursor };
}

export async function createComment(postId: string, body: string): Promise<string> {
  const { data } = await httpClient.post<CreatedDto>(`/posts/${postId}/comments`, { body });
  return data.id;
}

export async function deleteComment(id: string): Promise<void> {
  await httpClient.delete(`/comments/${id}`);
}
