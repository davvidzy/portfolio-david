import { Shape, ExtrudeGeometry } from 'three';

// The "D" mark drawn on its own 172x170 grid (same outline as the SVG in the header partial):
// a heavy D that is open on the left, plus a small rounded square sitting in the gap. Converted to
// scene units with y up.
const S = 0.0112;
const X = (x) => (x - 86) * S;
const Y = (y) => (85 - y) * S;

function body() {
  const s = new Shape();
  s.moveTo(X(12), Y(0));
  s.lineTo(X(87), Y(0));
  s.bezierCurveTo(X(134), Y(0), X(172), Y(38), X(172), Y(85));
  s.bezierCurveTo(X(172), Y(132), X(134), Y(170), X(87), Y(170));
  s.lineTo(X(55), Y(170));
  s.quadraticCurveTo(X(43), Y(170), X(43), Y(158));
  s.lineTo(X(43), Y(127));
  s.lineTo(X(87), Y(127));
  s.bezierCurveTo(X(110), Y(127), X(129), Y(108), X(129), Y(85));
  s.bezierCurveTo(X(129), Y(62), X(110), Y(43), X(87), Y(43));
  s.lineTo(X(6), Y(43));
  s.quadraticCurveTo(X(0), Y(43), X(0), Y(37));
  s.lineTo(X(0), Y(12));
  s.quadraticCurveTo(X(0), Y(0), X(12), Y(0));
  return s;
}

function pixel() {
  // 3 units smaller on the right and bottom than in the logo so it never overlaps the body's bevel
  const s = new Shape();
  s.moveTo(X(8), Y(85));
  s.lineTo(X(32), Y(85));
  s.quadraticCurveTo(X(40), Y(85), X(40), Y(93));
  s.lineTo(X(40), Y(116));
  s.quadraticCurveTo(X(40), Y(124), X(32), Y(124));
  s.lineTo(X(8), Y(124));
  s.quadraticCurveTo(X(0), Y(124), X(0), Y(116));
  s.lineTo(X(0), Y(93));
  s.quadraticCurveTo(X(0), Y(85), X(8), Y(85));
  return s;
}

export function createMonogramGeometry() {
  const geo = new ExtrudeGeometry([body(), pixel()], {
    depth: 0.8, // fat body
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.06,
    bevelSegments: 8,
    curveSegments: 32,
  });
  geo.center();
  return geo;
}
