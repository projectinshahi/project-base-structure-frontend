'use client';

import { useEffect } from 'react';

const DEFAULT_MESSAGE = 'You have unsaved changes. Leave this page and lose them?';

/**
 * Warns before unsaved changes are lost: closing or reloading the tab (the browser's own
 * prompt) and following an in-app link (a confirm dialog). Pass the form's `isDirty`.
 *
 * @example useUnsavedChanges(form.formState.isDirty);
 */
export function useUnsavedChanges(when: boolean, message = DEFAULT_MESSAGE) {
  useEffect(() => {
    if (!when) return;

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    // App Router has no navigation events, so catch clicks on same-origin links instead.
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest('a[href]');
      if (!(link instanceof HTMLAnchorElement) || link.target === '_blank' || link.download) return;
      const url = new URL(link.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search)
        return;
      if (!window.confirm(message)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, [when, message]);
}
