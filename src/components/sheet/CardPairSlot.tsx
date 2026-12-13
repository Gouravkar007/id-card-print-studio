import type { CroppedIDPair } from '../../types/card';
import type { SheetSettings } from '../../types/sheet';
import { getCssFilterString } from '../../utils/imageFilters';
import { getEffectiveGapX } from '../../utils/sheetLayout';

interface CardPairSlotProps {
  card: CroppedIDPair;
  settings: SheetSettings;
  sideMode: 'mixed' | 'front' | 'back';
  scale?: number; // Used for on-screen preview; print uses exact `mm` units.
}

/**
 * Renders a single ID card pair (or single side in Duplex mode) using real-world
 * physical millimeter (`mm`) dimensions.
 */
export function CardPairSlot({ card, settings, sideMode }: CardPairSlotProps) {
  const filterCss = getCssFilterString(card.filters);
  const gapX = getEffectiveGapX(settings);
  const isFold = settings.printMode === 'fold-laminate';

  const renderFace = (dataUrl: string | null, faceLabel: string) => (
    <div
      className="relative flex items-center justify-center overflow-hidden bg-white"
      style={{
        width: `${settings.cardWidthMm}mm`,
        height: `${settings.cardHeightMm}mm`,
        border: settings.showBorder ? '0.25mm solid #94a3b8' : 'none',
        outline: settings.showCutLines ? '0.25mm dashed #64748b' : 'none',
        outlineOffset: settings.showCutLines ? '1.2mm' : '0',
      }}
    >
      {dataUrl ? (
        <img
          src={dataUrl}
          alt={`${card.label} ${faceLabel}`}
          className="h-full w-full object-fill"
          style={{ filter: filterCss }}
        />
      ) : (
        <span className="text-[8pt] text-slate-400">
          {card.label} {faceLabel}
        </span>
      )}
    </div>
  );

  if (sideMode === 'front') {
    return (
      <div className="flex justify-center">
        {renderFace(card.frontDataUrl, 'Front')}
      </div>
    );
  }

  if (sideMode === 'back') {
    return (
      <div className="flex justify-center">
        {renderFace(card.backDataUrl, 'Back')}
      </div>
    );
  }

  const leftUrl = settings.mirrorPrint ? card.backDataUrl : card.frontDataUrl;
  const rightUrl = settings.mirrorPrint ? card.frontDataUrl : card.backDataUrl;
  const leftLabel = settings.mirrorPrint ? 'Back' : 'Front';
  const rightLabel = settings.mirrorPrint ? 'Front' : 'Back';

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ gap: `${gapX}mm` }}
    >
      {renderFace(leftUrl, leftLabel)}
      {isFold && (
        <div
          className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 border-l border-dashed border-slate-600"
          style={{ height: `${settings.cardHeightMm + 4}mm`, top: '-2mm' }}
        />
      )}
      {renderFace(rightUrl, rightLabel)}
    </div>
  );
}
