// Signed distance to a rounded rectangle, and the outward normal there.
// One function for every shape the demo needs: a pill is a rounded rect whose
// radius is half its short side, a circle one whose sides are equal.
//
// (px, py) are relative to the rect's centre; (hx, hy) its half size; r the
// corner radius. Returns the distance (negative inside) and the unit normal.
export function roundedRectSdf(
    px: number,
    py: number,
    hx: number,
    hy: number,
    r: number,
): { distance: number; nx: number; ny: number } {
    const qx = Math.abs(px) - (hx - r);
    const qy = Math.abs(py) - (hy - r);
    const sx = px < 0 ? -1 : 1;
    const sy = py < 0 ? -1 : 1;

    if (qx > 0 && qy > 0) {
        // In a corner: the normal points away from the corner's centre.
        const len = Math.hypot(qx, qy);
        return { distance: len - r, nx: (qx / len) * sx, ny: (qy / len) * sy };
    }
    // Along a straight side: the normal is that side's.
    const distance = Math.max(qx, qy) - r;
    return qx > qy ? { distance, nx: sx, ny: 0 } : { distance, nx: 0, ny: sy };
}
