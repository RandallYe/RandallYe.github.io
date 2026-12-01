/** Fail the build when an article links to a site route (a path without a file extension) that is not generated. */
export function assertInternalRoutes(html: string, routes: Set<string>, context: string): void {
  for (const [, path] of html.matchAll(/href="(\/(?!\/)[^"#?]*)/g)) {
    if (/\.[a-z0-9]+$/i.test(path)) continue;
    if (!routes.has(path)) throw new Error(`${context}: link to unknown route ${path}`);
  }
}
