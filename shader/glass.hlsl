// BubuOS glass shader. MIT licence, see LICENSE. https://github.com/hellomyfriend19/BubuOS
// Works as it is next to BubuOS.exe (hot-reloaded: edit + save while the app runs) and in any Direct3D 11 program, see README.md.
// One pass draws one glass item into a transparent, premultiplied, monitor-sized layer.
// t0 = what is behind the item (desktop capture + everything already drawn), with mip maps for cheap wide blurs.

cbuffer Params : register(b0)
{
    float4 uA; // xy = window size (px)         zw = glass center in window (px)
    float4 uB; // xy = glass size (px)          zw = window origin in capture texture (px)
    float4 uC; // xy = capture texture size(px) z  = dpr (px per "css px")  w = time (s)
    float4 uD; // x = refractionStrength  y = edgeThickness  z = chromaticAberration  w = frostedOpacity
    float4 uE; // x = grainOpacity  y = cornerRadius (css px)  z = shadowOpacity  w = shadowSoftness (css px)
    float4 uF; // rgb = glassColor   w = overall opacity (1 = normal; used to fade UI glass in/out)
    float4 uG; // xyzw = clip rect (left, top, right, bottom) in window px - the area this pass draws; the shadow fades to 0 at its edges
    float4 uH; // xy = shadow offset (css px)   z = shadow edge-fade distance (px)
    float4 uI; // x = shape: 0 rounded rect, 1 switch thumb (pill lens), 2 text (SDF in t1)
               //             3 speech bubble: rounded rect with a tail (uJ)
               // thumb only: y = white (1 = solid pill, 0 = clear glass; rounded rects: capture scale 0.5..1)  z = blur radius (css px, also used by rounded rects)  w = refraction
               //             uH.w = rim bend (other shapes: strength of the outermost 4 px, normally 1)
    float4 uJ; // thumb: x = rim highlight     text: x = css px per SDF px     bubble: x = where the tail is, from the centre  y = its height  z = 1 points down, -1 up
               // rounded rect: x = press light (0..1)  yz = its position from the centre (css px)  w = its radius (css px)
    float4 uK; // x = layer stack from Apple's design kit: 0 none, 1 dock, 2 menu, 3 dark window, 4 light window, 5 text (highlights only), 6 light button, 7 dark button, 8 dock's inner shadows only, 9 name label (+0.3 in light mode)   y = size of the wide glows (1 = as in the kit)   z = strength
};

Texture2D<float4> gDesktop : register(t0);
Texture2D<float2> gSdf     : register(t1);   // text only: x = distance, y = smoothed distance (for normals)
static const float SDF_RANGE = 512.0;        // distance in SDF px that a stored value of 1.0 stands for
SamplerState      gLinear  : register(s0);


struct VSOut { float4 pos : SV_Position; };

// Single oversized triangle covering the whole window. No vertex buffer needed.
VSOut VSMain(uint id : SV_VertexID)
{
    float2 t = float2((id << 1) & 2, id & 2);
    VSOut o;
    o.pos = float4(t * float2(2.0, -2.0) + float2(-1.0, 1.0), 0.0, 1.0);
    return o;
}

float sdRoundRect(float2 p, float2 b, float r)
{
    // continuous corners ("squircle"): they start earlier and bend softer than a circle. Circles and pills have no straight
    // edge to start from and stay round.
    float k = saturate((min(b.x, b.y) / max(r, 0.01) - 1.0) / 0.4);
    if (k > 0.001 && r > 0.5)
    {
        float  R = r * (1.0 + 0.4 * k), n = 2.0 + 0.96 * k;
        float2 q = abs(p) - b + R;
        float d1 = max(q.x, q.y);
        [branch] if (min(q.x, q.y) > 0.0) d1 = pow(pow(abs(q.x), n) + pow(abs(q.y), n), 1.0 / n);      // only the corners need the expensive curve
        return d1 - R;
    }
    float2 d = abs(p) - b + r;
    return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - r;
}

