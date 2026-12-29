// The same glass shader the app uses (glass.hlsl, PSMain), translated to WebGL 2 by web_shader.py with glslang and SPIRV-Cross.
window.GLASS_GLSL = `#version 300 es
precision highp float;
precision highp int;

struct VSOut
{
    highp vec4 pos;
};

layout(std140) uniform Flow
{
    highp vec4 vN;
    highp vec4 vA[12];
    highp vec4 vB[12];
} _272;

layout(std140) uniform Params
{
    highp vec4 uA;
    highp vec4 uB;
    highp vec4 uC;
    highp vec4 uD;
    highp vec4 uE;
    highp vec4 uF;
    highp vec4 uG;
    highp vec4 uH;
    highp vec4 uI;
    highp vec4 uJ;
    highp vec4 uK;
} _462;


uniform highp sampler2D gSdf;
uniform highp sampler2D gDesktop;

layout(location = 0) out highp vec4 _entryPointOutput;
highp float gMelt;

highp float sdRoundRect(highp vec2 p, highp vec2 b, highp float r)
{
    highp float k = clamp(((min(b.x, b.y) / max(r, 0.00999999977648258209228515625)) - 1.0) / 0.4000000059604644775390625, 0.0, 1.0);
    if ((k > 0.001000000047497451305389404296875) && (r > 0.5))
    {
        highp float R = r * (1.0 + (0.4000000059604644775390625 * k));
        highp float n = 2.0 + (0.959999978542327880859375 * k);
        highp vec2 q = (abs(p) - b) + vec2(R);
        highp float d1 = max(q.x, q.y);
        if (min(q.x, q.y) > 0.0)
        {
            d1 = pow(pow(abs(q.x), n) + pow(abs(q.y), n), 1.0 / n);
        }
        return d1 - R;
    }
    highp vec2 d = (abs(p) - b) + vec2(r);
    return (min(max(d.x, d.y), 0.0) + length(max(d, vec2(0.0)))) - r;
}

highp float BubbleSd(inout highp vec2 p, inout highp vec2 b, highp float r)
{
    if (_462.uJ.y < 0.0)
    {
        highp vec2 param = p;
        highp vec2 param_1 = b;
        highp float param_2 = r;
        return sdRoundRect(param, param_1, param_2);
    }
    highp float up = _462.uJ.z;
    if (abs(up) > 1.5)
    {
        p = p.yx;
        b = b.yx;
        up *= 0.5;
    }
    highp float T = max(_462.uJ.y, 0.00999999977648258209228515625);
    highp float B = T * 1.12000000476837158203125;
    highp float tip = T * 0.1599999964237213134765625;
    highp float len = sqrt((T * T) + (B * B));
    highp vec2 param_3 = p;
    highp vec2 param_4 = b;
    highp float param_5 = r;
    highp float body = sdRoundRect(param_3, param_4, param_5);
    highp vec2 q = vec2(abs(p.x - _462.uJ.x), (p.y * up) - ((b.y + T) - tip));
    highp float side = dot(q, vec2(T, B) / vec2(len));
    highp float along = dot(q, vec2(B, -T) / vec2(len));
    highp float wedge = max(((along < 0.0) ? length(q) : side) - tip, (b.y - 3.0) - (p.y * up));
    highp float k = T * 0.550000011920928955078125;
    highp float h = max(k - abs(body - wedge), 0.0) / k;
    return min(body, wedge) - (((h * h) * k) * 0.25);
}

highp vec2 TextSd(highp vec2 p, highp vec2 halfSize)
{
    highp vec2 q = clamp(p, -halfSize, halfSize);
    return ((vec2(textureLod(gSdf, (q / (halfSize * 2.0)) + vec2(0.5), 0.0).xy) * 512.0) * _462.uJ.x) + vec2(length(p - q));
}

highp float FlowSd(highp vec2 p, highp vec2 h, highp float r)
{
    highp vec2 param = p;
    highp vec2 param_1 = h;
    highp float param_2 = r;
    highp float d0 = sdRoundRect(param, param_1, param_2);
    if (_272.vN.x > 0.5)
    {
        highp float m = d0;
        highp float k = max(_272.vN.y, 0.0500000007450580596923828125);
        int n = min(int(_272.vN.x), 12);
        int i = 0;
        highp float d[12];
        for (; i < n; i++)
        {
            highp vec2 param_3 = p - _272.vA[i].xy;
            highp vec2 param_4 = _272.vA[i].zw;
            highp float param_5 = _272.vB[i].x;
            d[i] = sdRoundRect(param_3, param_4, param_5);
            m = min(m, d[i]);
        }
        highp float s = exp((m - d0) / k);
        i = 0;
        for (; i < n; i++)
        {
            s += exp((m - d[i]) / k);
        }
        d0 = m - (k * log(s));
    }
    return d0;
}

highp float ShapeSd(highp vec2 p, highp vec2 halfSize, highp float r)
{
    if (_462.uI.x > 2.5)
    {
        highp vec2 param = p;
        highp vec2 param_1 = halfSize;
        highp float param_2 = r;
        highp float _1970 = BubbleSd(param, param_1, param_2);
        return _1970;
    }
    if (_462.uI.x > 1.5)
    {
        highp vec2 param_3 = p;
        highp vec2 param_4 = halfSize;
        return TextSd(param_3, param_4).x;
    }
    highp vec2 param_5 = p;
    highp vec2 param_6 = halfSize;
    highp float param_7 = r;
    return FlowSd(param_5, param_6, param_7);
}

highp vec2 FlowOwn(highp vec2 p, highp vec2 h, highp float r)
{
    highp vec2 param = p;
    highp vec2 param_1 = h;
    highp float param_2 = r;
    highp float d0 = sdRoundRect(param, param_1, param_2);
    highp float m = d0;
    highp float own = 1.0;
    highp float k = max(_272.vN.y * 1.5, 1.0);
    int n = min(int(_272.vN.x), 12);
    int i = 0;
    highp float d[12];
    for (; i < n; i++)
    {
        highp vec2 param_3 = p - _272.vA[i].xy;
        highp vec2 param_4 = _272.vA[i].zw;
        highp float param_5 = _272.vB[i].x;
        d[i] = sdRoundRect(param_3, param_4, param_5);
        m = min(m, d[i]);
        if ((d[i] < d0) || ((d[i] == d0) && (_272.vB[i].z < _272.vN.z)))
        {
            own = 0.0;
        }
    }
    highp float w = exp((m - d0) / k);
    highp float a = w * _462.uF.w;
    i = 0;
    for (; i < n; i++)
    {
        highp float q = exp((m - d[i]) / k);
        w += q;
        a += (q * _272.vB[i].y);
    }
    return vec2(own, a / w);
}

highp float Cdf(highp float z)
{
    highp float t = 1.0 / (1.0 + (0.23164190351963043212890625 * abs(z)));
    highp float q = ((0.398942291736602783203125 * exp(((-0.5) * z) * z)) * t) * (0.3193815052509307861328125 + (t * ((-0.3565638065338134765625) + (t * (1.78147804737091064453125 + (t * ((-1.82125604152679443359375) + (t * 1.33027398586273193359375))))))));
    return (z > 0.0) ? (1.0 - q) : q;
}

highp float MenuDay()
{
    return ((_462.uK.x > 1.5) && (_462.uK.x < 2.5)) ? clamp((_462.uK.x - 2.0) / 0.300000011920928955078125, 0.0, 1.0) : 0.0;
}

highp float KitShadow(highp vec2 p, highp vec2 h, highp float r, highp float sd, highp float dpr)
{
    highp float line0 = clamp(0.5 - ((sd - 0.5) * dpr), 0.0, 1.0);
    if (_462.uK.x < 1.5)
    {
        return 0.25 * line0;
    }
    if (_462.uK.x > 5.5)
    {
        highp vec2 param = p - vec2(0.0, 2.0);
        highp vec2 param_1 = h;
        highp float param_2 = r;
        highp float param_3 = (-sdRoundRect(param, param_1, param_2)) / 4.5;
        return (((_462.uK.x > 6.5) ? 0.300000011920928955078125 : 0.085000000894069671630859375) * Cdf(param_3)) + (((_462.uK.x > 6.5) ? 0.25 : 0.02999999932944774627685546875) * line0);
    }
    highp vec2 param_4 = p - vec2(1.25, 0.0);
    highp vec2 param_5 = h - vec2(0.75);
    highp float param_6 = r;
    highp vec2 param_7 = p + vec2(1.25, 0.0);
    highp vec2 param_8 = h - vec2(0.75);
    highp float param_9 = r;
    highp float side = max(clamp(0.5 - (sdRoundRect(param_4, param_5, param_6) * dpr), 0.0, 1.0), clamp(0.5 - (sdRoundRect(param_7, param_8, param_9) * dpr), 0.0, 1.0));
    highp float md = 1.0 - (0.449999988079071044921875 * MenuDay());
    highp vec2 param_10 = p - vec2(0.0, 8.0);
    highp vec2 param_11 = h;
    highp float param_12 = r;
    highp float param_13 = (-sdRoundRect(param_10, param_11, param_12)) / 24.0;
    highp float wide = (0.449999988079071044921875 * md) * Cdf(param_13);
    return 1.0 - (((1.0 - wide) * (1.0 - ((0.449999988079071044921875 * md) * line0))) * (1.0 - ((0.3499999940395355224609375 * md) * side)));
}

highp float _noise(highp vec2 co)
{
    return fract(sin(dot(co, vec2(12.98980045318603515625, 78.233001708984375))) * 43758.546875);
}

highp vec3 ThumbGlass(highp vec2 px, highp vec2 p, highp vec2 halfSize, highp float d_edge, highp float dpr)
{
    highp float white = clamp(_462.uI.y, 0.0, 1.0);
    highp float hr = halfSize.y;
    highp float L = max(halfSize.x - hr, 0.0);
    highp vec2 v = vec2(p.x - clamp(p.x, -L, L), p.y);
    highp vec2 n = v / vec2(max(length(v), 0.001000000047497451305389404296875));
    highp float rimW = max(_462.uD.y * 0.034000001847743988037109375, 0.0199999995529651641845703125);
    highp float rim = 1.0 - smoothstep(0.0, rimW, d_edge / hr);
    highp float r2 = dot(v, v) / (hr * hr);
    highp float bend = _462.uI.w * (0.3499999940395355224609375 + (1.0 * r2));
    highp vec2 offset = v * mix(bend, -_462.uH.w, rim * rim);
    highp vec2 inv = vec2(1.0) / _462.uC.xy;
    highp vec2 lo = inv * 0.5;
    highp vec2 hi = vec2(1.0) - lo;
    highp vec2 base = (_462.uB.zw + px) * inv;
    highp vec2 o = (offset * dpr) * inv;
    highp float ca = _462.uD.z * 8.0;
    highp vec3 c = vec3(0.0);
    int N = (_462.uI.z < 0.0199999995529651641845703125) ? 1 : ((_462.uK.w > 0.5) ? 10 : 24);
    for (int k = 0; k < N; k++)
    {
        highp float a = float(k) * 2.3999631404876708984375;
        highp vec2 b = (((vec2(cos(a), sin(a)) * sqrt((float(k) + 0.5) / float(N))) * _462.uI.z) * dpr) * inv;
        c.x += textureLod(gDesktop, clamp((base + b) + (o * (1.0 + ca)), lo, hi), 0.0).x;
        c.y += textureLod(gDesktop, clamp((base + b) + o, lo, hi), 0.0).y;
        c.z += textureLod(gDesktop, clamp((base + b) + (o * (1.0 - ca)), lo, hi), 0.0).z;
    }
    c /= vec3(float(N));
    c = mix(c, _462.uF.xyz, vec3(_462.uD.w * 0.699999988079071044921875));
    c *= (1.0 - (0.14000000059604644775390625 * exp((-d_edge) / 1.7999999523162841796875)));
    highp vec2 param = px + vec2(_462.uC.w * 12.0, 0.0);
    c += vec3((_noise(param) - 0.5) * _462.uE.x);
    highp vec2 light = vec2(-0.60000002384185791015625, -0.800000011920928955078125);
    highp float s = dot(n, vec2(0.819231927394866943359375, -0.57346236705780029296875));
    highp vec3 pos = vec3(0.800000011920928955078125) + (vec3(-0.449999988079071044921875, 0.0, 0.449999988079071044921875) * s);
    highp vec3 q = (vec3(d_edge) - pos) / vec3(0.60000002384185791015625);
    highp vec3 line3 = exp((-q) * q);
    c += ((line3 * _462.uJ.x) * (0.300000011920928955078125 + (0.699999988079071044921875 * abs(dot(n, light)))));
    return clamp(mix(clamp(c, vec3(0.0), vec3(1.0)), vec3(1.0), vec3(white)), vec3(0.0), vec3(1.0));
}

highp vec2 TailAt(highp vec2 b)
{
    highp vec2 _517 = vec2(b.x * sign(_462.uJ.z), _462.uJ.x);
    highp vec2 _525 = vec2(_462.uJ.x, b.y * _462.uJ.z);
    bvec2 _527 = bvec2(abs(_462.uJ.z) > 1.5);
    return vec2(_527.x ? _517.x : _525.x, _527.y ? _517.y : _525.y);
}

highp float Lum(highp vec3 c)
{
    return dot(c, vec3(0.300000011920928955078125, 0.589999973773956298828125, 0.10999999940395355224609375));
}

highp vec3 SetLum(inout highp vec3 c, highp float l)
{
    highp vec3 param = c;
    c += vec3(l - Lum(param));
    highp float n = min(c.x, min(c.y, c.z));
    highp float x = max(c.x, max(c.y, c.z));
    if (n < 0.0)
    {
        c = vec3(l) + (((c - vec3(l)) * l) / vec3(max(l - n, 9.9999997473787516355514526367188e-05)));
    }
    if (x > 1.0)
    {
        c = vec3(l) + (((c - vec3(l)) * (1.0 - l)) / vec3(max(x - l, 9.9999997473787516355514526367188e-05)));
    }
    return c;
}

highp float LabelDay()
{
    return clamp((_462.uK.x - 9.0) / 0.300000011920928955078125, 0.0, 1.0);
}

highp vec3 LabelFill(highp vec3 c)
{
    highp vec3 param = c;
    highp float param_1 = 0.23999999463558197021484375;
    highp vec3 _896 = SetLum(param, param_1);
    highp vec3 param_2 = c;
    return mix(max(mix(c, _896, vec3(0.62000000476837158203125)), vec3(0.07999999821186065673828125)), clamp(c + vec3(0.5099999904632568359375 * (1.0 - Lum(param_2))), vec3(0.0), vec3(1.0)), vec3(LabelDay()));
}

highp vec3 PanelFill(highp vec3 c)
{
    highp vec3 param = c;
    highp float l = Lum(param);
    return clamp(vec3((l * 0.2700000107288360595703125) + 0.689999997615814208984375) + ((c - vec3(l)) * 0.64999997615814208984375), vec3(0.0), vec3(1.0));
}

highp float DockDay()
{
    return (_462.uK.x < 1.5) ? clamp((_462.uK.x - 1.0) / 0.300000011920928955078125, 0.0, 1.0) : (((_462.uK.x > 7.5) && (_462.uK.x < 8.5)) ? clamp((_462.uK.x - 8.0) / 0.300000011920928955078125, 0.0, 1.0) : 0.0);
}

highp vec3 KitFill(inout highp vec3 c)
{
    if (_462.uK.x > 8.5)
    {
        highp vec3 param = c;
        return LabelFill(param);
    }
    if (_462.uK.x > 7.5)
    {
        highp vec3 param_1 = c;
        return mix(c, PanelFill(param_1), vec3(DockDay()));
    }
    if (_462.uK.x < 1.5)
    {
        highp vec3 param_2 = c;
        highp float l0 = Lum(param_2);
        highp vec3 day = clamp(vec3((l0 * 0.726000010967254638671875) + 0.1599999964237213134765625) + ((c - vec3(l0)) * 1.25), vec3(0.0), vec3(1.0));
        highp vec3 param_3 = c;
        highp float param_4 = 0.2709999978542327880859375;
        highp vec3 _1068 = SetLum(param_3, param_4);
        c = mix(c, _1068, vec3(0.5));
        c = mix(c, max((c + vec3(0.1019999980926513671875)) - vec3(1.0), vec3(0.0)), vec3(0.100000001490116119384765625));
        return mix(max(c, vec3(0.07999999821186065673828125)), day, vec3(DockDay()));
    }
    if (_462.uK.x > 6.5)
    {
        return mix(c, vec3(0.2700000107288360595703125, 0.2700000107288360595703125, 0.2849999964237213134765625), vec3(0.62000000476837158203125));
    }
    if (_462.uK.x > 5.5)
    {
        return mix(c, vec3(1.0), vec3(0.7200000286102294921875)) - vec3(0.017999999225139617919921875);
    }
    if (_462.uK.x > 2.5)
    {
        highp float l = (_462.uK.x < 3.5) ? 0.22599999606609344482421875 : 0.9900000095367431640625;
        highp vec3 param_5 = c;
        highp float param_6 = l;
        highp vec3 _1136 = SetLum(param_5, param_6);
        return mix(c, mix(vec3(l), _1136, vec3((_462.uK.x < 3.5) ? 0.300000011920928955078125 : 0.5)), vec3((_462.uK.x < 3.5) ? 0.949999988079071044921875 : 0.99199998378753662109375));
    }
    highp vec3 o = vec3((c.x < 0.5) ? (2.0 * c.x) : 1.0, (c.y < 0.5) ? (2.0 * c.y) : 1.0, (c.z < 0.5) ? (2.0 * c.z) : 1.0);
    highp vec3 param_7 = c;
    highp vec3 day_1 = PanelFill(param_7);
    c = mix(c, o, vec3(0.20000000298023223876953125));
    highp vec3 param_8 = c;
    highp float param_9 = 0.25;
    highp vec3 _1188 = SetLum(param_8, param_9);
    return mix(mix(c, _1188, vec3(0.800000011920928955078125)), day_1, vec3(MenuDay()));
}

highp float TextGlow(highp vec2 p, highp vec2 h, highp float y, highp float grow, highp float blur)
{
    highp vec2 param = p - vec2(0.0, y);
    highp vec2 param_1 = h;
    highp float param_2 = (TextSd(param, param_1).x - grow) / max(blur * 0.5, 0.0500000007450580596923828125);
    return Cdf(param_2);
}

highp vec3 TextInner(highp vec2 p, highp vec2 h)
{
    highp float k = _462.uK.y;
    highp vec2 param = p;
    highp vec2 param_1 = h;
    highp float param_2 = (-2.5) * k;
    highp float param_3 = 2.5 * k;
    highp float param_4 = 1.5 * k;
    highp vec2 param_5 = p;
    highp vec2 param_6 = h;
    highp float param_7 = 2.5 * k;
    highp float param_8 = 2.5 * k;
    highp float param_9 = 1.5 * k;
    highp vec2 param_10 = p;
    highp vec2 param_11 = h;
    highp float param_12 = (-9.0) * k;
    highp float param_13 = 9.0 * k;
    highp float param_14 = 9.0 * k;
    highp vec2 param_15 = p;
    highp vec2 param_16 = h;
    highp float param_17 = 9.0 * k;
    highp float param_18 = 9.0 * k;
    highp float param_19 = 9.0 * k;
    highp vec2 param_20 = p;
    highp vec2 param_21 = h;
    highp float param_22 = 0.0;
    highp float param_23 = -0.5;
    highp float param_24 = 1.0;
    highp float v = ((0.62000000476837158203125 * (TextGlow(param, param_1, param_2, param_3, param_4) + TextGlow(param_5, param_6, param_7, param_8, param_9))) + (0.20000000298023223876953125 * (TextGlow(param_10, param_11, param_12, param_13, param_14) + TextGlow(param_15, param_16, param_17, param_18, param_19)))) + (0.1599999964237213134765625 * TextGlow(param_20, param_21, param_22, param_23, param_24));
    return vec3(v);
}

highp float LabelLine(highp vec2 p, highp vec2 h, highp float r, highp float y, highp float grow, highp float blur)
{
    highp vec2 param = p - vec2(0.0, y);
    highp vec2 param_1 = h;
    highp float param_2 = r;
    highp float _929 = BubbleSd(param, param_1, param_2);
    highp float param_3 = (_929 - grow) / (blur * 0.5);
    return Cdf(param_3);
}

highp float LabelInner(highp vec2 p, highp vec2 h, highp float r)
{
    highp float d = LabelDay();
    highp vec2 param = p;
    highp vec2 param_1 = h;
    highp float param_2 = r;
    highp float param_3 = -1.60000002384185791015625;
    highp float param_4 = 1.60000002384185791015625;
    highp float param_5 = 1.10000002384185791015625;
    highp vec2 param_6 = p;
    highp vec2 param_7 = h;
    highp float param_8 = r;
    highp float param_9 = 1.60000002384185791015625;
    highp float param_10 = 1.60000002384185791015625;
    highp float param_11 = 1.10000002384185791015625;
    highp vec2 param_12 = p;
    highp vec2 param_13 = h;
    highp float param_14 = r;
    highp float param_15 = 0.0;
    highp float param_16 = -0.5;
    highp float param_17 = 1.0;
    highp vec2 param_18 = p;
    highp vec2 param_19 = h;
    highp float param_20 = r;
    highp float param_21 = -6.0;
    highp float param_22 = 6.0;
    highp float param_23 = 6.0;
    highp vec2 param_24 = p;
    highp vec2 param_25 = h;
    highp float param_26 = r;
    highp float param_27 = 6.0;
    highp float param_28 = 6.0;
    highp float param_29 = 6.0;
    return (((mix(0.3400000035762786865234375, 0.4000000059604644775390625, d) * LabelLine(param, param_1, param_2, param_3, param_4, param_5)) + (mix(0.2599999904632568359375, 0.23999999463558197021484375, d) * LabelLine(param_6, param_7, param_8, param_9, param_10, param_11))) + (mix(0.100000001490116119384765625, 0.119999997317790985107421875, d) * LabelLine(param_12, param_13, param_14, param_15, param_16, param_17))) + (0.0500000007450580596923828125 * (LabelLine(param_18, param_19, param_20, param_21, param_22, param_23) + LabelLine(param_24, param_25, param_26, param_27, param_28, param_29)));
}

highp float KitFlow(highp vec2 p, highp vec2 h, highp float r, highp float sd)
{
    bool menu = (_462.uK.x > 1.5) && (_462.uK.x < 2.5);
    highp float k = abs(_462.uK.y);
    highp float param = (sd + 0.5) / 0.25;
    highp float v = menu ? (mix(0.25, 0.550000011920928955078125, MenuDay()) * Cdf(param)) : 0.0;
    int _1636 = menu ? 2 : 0;
    for (int i = _1636; i < 4; i++)
    {
        highp float far = (i < 2) ? 2.5 : (menu ? 40.0 : (16.0 * k));
        highp float blur = (i < 2) ? 1.5 : (menu ? 10.0 : (16.0 * k));
        highp float w = (i < 2) ? mix(0.50199997425079345703125, 0.86000001430511474609375, DockDay()) : (menu ? 0.05099999904632568359375 : 0.086000002920627593994140625);
        highp vec2 param_1 = p + vec2(0.0, ((i & 1) != int(0u)) ? far : (-far));
        highp vec2 param_2 = h;
        highp float param_3 = r;
        highp float param_4 = (FlowSd(param_1, param_2, param_3) - far) / max(blur * 0.5, 0.0500000007450580596923828125);
        v += (w * Cdf(param_4));
    }
    return v;
}

highp float Inner(highp vec2 p, highp vec2 h, highp float r, highp vec2 off, highp float spread, highp float blur)
{
    highp vec2 b = h - vec2(spread);
    highp vec2 param = p - off;
    highp vec2 param_1 = b;
    highp float param_2 = max(r - spread, 0.0);
    highp float param_3 = sdRoundRect(param, param_1, param_2) / max(blur * 0.5, 0.0500000007450580596923828125);
    return Cdf(param_3);
}

highp vec3 KitInner(inout highp vec2 p, inout highp vec2 h, highp float r)
{
    highp float k = abs(_462.uK.y);
    if (_462.uK.y < 0.0)
    {
        p = p.yx;
        h = h.yx;
    }
    if ((_462.uK.x < 1.5) || (_462.uK.x > 7.5))
    {
        highp vec2 param = p;
        highp vec2 param_1 = h;
        highp float param_2 = r;
        highp vec2 param_3 = vec2(0.0, (-16.0) * k);
        highp float param_4 = (-16.0) * k;
        highp float param_5 = 16.0 * k;
        highp vec2 param_6 = p;
        highp vec2 param_7 = h;
        highp float param_8 = r;
        highp vec2 param_9 = vec2(0.0, 16.0 * k);
        highp float param_10 = (-16.0) * k;
        highp float param_11 = 16.0 * k;
        highp vec2 param_12 = p;
        highp vec2 param_13 = h;
        highp float param_14 = r;
        highp vec2 param_15 = vec2(0.0, -2.5);
        highp float param_16 = -2.5;
        highp float param_17 = 1.5;
        highp vec2 param_18 = p;
        highp vec2 param_19 = h;
        highp float param_20 = r;
        highp vec2 param_21 = vec2(0.0, 2.5);
        highp float param_22 = -2.5;
        highp float param_23 = 1.5;
        return vec3((0.086000002920627593994140625 * (Inner(param, param_1, param_2, param_3, param_4, param_5) + Inner(param_6, param_7, param_8, param_9, param_10, param_11))) + (mix(0.50199997425079345703125, 0.86000001430511474609375, DockDay()) * (Inner(param_12, param_13, param_14, param_15, param_16, param_17) + Inner(param_18, param_19, param_20, param_21, param_22, param_23))));
    }
    if (_462.uK.x > 6.5)
    {
        highp vec2 param_24 = p;
        highp vec2 param_25 = h;
        highp float param_26 = r;
        highp vec2 param_27 = vec2(0.0, -2.0);
        highp float param_28 = -2.0;
        highp float param_29 = 1.39999997615814208984375;
        highp vec2 param_30 = p;
        highp vec2 param_31 = h;
        highp float param_32 = r;
        highp vec2 param_33 = vec2(0.0, 2.0);
        highp float param_34 = -2.0;
        highp float param_35 = 1.39999997615814208984375;
        highp vec2 param_36 = p;
        highp vec2 param_37 = h;
        highp float param_38 = r;
        highp vec2 param_39 = vec2(0.0, -9.0);
        highp float param_40 = -9.0;
        highp float param_41 = 9.0;
        highp vec2 param_42 = p;
        highp vec2 param_43 = h;
        highp float param_44 = r;
        highp vec2 param_45 = vec2(0.0, 9.0);
        highp float param_46 = -9.0;
        highp float param_47 = 9.0;
        highp vec2 param_48 = p;
        highp vec2 param_49 = h;
        highp float param_50 = r;
        highp vec2 param_51 = vec2(0.0);
        highp float param_52 = 0.5;
        highp float param_53 = 0.60000002384185791015625;
        return vec3(((0.4000000059604644775390625 * (Inner(param_24, param_25, param_26, param_27, param_28, param_29) + Inner(param_30, param_31, param_32, param_33, param_34, param_35))) + (0.100000001490116119384765625 * (Inner(param_36, param_37, param_38, param_39, param_40, param_41) + Inner(param_42, param_43, param_44, param_45, param_46, param_47)))) + (0.100000001490116119384765625 * Inner(param_48, param_49, param_50, param_51, param_52, param_53)));
    }
    if (_462.uK.x > 5.5)
    {
        highp vec2 param_54 = p;
        highp vec2 param_55 = h;
        highp float param_56 = r;
        highp vec2 param_57 = vec2(0.0);
        highp float param_58 = 0.4000000059604644775390625;
        highp float param_59 = 0.699999988079071044921875;
        highp vec2 param_60 = p;
        highp vec2 param_61 = h;
        highp float param_62 = r;
        highp vec2 param_63 = vec2(0.0, -2.2000000476837158203125);
        highp float param_64 = -2.2000000476837158203125;
        highp float param_65 = 1.60000002384185791015625;
        highp vec2 param_66 = p;
        highp vec2 param_67 = h;
        highp float param_68 = r;
        highp vec2 param_69 = vec2(0.0, 2.2000000476837158203125);
        highp float param_70 = -2.2000000476837158203125;
        highp float param_71 = 1.60000002384185791015625;
        highp vec2 param_72 = p;
        highp vec2 param_73 = h;
        highp float param_74 = r;
        highp vec2 param_75 = vec2(0.0, -10.0);
        highp float param_76 = -10.0;
        highp float param_77 = 10.0;
        highp vec2 param_78 = p;
        highp vec2 param_79 = h;
        highp float param_80 = r;
        highp vec2 param_81 = vec2(0.0, 10.0);
        highp float param_82 = -10.0;
        highp float param_83 = 10.0;
        return vec3((((-0.115000002086162567138671875) * Inner(param_54, param_55, param_56, param_57, param_58, param_59)) + (0.085000000894069671630859375 * (Inner(param_60, param_61, param_62, param_63, param_64, param_65) + Inner(param_66, param_67, param_68, param_69, param_70, param_71)))) - (0.02199999988079071044921875 * (Inner(param_72, param_73, param_74, param_75, param_76, param_77) + Inner(param_78, param_79, param_80, param_81, param_82, param_83))));
    }
    if (_462.uK.x > 3.5)
    {
        highp vec2 param_84 = p;
        highp vec2 param_85 = h;
        highp float param_86 = r;
        highp vec2 param_87 = p;
        highp vec2 param_88 = h;
        highp float param_89 = r;
        highp vec2 param_90 = vec2(0.0);
        highp float param_91 = 0.5;
        highp float param_92 = 0.5;
        highp vec2 param_93 = p;
        highp vec2 param_94 = h;
        highp float param_95 = r;
        highp vec2 param_96 = vec2(0.0, 2.5);
        highp float param_97 = -2.5;
        highp float param_98 = 1.5;
        return vec3((((-0.04500000178813934326171875) * exp(sdRoundRect(param_84, param_85, param_86) / 7.0)) - (0.0500000007450580596923828125 * Inner(param_87, param_88, param_89, param_90, param_91, param_92))) + (0.039999999105930328369140625 * Inner(param_93, param_94, param_95, param_96, param_97, param_98)));
    }
    if (_462.uK.x > 2.5)
    {
        highp vec2 param_99 = p;
        highp vec2 param_100 = h;
        highp float param_101 = r;
        highp vec2 param_102 = vec2(0.0);
        highp float param_103 = 0.5;
        highp float param_104 = 0.5;
        highp vec2 param_105 = p;
        highp vec2 param_106 = h;
        highp float param_107 = r;
        highp vec2 param_108 = vec2(0.0, -2.5);
        highp float param_109 = -2.5;
        highp float param_110 = 1.5;
        highp vec2 param_111 = p;
        highp vec2 param_112 = h;
        highp float param_113 = r;
        highp vec2 param_114 = vec2(0.0, 2.5);
        highp float param_115 = -2.5;
        highp float param_116 = 1.5;
        highp vec2 param_117 = p;
        highp vec2 param_118 = h;
        highp float param_119 = r;
        highp vec2 param_120 = vec2(0.0, -16.0);
        highp float param_121 = -16.0;
        highp float param_122 = 16.0;
        highp vec2 param_123 = p;
        highp vec2 param_124 = h;
        highp float param_125 = r;
        highp vec2 param_126 = vec2(0.0, 16.0);
        highp float param_127 = -16.0;
        highp float param_128 = 16.0;
        highp vec2 param_129 = p;
        highp vec2 param_130 = h;
        highp float param_131 = r;
        highp vec2 param_132 = vec2(16.0, 0.0);
        highp float param_133 = -16.0;
        highp float param_134 = 18.0;
        return vec3((((0.23000000417232513427734375 * Inner(param_99, param_100, param_101, param_102, param_103, param_104)) + (0.7200000286102294921875 * (Inner(param_105, param_106, param_107, param_108, param_109, param_110) + Inner(param_111, param_112, param_113, param_114, param_115, param_116)))) + (0.0350000001490116119384765625 * (Inner(param_117, param_118, param_119, param_120, param_121, param_122) + Inner(param_123, param_124, param_125, param_126, param_127, param_128)))) + (0.02999999932944774627685546875 * Inner(param_129, param_130, param_131, param_132, param_133, param_134)));
    }
    highp vec2 param_135 = p;
    highp vec2 param_136 = h;
    highp float param_137 = r;
    highp vec2 param_138 = vec2(0.0);
    highp float param_139 = 0.5;
    highp float param_140 = 0.5;
    highp vec2 param_141 = p;
    highp vec2 param_142 = h;
    highp float param_143 = r;
    highp vec2 param_144 = vec2(0.0, -40.0);
    highp float param_145 = -40.0;
    highp float param_146 = 10.0;
    highp vec2 param_147 = p;
    highp vec2 param_148 = h;
    highp float param_149 = r;
    highp vec2 param_150 = vec2(0.0, 40.0);
    highp float param_151 = -40.0;
    highp float param_152 = 10.0;
    return vec3((mix(0.25, 0.550000011920928955078125, MenuDay()) * Inner(param_135, param_136, param_137, param_138, param_139, param_140)) + (0.05099999904632568359375 * (Inner(param_141, param_142, param_143, param_144, param_145, param_146) + Inner(param_147, param_148, param_149, param_150, param_151, param_152))));
}

highp vec4 _PSMain(VSOut i)
{
    highp float dpr = _462.uC.z;
    highp float time = _462.uC.w;
    highp float refractionStrength = _462.uD.x;
    highp float edgeThickness = _462.uD.y;
    highp float chromaticAberration = _462.uD.z;
    highp float frostedOpacity = _462.uD.w;
    highp float grainOpacity = _462.uE.x;
    highp float cornerRadius = _462.uE.y;
    highp float shadowOpacity = _462.uE.z;
    highp float shadowSoftness = _462.uE.w;
    highp vec3 glassTint = _462.uF.xyz;
    highp vec2 px = i.pos.xy;
    highp vec2 pixelCoord = px / vec2(dpr);
    highp vec2 center = _462.uA.zw / vec2(dpr);
    highp vec2 halfSize = (_462.uB.xy * 0.5) / vec2(dpr);
    highp vec2 p = pixelCoord - center;
    highp vec2 param = p;
    highp vec2 param_1 = halfSize;
    highp float param_2 = cornerRadius;
    highp float sd = ShapeSd(param, param_1, param_2);
    highp float cov = clamp(0.5 - (sd * dpr), 0.0, 1.0);
    highp float opacity = _462.uF.w;
    highp float alone = 1.0;
    if ((_272.vN.x > 0.5) && (_462.uI.x < 0.5))
    {
        highp vec2 param_3 = p;
        highp vec2 param_4 = halfSize;
        highp float param_5 = cornerRadius;
        highp vec2 o = FlowOwn(param_3, param_4, param_5);
        highp float join = clamp(_272.vN.y / 3.0, 0.0, 1.0);
        opacity = mix(_462.uF.w, o.y, join);
        highp vec2 param_6 = p;
        highp vec2 param_7 = halfSize;
        highp float param_8 = cornerRadius;
        gMelt = max(sdRoundRect(param_6, param_7, param_8) - sd, 0.0);
        if (o.x < 0.5)
        {
            cov = 0.0;
            bool own = ((_462.uK.x > 0.5) && (_462.uK.x < 7.5)) && ((_462.uK.x < 4.5) || (_462.uK.x > 5.5));
            alone = own ? 1.0 : (1.0 - join);
            if (alone < 0.0040000001899898052215576171875)
            {
                return vec4(0.0);
            }
        }
    }
    if (_462.uK.x > 9.5)
    {
        return (vec4(_462.uF.xyz, 1.0) * cov) * opacity;
    }
    highp float shadowA = 0.0;
    if (cov < 1.0)
    {
        if (_462.uK.x > 8.5)
        {
            highp vec2 param_9 = p - vec2(0.0, 2.0);
            highp vec2 param_10 = halfSize;
            highp float param_11 = cornerRadius;
            highp float param_12 = (-ShapeSd(param_9, param_10, param_11)) / 4.0;
            shadowA = ((0.100000001490116119384765625 * clamp(0.5 - ((sd - 0.5) * dpr), 0.0, 1.0)) + (0.17000000178813934326171875 * Cdf(param_12))) * _462.uK.z;
        }
        else
        {
            if (((_462.uK.x > 0.5) && (_462.uK.x < 7.5)) && ((_462.uK.x < 4.5) || (_462.uK.x > 5.5)))
            {
                highp vec2 param_13 = p;
                highp vec2 param_14 = halfSize;
                highp float param_15 = cornerRadius;
                highp float param_16 = sd;
                highp float param_17 = dpr;
                shadowA = (shadowOpacity < 0.0) ? 0.0 : (KitShadow(param_13, param_14, param_15, param_16, param_17) * _462.uK.z);
            }
            else
            {
                highp vec2 param_18 = p - _462.uH.xy;
                highp vec2 param_19 = halfSize;
                highp float param_20 = cornerRadius;
                shadowA = max(shadowOpacity, 0.0) * exp((-max(ShapeSd(param_18, param_19, param_20), 0.0)) / shadowSoftness);
            }
        }
        shadowA *= alone;
        shadowA *= smoothstep(0.0, _462.uH.z * dpr, min(min(px.x - _462.uG.x, _462.uG.z - px.x), min(px.y - _462.uG.y, _462.uG.w - px.y)));
    }
    highp vec3 glassRgb = vec3(0.0);
    if ((_462.uI.x > 0.5) && (_462.uI.x < 1.5))
    {
        if (sd < (1.0 / dpr))
        {
            highp vec2 param_21 = px;
            highp vec2 param_22 = p;
            highp vec2 param_23 = halfSize;
            highp float param_24 = max(-sd, 0.0);
            highp float param_25 = dpr;
            glassRgb = ThumbGlass(param_21, param_22, param_23, param_24, param_25);
        }
    }
    else
    {
        if (cov > 0.0)
        {
            highp float d_edge = max(-sd, 0.0);
            highp float slope = exp((-d_edge) / edgeThickness) / edgeThickness;
            highp vec2 normal2D = vec2(0.0);
            if (((_462.uI.x > 0.5) || (d_edge < 4.0)) || ((((slope * refractionStrength) * 120.0) * dpr) > 0.02999999932944774627685546875))
            {
                highp float eps = 1.0;
                highp vec2 param_26 = p + vec2(eps, 0.0);
                highp vec2 param_27 = halfSize;
                highp float param_28 = cornerRadius;
                highp float _2683 = BubbleSd(param_26, param_27, param_28);
                highp vec2 param_29 = p + vec2(eps, 0.0);
                highp vec2 param_30 = halfSize;
                highp float param_31 = cornerRadius;
                highp float sd_dx = (_462.uI.x > 2.5) ? _2683 : FlowSd(param_29, param_30, param_31);
                highp vec2 param_32 = p + vec2(0.0, eps);
                highp vec2 param_33 = halfSize;
                highp float param_34 = cornerRadius;
                highp float _2708 = BubbleSd(param_32, param_33, param_34);
                highp vec2 param_35 = p + vec2(0.0, eps);
                highp vec2 param_36 = halfSize;
                highp float param_37 = cornerRadius;
                highp float sd_dy = (_462.uI.x > 2.5) ? _2708 : FlowSd(param_35, param_36, param_37);
                highp vec2 grad = vec2(sd_dx - sd, sd_dy - sd) / vec2(eps);
                highp vec2 _2736 = normalize(grad);
                bvec2 _2737 = bvec2(length(grad) > 0.001000000047497451305389404296875);
                highp vec2 n_dir = vec2(_2737.x ? _2736.x : vec2(0.0).x, _2737.y ? _2736.y : vec2(0.0).y);
                if ((_462.uI.x > 1.5) && (_462.uI.x < 2.5))
                {
                    highp float e = max(_462.uJ.x * 2.5, 0.75);
                    highp vec2 param_38 = p + vec2(e, 0.0);
                    highp vec2 param_39 = halfSize;
                    highp vec2 param_40 = p - vec2(e, 0.0);
                    highp vec2 param_41 = halfSize;
                    highp vec2 param_42 = p + vec2(0.0, e);
                    highp vec2 param_43 = halfSize;
                    highp vec2 param_44 = p - vec2(0.0, e);
                    highp vec2 param_45 = halfSize;
                    grad = vec2(TextSd(param_38, param_39).y - TextSd(param_40, param_41).y, TextSd(param_42, param_43).y - TextSd(param_44, param_45).y) / vec2(2.0 * e);
                    n_dir = grad / vec2(max(length(grad), 1.0));
                }
                highp float borderRim = (d_edge < 4.0) ? ((4.0 - d_edge) * 0.119999997317790985107421875) : 0.0;
                normal2D = (-n_dir) * (((slope * refractionStrength) * 120.0) + ((borderRim * 25.0) * _462.uH.w));
                if ((_462.uI.x < 0.5) && (_462.uH.w > 0.001000000047497451305389404296875))
                {
                    highp float reach = ((refractionStrength * 120.0) / edgeThickness) + (12.0 * _462.uH.w);
                    highp vec2 spine = max(halfSize - vec2(max(reach, cornerRadius)), vec2(0.0));
                    highp vec2 to = clamp(p, -spine, spine) - p;
                    highp float len = length(to);
                    highp float far = (reach >= cornerRadius) ? clamp((len + d_edge) / max(reach, 0.00999999977648258209228515625), 1.0, 1.39999997615814208984375) : 1.0;
                    highp float w = (1.0 - smoothstep(1.2000000476837158203125, 3.400000095367431640625, d_edge)) * step(0.5, len);
                    highp vec2 aim = (to / vec2(max(len, 0.5))) * far;
                    highp float bend = ((slope * refractionStrength) * 120.0) + ((borderRim * 25.0) * _462.uH.w);
                    highp float mine = 1.0 - smoothstep(0.0199999995529651641845703125, 0.60000002384185791015625, gMelt);
                    normal2D = mix(normal2D, aim * bend, vec2((exp(((-d_edge) * d_edge) / 98.0) * step(0.5, len)) * mine));
                    normal2D = mix(normal2D, aim * reach, vec2(w * mine));
                }
                if (_462.uI.x > 2.5)
                {
                    highp vec2 param_46 = halfSize;
                    normal2D *= mix(0.07999999821186065673828125, 1.0, smoothstep(_462.uJ.y * 0.89999997615814208984375, _462.uJ.y * 2.599999904632568359375, length(p - TailAt(param_46))));
                }
            }
            highp vec2 invSize = vec2(1.0) / _462.uC.xy;
            highp vec2 uvBase = px * invSize;
            highp vec2 uvOffset = (normal2D * dpr) * invSize;
            highp vec2 lo = invSize * 0.5;
            highp vec2 hi = vec2(1.0) - lo;
            highp vec2 uvR = clamp(uvBase + (uvOffset * (1.0 + (chromaticAberration * 4.0))), lo, hi);
            highp vec2 uvG = clamp(uvBase + uvOffset, lo, hi);
            highp vec2 uvB = clamp(uvBase + (uvOffset * (1.0 - (chromaticAberration * 4.0))), lo, hi);
            highp vec3 refracted = vec3(0.0);
            if (((_462.uI.x < 0.5) || (_462.uI.x > 1.5)) && (_462.uI.z > 0.0500000007450580596923828125))
            {
                highp float lod = max(log2(max(((_462.uI.z * dpr) * _462.uI.y) / 2.2000000476837158203125, 1.0)), 0.0);
                highp vec2 rad = invSize * (_462.uI.z * dpr);
                highp vec2 split = ((uvOffset * chromaticAberration) * 4.0) * _462.uC.xy;
                if (_462.uK.w > 0.5)
                {
                    for (int k = 0; k < 8; k++)
                    {
                        refracted += textureLod(gDesktop, clamp(uvG + ((vec2(cos(float(k) * 2.3999631404876708984375), sin(float(k) * 2.3999631404876708984375)) * sqrt((float(k) + 0.5) / 8.0)) * rad), lo, hi), lod + 0.5).xyz;
                    }
                    refracted /= vec3(8.0);
                }
                else
                {
                    if (dot(split, split) < 0.022500000894069671630859375)
                    {
                        for (int k_1 = 0; k_1 < 20; k_1++)
                        {
                            refracted += textureLod(gDesktop, clamp(uvG + ((vec2(cos(float(k_1) * 2.3999631404876708984375), sin(float(k_1) * 2.3999631404876708984375)) * sqrt((float(k_1) + 0.5) / 20.0)) * rad), lo, hi), lod).xyz;
                        }
                        refracted /= vec3(20.0);
                    }
                    else
                    {
                        for (int k_2 = 0; k_2 < 20; k_2++)
                        {
                            highp vec2 b = (vec2(cos(float(k_2) * 2.3999631404876708984375), sin(float(k_2) * 2.3999631404876708984375)) * sqrt((float(k_2) + 0.5) / 20.0)) * rad;
                            refracted.x += textureLod(gDesktop, clamp(uvR + b, lo, hi), lod).x;
                            refracted.y += textureLod(gDesktop, clamp(uvG + b, lo, hi), lod).y;
                            refracted.z += textureLod(gDesktop, clamp(uvB + b, lo, hi), lod).z;
                        }
                        refracted /= vec3(20.0);
                    }
                }
            }
            else
            {
                refracted = vec3(textureLod(gDesktop, uvR, 0.0).x, textureLod(gDesktop, uvG, 0.0).y, textureLod(gDesktop, uvB, 0.0).z);
            }
            if ((_462.uK.x > 8.020000457763671875) || (((_462.uK.x > 0.5) && (_462.uK.x < 7.5)) && ((_462.uK.x < 4.5) || (_462.uK.x > 5.5))))
            {
                highp vec3 param_47 = refracted;
                highp vec3 _3275 = KitFill(param_47);
                refracted = mix(refracted, _3275, vec3(_462.uK.z));
            }
            highp vec3 g = mix(refracted, glassTint, vec3(frostedOpacity));
            if ((_462.uK.x > 4.5) && (_462.uK.x < 5.5))
            {
                highp vec2 param_48 = p;
                highp vec2 param_49 = halfSize;
                g += (TextInner(param_48, param_49) * _462.uK.z);
            }
            else
            {
                if (_462.uK.x > 8.5)
                {
                    highp vec2 param_50 = p;
                    highp vec2 param_51 = halfSize;
                    highp float param_52 = cornerRadius;
                    g += vec3(LabelInner(param_50, param_51, param_52) * _462.uK.z);
                }
                else
                {
                    if (_462.uK.x > 0.5)
                    {
                        if (_272.vN.x > 0.5)
                        {
                            highp vec2 param_53 = p;
                            highp vec2 param_54 = halfSize;
                            highp float param_55 = cornerRadius;
                            highp float param_56 = sd;
                            g += vec3(KitFlow(param_53, param_54, param_55, param_56) * _462.uK.z);
                        }
                        else
                        {
                            highp vec2 param_57 = p;
                            highp vec2 param_58 = halfSize;
                            highp float param_59 = cornerRadius;
                            highp vec3 _3357 = KitInner(param_57, param_58, param_59);
                            g += (_3357 * _462.uK.z);
                        }
                    }
                }
            }
            if ((_462.uI.x < 0.5) && (_462.uJ.x > 0.001000000047497451305389404296875))
            {
                highp float q = clamp(length(p - _462.uJ.yz) / max(_462.uJ.w, 1.0), 0.0, 1.0);
                highp float a = _462.uJ.x * (1.0 - smoothstep(0.0, 1.0, q));
                highp vec3 ov = clamp(g * 2.0, vec3(0.0), vec3(1.0));
                g = mix(g, ov, vec3(0.550000011920928955078125 * a)) + vec3(0.07999999821186065673828125 * a);
            }
            highp vec2 param_60 = px + vec2(time * 12.0, 0.0);
            highp float grain = (_noise(param_60) - 0.5) * grainOpacity;
            g += vec3(grain);
            highp float hairlineEdge = 1.0 - smoothstep(0.0, 1.5, abs(sd));
            if (_462.uK.x < 0.5)
            {
                g += vec3(0.25 * hairlineEdge);
            }
            else
            {
                if (_462.uK.x > 7.5)
                {
                    g += vec3((0.25 * hairlineEdge) * (1.0 - clamp(_462.uK.z, 0.0, 1.0)));
                }
            }
            if ((_462.uI.x < 0.5) && (_462.uI.w > 0.0))
            {
                g = mix(clamp(g, vec3(0.0), vec3(1.0)), vec3(0.00999999977648258209228515625), vec3(mix(floor(_462.uI.w) / 200.0, fract(_462.uI.w), clamp((p.y + _462.uJ.y) / _462.uJ.z, 0.0, 1.0))));
            }
            glassRgb = clamp(g, vec3(0.0), vec3(1.0));
        }
    }
    highp vec4 glass = vec4(glassRgb, 1.0) * cov;
    highp vec4 shadow = vec4(0.0, 0.0, 0.0, shadowA);
    return (glass + (shadow * (1.0 - cov))) * opacity;
}

void main()
{
    gMelt = 0.0;
    VSOut i;
    i.pos = vec4(gl_FragCoord.x, _462.uA.y - gl_FragCoord.y, gl_FragCoord.zw);
    VSOut param = i;
    highp vec4 _3521 = _PSMain(param);
    _entryPointOutput = _3521;
}

`;
