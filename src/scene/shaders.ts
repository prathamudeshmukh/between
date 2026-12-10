/** Shared GLSL: layouts are (x along the number line, angle around it, radius from it). */
const COMMON = /* glsl */ `
  #define TAU 6.283185307179586
  #define PI 3.141592653589793
  uniform float uMorph;
  uniform float uColorMode;
  uniform float uMaxGap;
  uniform vec3 uFamilyOne;
  uniform vec3 uFamilyFive;
  uniform vec3 uNeutral;
  uniform vec3 uRecord;
  uniform vec3 uGapLow;
  uniform vec3 uGapHigh;

  float lerpAngle(float from, float to, float t) {
    float delta = mod(to - from + PI, TAU) - PI;
    return from + delta * t;
  }

  vec3 coil(float x, float angle, float radius) {
    return vec3(x, radius * cos(angle), radius * sin(angle));
  }

  vec3 primeColor(float family, float isRecord, float gap) {
    if (isRecord > 0.5) return uRecord;
    if (uColorMode > 0.5) return mix(uGapLow, uGapHigh, sqrt(clamp(gap / uMaxGap, 0.0, 1.0)));
    if (family > 1.5) return uFamilyFive;
    if (family > 0.5) return uFamilyOne;
    return uNeutral;
  }
`;

export const POINTS_VERTEX = /* glsl */ `
  ${COMMON}
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uExact;
  uniform vec3 uCenterHigh;
  uniform vec3 uCenterLow;
  uniform mat4 uRelativeView;
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec2 aExactHigh;
  attribute vec2 aExactLow;
  attribute float aFamily;
  attribute float aRecord;
  attribute float aGap;
  varying vec3 vColor;

  // Polar plot drawn relative to the view centre from float64-derived high/low parts: no jitter at r ≈ 10^7.
  vec4 exactViewPosition() {
    vec2 yz = (aExactHigh - uCenterHigh.yz) + (aExactLow - uCenterLow.yz);
    return uRelativeView * vec4(-uCenterHigh.x - uCenterLow.x, yz, 1.0);
  }

  void main() {
    float x = mix(aFrom.x, aTo.x, uMorph);
    float angle = lerpAngle(aFrom.y, aTo.y, uMorph);
    float radius = mix(aFrom.z, aTo.z, uMorph);
    vec4 viewPosition = uExact > 0.5 ? exactViewPosition() : modelViewMatrix * vec4(coil(x, angle, radius), 1.0);
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = uSize * uPixelRatio * (aRecord > 0.5 ? 1.7 : 1.0);
    vColor = primeColor(aFamily, aRecord, aGap);
  }
`;

export const POINTS_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = (1.0 - smoothstep(0.22, 0.5, d)) * uOpacity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vColor, alpha);
    #include <colorspace_fragment>
  }
`;

export const BARS_VERTEX = /* glsl */ `
  ${COMMON}
  uniform float uThickness;
  attribute vec4 aFrom;
  attribute vec4 aTo;
  attribute float aFromWidth;
  attribute float aToWidth;
  attribute float aFamily;
  attribute float aRecord;
  attribute float aGap;
  varying vec3 vColor;
  varying vec3 vNormal;
  varying float vCap;

  void main() {
    float x = mix(aFrom.x, aTo.x, uMorph);
    float angle = lerpAngle(aFrom.y, aTo.y, uMorph);
    float radius = mix(aFrom.z, aTo.z, uMorph);
    float len = mix(aFrom.w, aTo.w, uMorph);
    float width = mix(aFromWidth, aToWidth, uMorph);

    float along = position.x * width;
    float out_ = radius + (position.y + 0.5) * len;
    float side = position.z * uThickness;
    float c = cos(angle);
    float s = sin(angle);
    vec3 world = vec3(x + along, out_ * c - side * s, out_ * s + side * c);

    vCap = step(0.5, normal.y);
    vNormal = vec3(normal.x, normal.y * c - normal.z * s, normal.y * s + normal.z * c);
    vColor = primeColor(aFamily, aRecord, aGap);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
  }
`;

export const BARS_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying vec3 vNormal;
  varying float vCap;

  void main() {
    vec3 light = normalize(vec3(0.35, 0.8, 0.55));
    float diffuse = max(dot(normalize(vNormal), light), 0.0);
    vec3 shaded = vColor * (0.16 + 0.3 * diffuse + 0.75 * vCap);
    gl_FragColor = vec4(shaded, uOpacity);
    #include <colorspace_fragment>
  }
`;

export const LINE_VERTEX = /* glsl */ `
  #define TAU 6.283185307179586
  #define PI 3.141592653589793
  uniform float uMorph;
  uniform float uModulus;
  uniform float uOriginMod;
  uniform float uRadius;

  void main() {
    // position.x carries the integer value t along the number line (one float per vertex).
    float aT = position.x;
    float angle = TAU * mod(aT + uOriginMod, uModulus) / uModulus;
    float delta = mod(angle + PI, TAU) - PI;
    float a = delta * uMorph;
    float r = uRadius * uMorph;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(aT, r * cos(a), r * sin(a), 1.0);
  }
`;

export const LINE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    gl_FragColor = vec4(uColor, uOpacity);
    #include <colorspace_fragment>
  }
`;