// Speech bubble: the capsule and a small rounded wedge flow into each other. Proportions from the name labels in the Dock of macOS.
float BubbleSd(float2 p, float2 b, float r)
{
    float  T = max(uJ.y, 0.01), B = T * 1.12, tip = T * 0.16, len = sqrt(T * T + B * B);
    float  body = sdRoundRect(p, b, r);
    float2 q = float2(abs(p.x - uJ.x), p.y * uJ.z - (b.y + T - tip));       // from the middle of the rounded tip
    float  side = dot(q, float2(T, B) / len), along = dot(q, float2(B, -T) / len);
    float  wedge = max((along < 0.0 ? length(q) : side) - tip, b.y - 3.0 - p.y * uJ.z);
    float  k = T * 0.55, h = max(k - abs(body - wedge), 0.0) / k;
    return min(body, wedge) - h * h * k * 0.25;
}

// ---- the layers of "Dock Background" / "Menu Background", in the same order and with the same blend modes ----
float  Lum(float3 c) { return dot(c, float3(0.3, 0.59, 0.11)); }
float3 SetLum(float3 c, float l)                            // blend mode "Luminosity"
{
    c += l - Lum(c);
    float n = min(c.r, min(c.g, c.b)), x = max(c.r, max(c.g, c.b));
    if (n < 0.0) c = l + (c - l) * l / max(l - n, 1e-4);
    if (x > 1.0) c = l + (c - l) * (1.0 - l) / max(x - l, 1e-4);
    return c;
}
float Cdf(float z) { float t = 1.0 / (1.0 + 0.2316419 * abs(z)); float q = 0.3989423 * exp(-0.5 * z * z) * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0.0 ? 1.0 - q : q; }
float Inner(float2 p, float2 h, float r, float2 off, float spread, float blur)      // inner shadow: how much of it lies on p
{
    float2 b = h - spread; return Cdf(sdRoundRect(p - off, b, max(r - spread, 0.0)) / max(blur * 0.5, 0.05));
}
float DockDay() { return uK.x < 1.5 ? saturate((uK.x - 1.0) / 0.3) : 0.0; }          // 0 dark, 1 light
float LabelDay() { return saturate((uK.x - 9.0) / 0.3); }
float3 LabelFill(float3 c)                                  // light mode: white tint, measured on a real Mac (keeps the colour behind it); dark mode: like the dock
{
    return lerp(max(lerp(c, SetLum(c, 0.24), 0.62), 0.08), saturate(c + 0.51 * (1.0 - Lum(c))), LabelDay());
}
float LabelLine(float2 p, float2 h, float r, float y, float grow, float blur) { return Cdf((BubbleSd(p - float2(0.0, y), h, r) - grow) / (blur * 0.5)); }
float LabelInner(float2 p, float2 h, float r)               // the dock's highlights, thinner, following the bubble and its tail
{
    float d = LabelDay();
    return lerp(0.34, 0.40, d) * LabelLine(p, h, r, -1.6, 1.6, 1.1) + lerp(0.26, 0.24, d) * LabelLine(p, h, r, 1.6, 1.6, 1.1) + lerp(0.10, 0.12, d) * LabelLine(p, h, r, 0.0, -0.5, 1.0)
         + 0.05 * (LabelLine(p, h, r, -6.0, 6.0, 6.0) + LabelLine(p, h, r, 6.0, 6.0, 6.0));
}
float3 KitFill(float3 c)
{
    if (uK.x > 8.5) return LabelFill(c);
    if (uK.x < 1.5)
    {
        float l0 = Lum(c); float3 day = saturate(l0 * 0.726 + 0.160 + (c - l0) * 1.25);      // light mode, measured on a real Mac: lifts dark backgrounds, hardly touches light ones
        c = lerp(c, SetLum(c, 0.271), 0.5);                 // luminosity 50 %
        c = lerp(c, max(c + 0.102 - 1.0, 0.0), 0.1);        // linear burn 10 %
        return lerp(max(c, 0.08), day, DockDay());          // lighten 8 %
    }
    if (uK.x > 6.5) return lerp(c, float3(0.27, 0.27, 0.285), 0.62);       // buttons: tinted glass over the window's own content
    if (uK.x > 5.5) return lerp(c, float3(1.0, 1.0, 1.0), 0.72) - 0.018;
    if (uK.x > 2.5)                                         // windows: nearly solid, with a hint of the colours behind them
    {
        float l = uK.x < 3.5 ? 0.226 : 0.99;
        return lerp(c, lerp(float3(l, l, l), SetLum(c, l), uK.x < 3.5 ? 0.30 : 0.5), uK.x < 3.5 ? 0.95 : 0.992);
    }
    float3 o = float3(c.r < 0.5 ? 2.0 * c.r : 1.0, c.g < 0.5 ? 2.0 * c.g : 1.0, c.b < 0.5 ? 2.0 * c.b : 1.0);
    c = lerp(c, o, 0.2);                                    // overlay, white 20 %
    return lerp(c, SetLum(c, 0.25), 0.8);                   // luminosity 80 %
}
float3 KitInner(float2 p, float2 h, float r)                // all of them are "linear dodge" = added
{
    float k = uK.y;
    if (uK.x < 1.5 || uK.x > 7.5)                           // dock; 8 = only the dock's inner shadows, the glass keeps its own fill and shadow
        return 0.086 * (Inner(p, h, r, float2(0.0, -16.0 * k), -16.0 * k, 16.0 * k) + Inner(p, h, r, float2(0.0, 16.0 * k), -16.0 * k, 16.0 * k))
             + lerp(0.502, 0.86, DockDay()) * (Inner(p, h, r, float2(0.0, -2.5), -2.5, 1.5) + Inner(p, h, r, float2(0.0, 2.5), -2.5, 1.5));
    if (uK.x > 6.5)
        return 0.40 * (Inner(p, h, r, float2(0.0, -2.0), -2.0, 1.4) + Inner(p, h, r, float2(0.0, 2.0), -2.0, 1.4)) + 0.10 * (Inner(p, h, r, float2(0.0, -9.0), -9.0, 9.0) + Inner(p, h, r, float2(0.0, 9.0), -9.0, 9.0)) + 0.10 * Inner(p, h, r, float2(0.0, 0.0), 0.5, 0.6);
    if (uK.x > 5.5)                                         // grey hairline, bright lip at the top and bottom, faint shade inside
        return -0.115 * Inner(p, h, r, float2(0.0, 0.0), 0.4, 0.7) + 0.085 * (Inner(p, h, r, float2(0.0, -2.2), -2.2, 1.6) + Inner(p, h, r, float2(0.0, 2.2), -2.2, 1.6)) - 0.022 * (Inner(p, h, r, float2(0.0, -10.0), -10.0, 10.0) + Inner(p, h, r, float2(0.0, 10.0), -10.0, 10.0));
    if (uK.x > 3.5) return -0.045 * exp(sdRoundRect(p, h, r) / 7.0) - 0.05 * Inner(p, h, r, float2(0.0, 0.0), 0.5, 0.5) + 0.04 * Inner(p, h, r, float2(0.0, 2.5), -2.5, 1.5);
    if (uK.x > 2.5)                                         // thin line all around, much brighter at the top and bottom, faint wide glows
        return 0.23 * Inner(p, h, r, float2(0.0, 0.0), 0.5, 0.5) + 0.72 * (Inner(p, h, r, float2(0.0, -2.5), -2.5, 1.5) + Inner(p, h, r, float2(0.0, 2.5), -2.5, 1.5))
             + 0.035 * (Inner(p, h, r, float2(0.0, -16.0), -16.0, 16.0) + Inner(p, h, r, float2(0.0, 16.0), -16.0, 16.0)) + 0.03 * Inner(p, h, r, float2(16.0, 0.0), -16.0, 18.0);
    return 0.25 * Inner(p, h, r, float2(0.0, 0.0), 0.5, 0.5)
         + 0.051 * (Inner(p, h, r, float2(0.0, -40.0), -40.0, 10.0) + Inner(p, h, r, float2(0.0, 40.0), -40.0, 10.0));
}
float KitShadow(float2 p, float2 h, float r, float sd, float dpr)     // what darkens the outside
{
    float line0 = saturate(0.5 - (sd - 0.5) * dpr);         // half a pixel wide "linear burn" outline
    if (uK.x < 1.5) return 0.25 * line0;
    if (uK.x > 5.5) return (uK.x > 6.5 ? 0.30 : 0.085) * Cdf(-sdRoundRect(p - float2(0.0, 2.0), h, r) / 4.5) + (uK.x > 6.5 ? 0.25 : 0.03) * line0;
    float side = max(saturate(0.5 - sdRoundRect(p - float2(1.25, 0.0), h - 0.75, r) * dpr), saturate(0.5 - sdRoundRect(p + float2(1.25, 0.0), h - 0.75, r) * dpr));
    float wide = 0.45 * Cdf(-sdRoundRect(p - float2(0.0, 8.0), h, r) / 24.0);
    return 1.0 - (1.0 - wide) * (1.0 - 0.45 * line0) * (1.0 - 0.35 * side);
}

