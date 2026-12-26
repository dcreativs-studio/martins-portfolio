/**
 * The editor writes to local files in development. In production it is only
 * exposed when it is backed by GitHub, which requires signing in.
 */
export const editorEnabled =
  process.env.NODE_ENV === "development" ||
  Boolean(process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO);
