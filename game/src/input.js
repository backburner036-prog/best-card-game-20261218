// Input: mouse clicks and hover over canvas zones, plus the full keyboard
// scheme (1-8 select, Enter play, H hint, P pause, M mute, arrows move).
export function attachInput(canvas, handlers) {
  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toGameCoords(event);
    handlers.onHover(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toGameCoords(event);
    handlers.onClick(p.x, p.y);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key >= '1' && key <= '8') handlers.onNumber(Number(key) - 1);
    else if (key === 'Enter' || key === ' ') { event.preventDefault(); handlers.onConfirm(); }
    else if (key === 'ArrowLeft') handlers.onMove(-1);
    else if (key === 'ArrowRight') handlers.onMove(1);
    else if (key === 'h' || key === 'H') handlers.onHint();
    else if (key === 'p' || key === 'P' || key === 'Escape') handlers.onPause();
    else if (key === 'm' || key === 'M') handlers.onMute();
  });
}

export function zoneAt(zones, x, y) {
  // Later zones draw on top, so search from the end.
  for (let i = zones.length - 1; i >= 0; i--) {
    const z = zones[i];
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return z;
  }
  return null;
}