// Text shape. p and the result are in css px.
float2 TextSd(float2 p, float2 halfSize)
{
    float2 q = clamp(p, -halfSize, halfSize);
    return gSdf.SampleLevel(gLinear, q / (2.0 * halfSize) + 0.5, 0) * SDF_RANGE * uJ.x + length(p - q);
}

float TextGlow(float2 p, float2 h, float y, float grow, float blur) { return Cdf((TextSd(p - float2(0.0, y), h).x - grow) / max(blur * 0.5, 0.05)); }
float3 TextInner(float2 p, float2 h)                        // the dock's inner shadows, following the digits
{
    float k = uK.y;
    float v = 0.62 * (TextGlow(p, h, -2.5 * k, 2.5 * k, 1.5 * k) + TextGlow(p, h, 2.5 * k, 2.5 * k, 1.5 * k))      // bright lines on upper and lower edges
            + 0.20 * (TextGlow(p, h, -9.0 * k, 9.0 * k, 9.0 * k) + TextGlow(p, h, 9.0 * k, 9.0 * k, 9.0 * k))       // soft light reaching into the strokes
            + 0.16 * TextGlow(p, h, 0.0, -0.5, 1.0);                                                               // thin line all around
    return float3(v, v, v);
}

float ShapeSd(float2 p, float2 halfSize, float r)
{
    if (uI.x > 2.5) return BubbleSd(p, halfSize, r);
    if (uI.x > 1.5) return TextSd(p, halfSize).x;
    return sdRoundRect(p, halfSize, r);
}

