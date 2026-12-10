/** Mirror of the vertex shaders: x runs along the number line, (angle, radius) coil around it. */
export function toWorld(x: number, angle: number, radius: number): [number, number, number] {
  return [x, radius * Math.cos(angle), radius * Math.sin(angle)];
}
