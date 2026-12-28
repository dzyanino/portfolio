import { ART_SCALE } from "./geometry";
import type { Point } from "./types";

/** Draws a numbered stand-in for a frame that does not exist yet. */
export function drawFramePlaceholder(
  context: CanvasRenderingContext2D,
  options: { path: string; index: number; count: number; center: Point },
) {
  const { width, height } = context.canvas;
  const { path, index, count, center } = options;
  const [x, y] = [center[0] * ART_SCALE, center[1] * ART_SCALE];

  context.fillStyle = "#e4e4e4";
  context.fillRect(0, 0, width, height);

  // A clock hand: makes the frame rate and the last frame easy to check.
  const radius = height * 0.2;
  const angle = ((index + 1) / count) * Math.PI * 2 - Math.PI / 2;
  const dialY = y - height * 0.12;
  context.lineWidth = 6;
  context.strokeStyle = "#111";
  context.fillStyle = "#bdbdbd";
  context.beginPath();
  context.moveTo(x, dialY);
  context.arc(x, dialY, radius, -Math.PI / 2, angle);
  context.closePath();
  context.fill();
  context.beginPath();
  context.arc(x, dialY, radius, 0, Math.PI * 2);
  context.moveTo(x, dialY);
  context.lineTo(x + Math.cos(angle) * radius, dialY + Math.sin(angle) * radius);
  context.stroke();

  context.fillStyle = "#111";
  context.textAlign = "center";
  context.font = "bold 30px monospace";
  context.fillText(path, x, dialY + radius + 56);
  context.font = "26px monospace";
  context.fillText(`${width}x${height} - ${index + 1}/${count}`, x, dialY + radius + 94);
}