float noise(float2 co)
{
    return frac(sin(dot(co, float2(12.9898, 78.233))) * 43758.5453);
}

// Switch thumb. The pill is a lens that MINIFIES what is under it (you see a smaller copy of the track, with its
// surroundings pulled in above and below); the outermost rim bends the other way and picks the track colour up again.
// White fades in on top while the thumb lands, together with a blur.
float3 ThumbGlass(float2 px, float2 p, float2 halfSize, float d_edge, float dpr)
{
    float  white = saturate(uI.y);
    float  hr    = halfSize.y;
    float  L     = max(halfSize.x - hr, 0.0);
    float2 v     = float2(p.x - clamp(p.x, -L, L), p.y);       // vector from the pill's spine: smooth, no seams
    float2 n     = v / max(length(v), 0.001);

    float  rimW   = max(uD.y * 0.034, 0.02);                    // edge-thickness slider: 5 -> 0.17 of the radius
    float  rim    = 1.0 - smoothstep(0.0, rimW, d_edge / hr);
    float  r2     = dot(v, v) / (hr * hr);
    float  bend   = uI.w * (0.35 + 1.0 * r2);                   // curved lens: calm centre, strong towards the edge
    float2 offset = v * lerp(bend, -uH.w, rim * rim);

    float2 inv  = 1.0 / uC.xy;
    float2 lo   = 0.5 * inv, hi = 1.0 - lo;
    float2 base = (uB.zw + px) * inv;
    float2 o    = offset * dpr * inv;
    float  ca   = uD.z * 8.0;

    float3 c = float3(0.0, 0.0, 0.0);
    int N = uI.z < 0.02 ? 1 : uK.w > 0.5 ? 10 : 24;
    [loop]
    for (int k = 0; k < N; ++k)
    {
        float  a = k * 2.39996323;                              // golden-angle disc
        float2 b = float2(cos(a), sin(a)) * sqrt((k + 0.5) / N) * uI.z * dpr * inv;
        c.r += gDesktop.SampleLevel(gLinear, clamp(base + b + o * (1.0 + ca), lo, hi), 0).r;
        c.g += gDesktop.SampleLevel(gLinear, clamp(base + b + o,              lo, hi), 0).g;
        c.b += gDesktop.SampleLevel(gLinear, clamp(base + b + o * (1.0 - ca), lo, hi), 0).b;
    }
    c /= N;

    c  = lerp(c, uF.rgb, uD.w * 0.7);
    c *= 1.0 - 0.14 * exp(-d_edge / 1.8);
    c += (noise(px + float2(uC.w * 12.0, 0.0)) - 0.5) * uE.x;

    // thin specular line, split into colours whose order flips across the thumb
    float2 light = normalize(float2(-0.6, -0.8));
    float  s     = dot(n, normalize(float2(1.0, -0.7)));
    float3 pos   = 0.8 + float3(-0.45, 0.0, 0.45) * s;
    float3 q     = (d_edge - pos) / 0.6;
    float3 line3 = exp(-q * q);
    c += line3 * uJ.x * (0.3 + 0.7 * abs(dot(n, light)));

    return saturate(lerp(saturate(c), float3(1.0, 1.0, 1.0), white));
}

