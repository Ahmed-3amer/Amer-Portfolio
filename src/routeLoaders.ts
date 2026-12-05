import { lazy } from 'react';

const loadWorkPage = () =>
  import('@/pages/WorkPage').then((m) => ({ default: m.WorkPage }));

const loadProjectDetailPage = () =>
  import('@/pages/ProjectDetailPage').then((m) => ({
    default: m.ProjectDetailPage,
  }));

const loadAboutPage = () =>
  import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage }));

const loadContactPage = () =>
  import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage }));

export const WorkPage = lazy(loadWorkPage);
export const ProjectDetailPage = lazy(loadProjectDetailPage);
export const AboutPage = lazy(loadAboutPage);
export const ContactPage = lazy(loadContactPage);

/**
 * Starts downloading the target route chunk while the transition sheet covers
 * the viewport so lazy routes are already ready before the sheet lifts away.
 */
export function preloadRouteChunk(pathname: string): Promise<unknown> {
  if (pathname === '/work') return loadWorkPage();
  if (pathname.startsWith('/work/')) return loadProjectDetailPage();
  if (pathname === '/about') return loadAboutPage();
  if (pathname === '/contact') return loadContactPage();
  return Promise.resolve();
}
