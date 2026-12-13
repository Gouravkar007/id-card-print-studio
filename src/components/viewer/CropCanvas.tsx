import { useCallback, useEffect, useRef, useState } from 'react';
import { CR80_ASPECT_RATIO } from '../../constants/dimensions';
import type { CropRect, CropSide } from '../../types/card';
import { clampCropRect } from '../../utils/canvasCrop';

interface CropCanvasProps {
  sourceCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  canvasSize: { width: number; height: number };
  renderVersion: number;
  zoom: number;
  activeSide: CropSide;
  lockAspectRatio: boolean;
  cropRect: CropRect | null;
  onCropChange: (rect: CropRect | null) => void;
}

type DragMode = 'draw' | 'move' | 'resize' | null;

interface DragState {
  mode: DragMode;
  startX: number;
  startY: number;
  initialRect: CropRect;
}

export function CropCanvas({
  sourceCanvasRef,
  canvasSize,
  renderVersion,
  zoom,
  activeSide,
  lockAspectRatio,
  cropRect,
  onCropChange,
}: CropCanvasProps) {
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Copy full-resolution offscreen canvas onto visible display canvas.
  useEffect(() => {
    const dest = displayCanvasRef.current;
    const src = sourceCanvasRef.current;
    if (!dest || !src || src.width === 0 || src.height === 0) return;

    dest.width = src.width;
    dest.height = src.height;
    const ctx = dest.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, dest.width, dest.height);
    ctx.drawImage(src, 0, 0);
  }, [sourceCanvasRef, renderVersion]);

  const toCanvasCoords = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = displayCanvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return {
        x: Math.max(0, Math.min(canvas.width, (clientX - rect.left) * scaleX)),
        y: Math.max(0, Math.min(canvas.height, (clientY - rect.top) * scaleY)),
      };
    },
    [],
  );

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    mode: DragMode,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const point = toCanvasCoords(e.clientX, e.clientY);

    if (mode === 'draw') {
      dragRef.current = {
        mode: 'draw',
        startX: point.x,
        startY: point.y,
        initialRect: { x: point.x, y: point.y, width: 0, height: 0 },
      };
    } else if (cropRect) {
      dragRef.current = {
        mode,
        startX: point.x,
        startY: point.y,
        initialRect: { ...cropRect },
      };
    }

    setIsDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || canvasSize.width === 0 || canvasSize.height === 0) return;

    const point = toCanvasCoords(e.clientX, e.clientY);

    if (drag.mode === 'move') {
      const dx = point.x - drag.startX;
      const dy = point.y - drag.startY;
      onCropChange(
        clampCropRect(
          {
            ...drag.initialRect,
            x: drag.initialRect.x + dx,
            y: drag.initialRect.y + dy,
          },
          canvasSize.width,
          canvasSize.height,
        ),
      );
      return;
    }

    if (drag.mode === 'resize') {
      let width = Math.max(20, drag.initialRect.width + (point.x - drag.startX));
      let height = Math.max(20, drag.initialRect.height + (point.y - drag.startY));
      if (lockAspectRatio) {
        height = width / CR80_ASPECT_RATIO;
      }
      onCropChange(
        clampCropRect(
          { x: drag.initialRect.x, y: drag.initialRect.y, width, height },
          canvasSize.width,
          canvasSize.height,
        ),
      );
      return;
    }

    if (drag.mode === 'draw') {
      let dx = point.x - drag.startX;
      let dy = point.y - drag.startY;
      let width = Math.abs(dx);
      let height = Math.abs(dy);

      if (lockAspectRatio && width > 5) {
        height = width / CR80_ASPECT_RATIO;
        dy = dy >= 0 ? height : -height;
      }

      const x = dx >= 0 ? drag.startX : drag.startX - width;
      const y = dy >= 0 ? drag.startY : drag.startY - height;

      onCropChange(
        clampCropRect({ x, y, width, height }, canvasSize.width, canvasSize.height, 4),
      );
    }
  };

  const handlePointerUp = () => {
    dragRef.current = null;
    setIsDragging(false);
  };

  const borderColor = activeSide === 'front' ? 'border-blue-500' : 'border-emerald-500';
  const badgeBg = activeSide === 'front' ? 'bg-blue-600' : 'bg-emerald-600';
  const handleBg = activeSide === 'front' ? 'bg-blue-600' : 'bg-emerald-600';

  const hasCrop = cropRect && cropRect.width >= 10 && cropRect.height >= 10;

  return (
    <div className="relative max-h-[460px] overflow-auto rounded-lg border border-slate-300 bg-slate-200/70 p-3">
      <div
        className="relative mx-auto select-none shadow-md"
        style={{
          width: `${Math.round(zoom * 100)}%`,
          maxWidth: zoom <= 1 ? '100%' : 'none',
          touchAction: 'none',
        }}
        onPointerDown={(e) => handlePointerDown(e, 'draw')}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <canvas
          ref={displayCanvasRef}
          className="block h-auto w-full cursor-crosshair bg-white"
        />

        {hasCrop && canvasSize.width > 0 && canvasSize.height > 0 && (
          <div
            className={`absolute border-2 ${borderColor} bg-white/10 shadow-[0_0_0_9999px_rgba(15,23,42,0.4)] ${
              isDragging ? 'cursor-grabbing' : 'cursor-move'
            }`}
            style={{
              left: `${(cropRect.x / canvasSize.width) * 100}%`,
              top: `${(cropRect.y / canvasSize.height) * 100}%`,
              width: `${(cropRect.width / canvasSize.width) * 100}%`,
              height: `${(cropRect.height / canvasSize.height) * 100}%`,
            }}
            onPointerDown={(e) => handlePointerDown(e, 'move')}
          >
            <span
              className={`pointer-events-none absolute -top-5 left-0 rounded-t px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white ${badgeBg}`}
            >
              {activeSide}
            </span>

            {/* Bottom-right resize handle */}
            <div
              onPointerDown={(e) => handlePointerDown(e, 'resize')}
              className={`absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-white shadow ${handleBg}`}
              title="Drag to resize"
            />
          </div>
        )}
      </div>
    </div>
  );
}
