"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import type { CardDefinition } from "@/game/schemas/cards";
import { CardUpgradePreview } from "./CardUpgradePreview";

const VIEWPORT_PADDING = 8;
const ANCHOR_OFFSET = 12;

export interface UpgradePreviewHoverInfo {
  definition: CardDefinition;
  anchorEl: HTMLElement;
}

interface UpgradePreviewPortalProps {
  info: UpgradePreviewHoverInfo | null;
}

export function UpgradePreviewPortal({ info }: UpgradePreviewPortalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState<{
    left: number;
    top: number;
    scale: number;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = useCallback(() => {
    if (!info || !panelRef.current) return;

    const rect = info.anchorEl.getBoundingClientRect();
    const { offsetWidth, offsetHeight } = panelRef.current;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    // Nobody can scroll this panel: it shrinks rather than lose its last lines.
    const scale = Math.min(
      1,
      (viewportWidth - 2 * VIEWPORT_PADDING) / offsetWidth,
      (viewportHeight - 2 * VIEWPORT_PADDING) / offsetHeight
    );
    const width = offsetWidth * scale;
    const height = offsetHeight * scale;

    let left = rect.right + ANCHOR_OFFSET;
    if (left + width > viewportWidth - VIEWPORT_PADDING) {
      left = rect.left - width - ANCHOR_OFFSET;
    }
    left = Math.max(
      VIEWPORT_PADDING,
      Math.min(left, viewportWidth - width - VIEWPORT_PADDING)
    );

    let top = rect.top + rect.height / 2 - height / 2;
    top = Math.max(
      VIEWPORT_PADDING,
      Math.min(top, viewportHeight - height - VIEWPORT_PADDING)
    );

    setPosition({ left, top, scale });
  }, [info]);

  useLayoutEffect(() => {
    updatePosition();
  }, [updatePosition]);

  useEffect(() => {
    if (!info) return;
    const handleResize = () => updatePosition();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [info, updatePosition]);

  if (!mounted || !info) return null;

  return createPortal(
    <div
      ref={panelRef}
      className="pointer-events-none fixed z-[9999] origin-top-left"
      style={
        position
          ? {
              left: position.left,
              top: position.top,
              transform: `scale(${position.scale})`,
            }
          : { left: -9999, top: -9999 }
      }
    >
      <CardUpgradePreview definition={info.definition} size="md" />
    </div>,
    document.body
  );
}
