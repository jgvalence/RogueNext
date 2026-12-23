"use client";

import { useState, type ReactNode } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { createCache, extractStyle, StyleProvider } from "@ant-design/cssinjs";

/**
 * Sends the Ant Design styles with the page. Without it they only exist once
 * the scripts have run, and menus first show as unstyled text.
 *
 * Next inserts them after our stylesheets, where they would win over them; the
 * inline script moves them first, where Ant Design puts its own in the browser.
 */
export function AntdStyleRegistry({ children }: { children: ReactNode }) {
  const [cache] = useState(() => createCache());

  useServerInsertedHTML(() => {
    const css = extractStyle(cache, { plain: true, once: true });
    if (css.includes('.data-ant-cssinjs-cache-path{content:"";}')) return null;
    return (
      <>
        <style
          data-antd-ssr=""
          data-rc-order="prepend"
          data-rc-priority="-1000"
          dangerouslySetInnerHTML={{ __html: css }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.head.prepend(document.currentScript.previousElementSibling)",
          }}
        />
      </>
    );
  });

  return <StyleProvider cache={cache}>{children}</StyleProvider>;
}