float4 PSMain(VSOut i) : SV_Target
{
    const float  dpr      = uC.z;
    const float  time     = uC.w;
    const float  refractionStrength  = uD.x;
    const float  edgeThickness       = uD.y;
    const float  chromaticAberration = uD.z;
    const float  frostedOpacity      = uD.w;
    const float  grainOpacity        = uE.x;
    const float  cornerRadius        = uE.y;
    const float  shadowOpacity       = uE.z;
    const float  shadowSoftness      = uE.w;
    const float3 glassTint           = uF.rgb;

    // All geometry is in "css px" (device px / dpr) so the numbers keep their
    // meaning at any display scale, exactly like the WebGL version.
    float2 px         = i.pos.xy;                 // window pixel, top-left origin
    float2 pixelCoord = px / dpr;
    float2 center     = uA.zw / dpr;
    float2 halfSize   = uB.xy * 0.5 / dpr;

    float2 p  = pixelCoord - center;
    float  sd = ShapeSd(p, halfSize, cornerRadius);

    // Anti-aliased coverage of the glass shape (1 device px wide transition)
    float cov = saturate(0.5 - sd * dpr);

    // ---- drop shadow (offset: +x right, +y DOWN on screen), only where the glass doesn't cover it ----
    float shadowA = 0.0;
    [branch] if (cov < 1.0)
    {
        if (uK.x > 8.5) shadowA = (0.10 * saturate(0.5 - (sd - 0.5) * dpr) + 0.17 * Cdf(-ShapeSd(p - float2(0.0, 2.0), halfSize, cornerRadius) / 4.0)) * uK.z;
        else if (uK.x > 0.5 && uK.x < 7.5 && (uK.x < 4.5 || uK.x > 5.5)) shadowA = KitShadow(p, halfSize, cornerRadius, sd, dpr) * uK.z;
        else shadowA = shadowOpacity * exp(-max(ShapeSd(p - uH.xy, halfSize, cornerRadius), 0.0) / shadowSoftness);
        shadowA *= smoothstep(0.0, uH.z * dpr, min(min(px.x - uG.x, uG.z - px.x), min(px.y - uG.y, uG.w - px.y)));
    }

    float3 glassRgb = float3(0.0, 0.0, 0.0);

    if (uI.x > 0.5 && uI.x < 1.5)
    {
        if (sd < 1.0 / dpr) glassRgb = ThumbGlass(px, p, halfSize, max(-sd, 0.0), dpr);
    }
    else if (sd < 1.0 / dpr)
    {
        float d_edge = max(-sd, 0.0);

        // Exponential "lens" profile: strongest bend right at the rim
        float  slope    = exp(-d_edge / edgeThickness) / edgeThickness;
        float2 normal2D = float2(0.0, 0.0);

        [branch] if (uI.x > 0.5 || d_edge < 4.0 || slope * refractionStrength * 120.0 * dpr > 0.03)      // further in, nothing bends any more
        {
            // Surface normal from the SDF gradient
            float  eps   = 1.0;
            float  sd_dx = uI.x > 2.5 ? BubbleSd(p + float2(eps, 0.0), halfSize, cornerRadius) : sdRoundRect(p + float2(eps, 0.0), halfSize, cornerRadius);
            float  sd_dy = uI.x > 2.5 ? BubbleSd(p + float2(0.0, eps), halfSize, cornerRadius) : sdRoundRect(p + float2(0.0, eps), halfSize, cornerRadius);
            float2 grad  = float2(sd_dx - sd, sd_dy - sd) / eps;
            float2 n_dir = (length(grad) > 0.001) ? normalize(grad) : float2(0.0, 0.0);

            if (uI.x > 1.5 && uI.x < 2.5)
            {
                // text: wide central difference on the smoothed field; it fades to 0 along the middle of each stroke
                float e = max(uJ.x * 2.5, 0.75);
                grad = float2(TextSd(p + float2(e, 0.0), halfSize).y - TextSd(p - float2(e, 0.0), halfSize).y,
                              TextSd(p + float2(0.0, e), halfSize).y - TextSd(p - float2(0.0, e), halfSize).y) / (2.0 * e);
                n_dir = grad / max(length(grad), 1.0);
            }

            float  borderRim = (d_edge < 4.0) ? (4.0 - d_edge) * 0.12 : 0.0;
            normal2D  = -n_dir * (slope * refractionStrength * 120.0 + borderRim * 25.0 * uH.w);

            // The outermost line is a reflection. It looks at the "spine" of the glass, a rectangle as far inside as the rim can see, instead
            // of straight inwards. Around a corner and along the ends of the long sides every point then looks at the same spot, so what the
            // short side reflects runs on around the corner until it meets the real thing.
            if (uI.x < 0.5 && uH.w > 0.001)
            {
                float  reach = refractionStrength * 120.0 / edgeThickness + 12.0 * uH.w;
                float2 spine = max(halfSize - max(reach, cornerRadius), 0.0);
                float2 to    = clamp(p, -spine, spine) - p;
                float  len   = length(to);
                float  far   = reach >= cornerRadius ? clamp((len + d_edge) / max(reach, 0.01), 1.0, 1.4) : 1.0;
                float  w     = (1.0 - smoothstep(1.2, 3.4, d_edge)) * step(0.5, len);
                float2 aim   = to / max(len, 0.5) * far;
                // deeper in, the same sideways look fades out: the line widens where it nears what it reflects and runs into it in a curve
                float  bend  = slope * refractionStrength * 120.0 + borderRim * 25.0 * uH.w;
                normal2D = lerp(normal2D, aim * bend, exp(-d_edge * d_edge / (2.0 * 7.0 * 7.0)) * step(0.5, len));
                normal2D = lerp(normal2D, aim * reach, w);
            }
            // where a bubble's tail begins, the edges of both parts would bend the picture against each other: calm there
            if (uI.x > 2.5) normal2D *= lerp(0.08, 1.0, smoothstep(uJ.y * 0.9, uJ.y * 2.6, length(p - float2(uJ.x, halfSize.y * uJ.z))));
        }

        // Pixel offset (device px) -> uv offset in the capture texture
        float2 invSize  = 1.0 / uC.xy;
        float2 uvBase   = px * invSize;
        float2 uvOffset = normal2D * dpr * invSize;

        float2 lo = 0.5 * invSize;
        float2 hi = 1.0 - lo;
        float2 uvR = clamp(uvBase + uvOffset * (1.0 + chromaticAberration * 4.0), lo, hi);
        float2 uvG = clamp(uvBase + uvOffset,                                    lo, hi);
        float2 uvB = clamp(uvBase + uvOffset * (1.0 - chromaticAberration * 4.0), lo, hi);

        float3 refracted = float3(0.0, 0.0, 0.0);
        [branch] if ((uI.x < 0.5 || uI.x > 1.5) && uI.z > 0.05)          // open menus: soft backdrop
        {
            // fixed counts and unrolled: the compiler works out every sine and cosine beforehand
            float  lod = max(log2(max(uI.z * dpr * uI.y / 2.2, 1.0)), 0.0);     // mip map does most of the blur, the taps smooth it
            float2 rad = uI.z * dpr * invSize, split = uvOffset * chromaticAberration * 4.0 * uC.xy;
            [branch] if (uK.w > 0.5)                        // performance mode: fewer taps from a smaller copy, all colours at once
            {
                [unroll] for (int k = 0; k < 8; ++k) refracted += gDesktop.SampleLevel(gLinear, clamp(uvG + float2(cos(k * 2.39996323), sin(k * 2.39996323)) * sqrt((k + 0.5) / 8.0) * rad, lo, hi), lod + 0.5).rgb;
                refracted /= 8.0;
            }
            else if (dot(split, split) < 0.0225)            // away from the edges the colours don't split: one look per tap instead of three
            {
                [unroll] for (int k = 0; k < 20; ++k) refracted += gDesktop.SampleLevel(gLinear, clamp(uvG + float2(cos(k * 2.39996323), sin(k * 2.39996323)) * sqrt((k + 0.5) / 20.0) * rad, lo, hi), lod).rgb;
                refracted /= 20.0;
            }
            else
            {
                [unroll] for (int k = 0; k < 20; ++k)
                {
                    float2 b = float2(cos(k * 2.39996323), sin(k * 2.39996323)) * sqrt((k + 0.5) / 20.0) * rad;
                    refracted.r += gDesktop.SampleLevel(gLinear, clamp(uvR + b, lo, hi), lod).r;
                    refracted.g += gDesktop.SampleLevel(gLinear, clamp(uvG + b, lo, hi), lod).g;
                    refracted.b += gDesktop.SampleLevel(gLinear, clamp(uvB + b, lo, hi), lod).b;
                }
                refracted /= 20.0;
            }
        }
        else refracted = float3(gDesktop.SampleLevel(gLinear, uvR, 0).r, gDesktop.SampleLevel(gLinear, uvG, 0).g, gDesktop.SampleLevel(gLinear, uvB, 0).b);

        if (uK.x > 8.5 || (uK.x > 0.5 && uK.x < 7.5 && (uK.x < 4.5 || uK.x > 5.5))) refracted = lerp(refracted, KitFill(refracted), uK.z);
        float3 g = lerp(refracted, glassTint, frostedOpacity);
        if (uK.x > 4.5 && uK.x < 5.5) g += TextInner(p, halfSize) * uK.z;
        else if (uK.x > 8.5) g += LabelInner(p, halfSize, cornerRadius) * uK.z;
        else if (uK.x > 0.5) g += KitInner(p, halfSize, cornerRadius) * uK.z;

        // press light: white radial gradient, "Overlay" blend (dark stays dark, colours get vivid, brights go white),
        // plus a little plain light so it also reads on very dark backgrounds
        if (uI.x < 0.5 && uJ.x > 0.001)
        {
            float  q  = saturate(length(p - uJ.yz) / max(uJ.w, 1.0));
            float  a  = uJ.x * (1.0 - smoothstep(0.0, 1.0, q));
            float3 ov = saturate(2.0 * g);                      // overlay with pure white
            g = lerp(g, ov, 0.55 * a) + 0.08 * a;
        }

        float grain = (noise(px + float2(time * 12.0, 0.0)) - 0.5) * grainOpacity;
        g += grain;

        float hairlineEdge = 1.0 - smoothstep(0.0, 1.5, abs(sd));
        if (uK.x < 0.5) g += 0.25 * hairlineEdge; else if (uK.x > 7.5) g += 0.25 * hairlineEdge * (1.0 - saturate(uK.z));

        glassRgb = saturate(g);
    }

    // Premultiplied "over": glass on top of shadow
    float4 glass  = float4(glassRgb, 1.0) * cov;
    float4 shadow = float4(0.0, 0.0, 0.0, shadowA);
    return (glass + shadow * (1.0 - cov)) * uF.w;
}

