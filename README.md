<div align="center">

<img src="docs/readme/banner.jpg" alt="BubuOS, a Liquid Glass shell launcher for Windows 10 and 11" width="100%">

# It isn't a blur. It's a lens.

**The open source glass shader behind BubuOS.**<br>
One HLSL file that bends whatever is behind it, in real time: a wallpaper, a window, even a playing video.

### [Try it in your browser](https://hellomyfriend19.github.io/BubuOS/) &nbsp;&nbsp;|&nbsp;&nbsp; [Get the shader](shader/glass.hlsl) &nbsp;&nbsp;|&nbsp;&nbsp; [⬇ Download BubuOS](docs/BubuOS-Setup.exe?raw=true)

Shader: MIT licence · App: free, for Windows 10 (2004 or newer) and Windows 11

</div>

<br>

<img src="docs/readme/glass.gif" alt="A window slides behind the glass dock. Its colours bend into the rim and wrap around the corners, then the icons grow under the pointer." width="100%">

The rim catches the colours next to it, carries them around the corner and melts them back into what is really there.

<sub>Recorded from the website demo, which runs this shader in the browser.</sub>

<br>

## One shader, any glass you like

<img src="docs/readme/shader.jpg" alt="The same shader with four settings: slab, water drop, frosted and prism" width="100%">

- **Real refraction** with a lens profile that is strongest at the rim, and optional colour split.
- **Soft corners** that start early and bend gently, plus capsules, switch thumbs, speech bubbles and text.
- **Light layers** for docks, menus, windows and buttons, in light and dark.
- **Wide blur for little work.** Small copies of the picture do most of it, 20 samples smooth the rest.
- **One pass per piece of glass,** drawn straight over your picture with premultiplied alpha.

<br>

## See it in a whole desktop

BubuOS replaces the Windows taskbar with this glass: dock, menu bar, widgets, Control Center, Spotlight and more. This is a real Windows 10 PC.

<img src="docs/screenshot.jpg" alt="BubuOS on Windows 10: menu bar, clock, calendar and weather widgets, Control Center and the glass dock" width="100%">

<table>
<tr>
<td width="50%"><img src="docs/readme/control-center.jpg" alt="Control Center" width="100%"></td>
<td width="50%"><img src="docs/readme/widgets.jpg" alt="Clock, calendar and weather widgets" width="100%"></td>
</tr>
</table>

<img src="docs/readme/spotlight.jpg" alt="Spotlight working out 15% of 80" width="100%">

### Get the app

1. Download **[BubuOS-Setup.exe](docs/BubuOS-Setup.exe?raw=true)** and open it. No administrator rights needed.
2. If Windows says it protected your PC, choose **More info**, then **Run anyway**. The installer isn't signed yet.
3. To quit, right-click the dock or press `Ctrl` `Alt` `Shift` `Q`. Your taskbar comes back.

> **The app is free, but its source code is not public.** This repository contains the glass shader, the website and the installer.

<details>
<summary><b>What the app does on your PC</b></summary>

<br>

- It captures the screen to draw the glass. Nothing is loaded into your other programs.
- The Windows taskbar is hidden while it runs. A second small process brings it back, even after a crash.
- In fullscreen programs the glass hides.
- The weather widget contacts ipwho.is (to find your city from your internet address) and open-meteo.com. Turn it off in Settings > Widgets, or pick a city by typing `weather Paris` in Spotlight.
- Only the main monitor gets the glass. Rotated screens are not supported.

</details>

<br>

## Use the shader

### In a browser

Open [`examples/web.html`](examples/web.html). It is one short page without any library: move the pointer to move the glass, click to change it.

### In Direct3D 11

1. Compile `shader/glass.hlsl` twice: `VSMain` as `vs_5_0` and `PSMain` as `ps_5_0`.
2. Put what lies behind the glass into a texture **with mip maps** and bind it to `t0`, with a linear clamp sampler at `s0`.
3. Fill the constant buffer at `b0`: eleven `float4`, `uA` to `uK`.
4. Set the blend state to `ONE, INV_SRC_ALPHA`, set the scissor rectangle to the glass plus room for its shadow, and call `Draw(3, 0)`. No vertex buffer is needed.

### In BubuOS

Put your own `glass.hlsl` next to `BubuOS.exe`. It reloads every time you save.

<details>
<summary><b>All parameters</b></summary>

<br>

Sizes are in px at 100 % scale, unless it says pixels.

| Value | Meaning | Good start |
|---|---|---|
| `uA.xy`, `uA.zw` | Size of the target, centre of the glass (pixels) | |
| `uB.xy` | Size of the glass (pixels) | |
| `uC.xy`, `uC.z`, `uC.w` | Size of the picture (pixels), pixels per px, time in seconds (only for grain) | |
| `uD.x` | Refraction | 2.15 |
| `uD.y` | Edge thickness, how far the bend reaches in | 5 |
| `uD.z` | Colour split | 0.02 |
| `uD.w` | Tint strength, 0 to 1 | 0 |
| `uE.x`, `uE.y` | Grain, corner radius | 0, 22 |
| `uE.z`, `uE.w` | Shadow strength and softness | 0.2, 10 |
| `uF.rgb`, `uF.w` | Tint colour, opacity | 1, 1, 1, 1 |
| `uG` | Area being drawn: left, top, right, bottom (pixels) | |
| `uH.xy`, `uH.z`, `uH.w` | Shadow offset, distance over which the shadow fades at the edge of the area, rim strength | 0, 4, 90, 1 |
| `uI.x` | Shape: 0 rounded rectangle, 1 switch thumb, 2 text, 3 speech bubble | 0 |
| `uI.y`, `uI.z` | Scale of the picture (1 = full size), blur radius | 1, 4 |
| `uJ` | Rounded rectangle: press light and its place. Bubble: tail position, tail height, 1 down or -1 up | 0, 0, 0, 1 |
| `uK.x` | Light layers: 0 none, 1 dock, 2 menu, 3 dark window, 4 light window, 5 text, 6 light button, 7 dark button, 8 highlights only, 9 name label. Dock and label: add 0.3 for light mode | 8 |
| `uK.y`, `uK.z` | Size and strength of the light layers | 1, 1 |
| `uK.w` | 8 = fewer blur samples for slow graphics chips, 0 = normal | 0 |

Text needs a distance field in `t1`: red is the distance divided by 512, green the same but smoothed, for the normals.

</details>

<details>
<summary><b>Changed the shader? Update the website</b></summary>

<br>

`python tools/build_web.py` translates `shader/glass.hlsl` to WebGL 2 and writes `docs/glass.js`. It needs `glslangValidator` and `spirv-cross`, both part of the [Vulkan SDK](https://vulkan.lunarg.com/).

</details>

<br>

<div align="center">

Made by **[hellomyfriend19](https://github.com/hellomyfriend19)**. If the glass made you smile, leave a ⭐<br>
Made something with it? Open an issue and show it.

<sub>The shader is under the [MIT licence](LICENSE), the app and its pictures are not: see [NOTICE](NOTICE.md). An independent project, not made or endorsed by Apple or Microsoft. macOS, Finder and Spotlight are trademarks of Apple Inc. Windows is a trademark of Microsoft. Third-party fonts and icons belong to their owners.</sub>

</div>
