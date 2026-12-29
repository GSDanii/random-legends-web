// Public data, shared by everyone: none of these keys is private.
export const POSTS_KEY = 'posts';
export const postsKey = (championId: string | null) => [POSTS_KEY, { championId }] as const;
export const postKey = (id: string) => ['post', id] as const;
export const commentsKey = (postId: string) => ['comments', postId] as const;
