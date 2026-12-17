/** Offsets of the grid lines that fall inside `length`, starting at 0. */
export function gridLineOffsets(length: number, tileSize: number): number[] {
  if (tileSize <= 0) {
    throw new RangeError(`tileSize must be positive, got ${tileSize}`);
  }
  const offsets: number[] = [];
  for (let offset = 0; offset < length; offset += tileSize) {
    offsets.push(offset);
  }
  return offsets;
}

export interface GridStyle {
  /** Tile edge length in canvas pixels. */
  tileSize: number;
  lineWidth: number;
  background: string;
  line: string;
}

export function drawGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  style: GridStyle,
): void {
  ctx.fillStyle = style.background;
  ctx.fillRect(0, 0, width, height);

  // Filled rectangles on whole pixels stay sharp, unlike strokes centered on a pixel edge.
  ctx.fillStyle = style.line;
  for (const x of gridLineOffsets(width, style.tileSize)) {
    ctx.fillRect(x, 0, style.lineWidth, height);
  }
  for (const y of gridLineOffsets(height, style.tileSize)) {
    ctx.fillRect(0, y, width, style.lineWidth);
  }
}
