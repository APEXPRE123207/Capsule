


export async function isMouseInWindow(): Promise<boolean> {
  try {
    const mouseWindowState = await window.api?.getMouseWindowState?.();
    if (mouseWindowState) {
      const { mousePosition, bounds } = mouseWindowState;
      return (
        mousePosition.x >= bounds.x
        && mousePosition.x <= bounds.x + bounds.width
        && mousePosition.y >= bounds.y
        && mousePosition.y <= bounds.y + bounds.height
      );
    }

    const mousePos = await window.api?.getMousePosition();
    const bounds = await window.api?.getWindowBounds();

    if (!mousePos || !bounds) return false;

    return (
      mousePos.x >= bounds.x
      && mousePos.x <= bounds.x + bounds.width
      && mousePos.y >= bounds.y
      && mousePos.y <= bounds.y + bounds.height
    );
  } catch {
    return false;
  }
}