// ---- rounded corners and lit edges on other programs' windows, used by the app only ----
// uA.zw centre, uB.xy size, uE.y radius (all px), uI = which corners are cut (tl tr br bl), uH.w = strength of the edge light, uH.x = sample further out while moving
cbuffer Frame : register(b1) { float4 fN; float4 fOver[16]; };
float4 PSFrame(VSOut i) : SV_Target
{
    float2 px = i.pos.xy + uG.xy;             // uG.xy: the dragged window's outline has a surface of its own that starts at the window
    if (px.x < 0 || px.y < 0 || px.x > uA.x || px.y > uA.y) return 0;
    [loop] for (int k = 0; k < (int)fN.x; ++k) if (px.x > fOver[k].x && px.y > fOver[k].y && px.x < fOver[k].z && px.y < fOver[k].w) return 0;      // a window in front
    float2 b = uB.xy * 0.5, p = px - uA.zw, s = p < 0 ? -1.0 : 1.0, q = b - abs(p); float r = uE.y, dpr = max(uC.z, 0.5);
    if (min(q.x, q.y) < 0) return 0;
    float on = p.x < 0 ? (p.y < 0 ? uI.x : uI.w) : (p.y < 0 ? uI.y : uI.z);
    float sd = on > 0.5 ? sdRoundRect(p, b, r) : -min(q.x, q.y);
    if (sd < -2.0 * dpr && min(q.x, q.y) > 1.0) return 0;
    float cut = on > 0.5 ? saturate(sd + 0.5) : 0;
    // the tip shows what is right outside the nearer edge, mirrored: background and the window's own shadow continue
    float2 e = uA.zw + s * b, o1 = float2(p.x < 0 ? uJ.x : uJ.z, p.y < 0 ? uJ.y : uJ.w), mx = float2(e.x + s.x * (q.x + 1.0 + uH.x), px.y) + o1, my = float2(px.x, e.y + s.y * (q.y + 1.0 + uH.x)) + o1;      // uJ: where the window was in the captured picture
    float3 back = lerp(gDesktop.SampleLevel(gLinear, my / uA.xy, 0).rgb, gDesktop.SampleLevel(gLinear, mx / uA.xy, 0).rgb, saturate(q.y / max(q.x + q.y, 0.01)));
    // the same single line as around Finder and System Settings: white 20 % on dark, black 10 % on light. Windows' own grey border
    // under it is replaced by the colour just inside the window.
    float2 inn = px + s * max(2.0 - q, 0.0) * -1.0 + o1; float3 body = gDesktop.SampleLevel(gLinear, inn / uA.xy, 0).rgb;
    float own = (min(q.x, q.y) < 1.0 ? 1.0 : 0.0) * saturate(uH.w * 4.0), light = smoothstep(0.35, 0.65, dot(body, float3(0.299, 0.587, 0.114)));
    float a = saturate(1.0 - abs(-sd - 0.5 * dpr) + 0.5 * (dpr - 1.0)) * saturate(lerp(0.20, 0.10, light) * uH.w);
    float4 o = float4(body, 1) * own; o = float4((1 - light).xxx, 1) * a + o * (1 - a); o *= 1 - cut; o += float4(back, 1) * cut;
    return o * uF.w;
}
