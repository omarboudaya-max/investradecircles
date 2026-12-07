import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const DEFAULT_TITLE = 'Investraders';

/**
 * Public pages are served pre-filled with their own <title> (scripts/seo/build.mjs).
 * The first page keeps that title; after an in-app navigation the tab falls back to a
 * neutral title, so a previous page's title never lingers. Pages that set their own
 * title (react-helmet-async) still win, because their update runs after this one.
 */
export default function TitleReset() {
  const { pathname } = useLocation();
  const firstPath = useRef(pathname);

  useEffect(() => {
    if (pathname !== firstPath.current) document.title = DEFAULT_TITLE;
  }, [pathname]);

  return null;
}
