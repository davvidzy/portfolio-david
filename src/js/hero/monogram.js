import { Shape, ExtrudeGeometry } from 'three';

// "D" drawn on a 40x50 grid (same outline as the logo), converted to scene units, y up.
const S = 0.05;
const X = (x) => (x - 22) * S;
const Y = (y) => (25 - y) * S;

export function createMonogramGeometry() {
  const outer = new Shape();
  outer.moveTo(X(4), Y(2));
  outer.lineTo(X(20), Y(2));
  outer.bezierCurveTo(X(33), Y(2), X(40), Y(11), X(40), Y(25));
  outer.bezierCurveTo(X(40), Y(39), X(33), Y(48), X(20), Y(48));
  outer.lineTo(X(4), Y(48));
  outer.closePath();

  const hole = new Shape();
  hole.moveTo(X(14), Y(12));
  hole.lineTo(X(14), Y(38));
  hole.lineTo(X(19), Y(38));
  hole.bezierCurveTo(X(25), Y(38), X(29), Y(34), X(29), Y(25));
  hole.bezierCurveTo(X(29), Y(16), X(25), Y(12), X(19), Y(12));
  hole.closePath();
  outer.holes.push(hole);

  const geo = new ExtrudeGeometry(outer, {
    depth: 0.86, // fat body
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.11,
    bevelSegments: 8,
    curveSegments: 32,
  });
  geo.center();
  return geo;
}
