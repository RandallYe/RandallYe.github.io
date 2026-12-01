import { getCollection } from 'astro:content';

export { assertInternalRoutes } from './route-check';

// Static routes from src/pages (dynamic `[param]` pages are covered by their collections below).
const staticRoutes = Object.keys(import.meta.glob('/src/pages/**/*.astro'))
  .filter(file => !file.includes('['))
  .map(file => file.slice('/src/pages'.length).replace(/index\.astro$/, '').replace(/\.astro$/, '/'));

export async function knownRoutes(): Promise<Set<string>> {
  const projects = await getCollection('researchProjects');
  const posts = await getCollection('posts');
  return new Set([...staticRoutes, ...projects.map(({ data }) => `/research-projects/${data.slug}/`), ...posts.map(({ id }) => `/posts/${id}/`)]);
}
