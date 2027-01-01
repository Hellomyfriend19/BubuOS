<div align="center">

<img src="docs/readme/banner.jpg" alt="BubuOS, a glass shell launcher for Windows 10 and 11" width="100%">

<img src="docs/icon.png" alt="The BubuOS icon: a glass B with a mouse pointer cut out of it" width="96">

# Your Windows desktop, made of glass

**BubuOS replaces the taskbar with a living sheet of glass.**<br>
It bends whatever is behind it, in real time: your wallpaper, your windows, even a playing video.

### [⬇ Download for Windows](https://github.com/Hellomyfriend19/BubuOS/releases/latest/download/BubuOS-Setup.exe) &nbsp;&nbsp;|&nbsp;&nbsp; [Try the glass in your browser](https://hellomyfriend19.github.io/BubuOS/)

Windows 10 (2004 or newer) and Windows 11 · no administrator rights needed

</div>

<br>

## It isn't a blur. It's a lens.

Move a window behind the dock and watch the edge. The rim catches its colours, carries them around the corner and melts them back into the window.

<img src="docs/readme/glass.gif" alt="A window slides behind the glass dock. Its colours bend into the rim and wrap around the corners, then the icons grow under the pointer." width="100%">

<sub>Recorded from the website demo, which runs the app's own shader in the browser.</sub>

<br>

## The whole desktop, not just a dock

This is a real Windows 10 PC.

<img src="docs/screenshot.jpg" alt="BubuOS on Windows 10: menu bar, clock, calendar and weather widgets, Quick Panel and the glass dock" width="100%">

<br>

<table>
<tr>
<td width="46%"><img src="docs/readme/quick-panel.jpg" alt="Quick Panel" width="100%"></td>
<td>

### Quick Panel

Wi-Fi, Bluetooth, dark mode, Quiet Mode, music, brightness and sound. Pick a network and type its password, pair your headphones, or switch speakers without opening a settings window.

### Volume and brightness popups

A small glass slider at the top right instead of the old Windows box.

### Overview

`Win` `Tab` spreads out all your windows with live pictures, with your desktops along the top. Or push the pointer into a corner.

</td>
</tr>
</table>

<table>
<tr>
<td>

### Widgets that live on your desktop

Clock, calendar, weather, battery and music, below your windows where they belong. Drag them anywhere and they snap together.

</td>
<td width="46%"><img src="docs/readme/widgets.jpg" alt="Clock, calendar and weather widgets" width="100%"></td>
</tr>
</table>

### Quick Search answers before you finish typing

`Alt` `Space` for apps, settings, files and sums.

<img src="docs/readme/quick-search.jpg" alt="Quick Search working out 15% of 80" width="100%">

<br>

## Glass that behaves like a liquid

Open the Quick Panel and one drop runs out of the menu bar and parts into tiles. Menus hang on to the icon they came from until the drop lets go. Drag one widget past another and they reach for each other. Pull at the top edge and the whole screen sags like cloth until it rips, and the drop in your hand grows into the Notification Panel.

<img src="docs/readme/liquid.jpg" alt="A slab and a drop of glass come closer, touch and flow into one shape" width="100%">

It isn't a trick with blurred circles. All pieces share one shape while they touch, so the refraction runs through the joint without a seam.

<br>

## One shader, any glass you like

Refraction, edge, blur, colour split, tint and radius are all sliders in the settings. Drop a `glass.hlsl` next to the app and it reloads every time you save.

<img src="docs/readme/shader.jpg" alt="The same shader with four settings: slab, water drop, frosted and prism" width="100%">

<br>

## And there's more

| | |
|---|---|
| **Dock** | Magnification, launch bounce, drag to reorder, windows pour in when you minimize, hides until you need it. Drop files on an app to open them, or on the bin |
| **Small details** | Charger, low battery, USB sticks with Eject, headphones, Caps Lock and keyboard language drop out of the menu bar as glass |
| **Menu bar** | The active app's menus, network, battery, volume, language and clock |
| **Folders** | Tabs, icon, list and column views, tags and a path bar |
| **Notification Panel** | Your Windows notifications under a huge glass clock |
| **App switcher** | Large live previews on `Alt` `Tab` |
| **Screenshots** | Screen, area or window, with a floating thumbnail |
| **PC Settings** | Changes real Windows settings and every value of BubuOS |
| **Rounded windows** | Soft corners and a lit edge on every window, or not, per app |

<br>

## Is BubuOS safe? Is it a trojan?

No, but some virus scanners think it might be. On 1 January 2027, 3 of 68 scanners on VirusTotal flagged the installer of BubuOS 1.8.2: Microsoft, SecureAge and Arctic Wolf. The other 65 found nothing. Every version is a new file, so the result changes: each one links to its own report on the [releases page](https://github.com/Hellomyfriend19/BubuOS/releases/latest).

We believe these are false alarms. BubuOS is new and not signed, and it does things that dangerous programs do as well: it listens for shortcuts and reads the screen for the glass. What it does with that is in the table below. If you aren't sure, don't install it yet. Please don't turn off your virus scanner for it.

Got BubuOS from somewhere else? In PowerShell, `Get-FileHash BubuOS-Setup.exe` has to show the number on the [website](https://hellomyfriend19.github.io/BubuOS/) under "Check the file". If it doesn't, delete it and download it here.

**What it sees on your PC, and why**

| | |
|---|---|
| **Your screen** | The glass needs the picture behind it. It is used to draw and isn't sent anywhere |
| **Keys** | It listens for shortcuts like `Win`, `Alt` `Tab`, `Print Screen` and the volume keys. What you type is never saved or sent |
| **The internet** | Only for updates and for the weather widget. Since 1.8.3 the weather asks for a city first, and finds it from your internet address only if you choose that |
| **Starting with Windows** | Since 1.8.3 only if you switch it on in BubuOS Settings |
| **Updates** | It looks for a new version once a day and asks you. Nothing is downloaded before you say yes, and a file that isn't exactly the published one is thrown away |
| **Browser data** | It never opens your cookies, passwords or history |

## Made to be safe to try

- **Nothing is injected** into your other programs.
- **Your taskbar always comes back.** A second small process restores it, even after a crash.
- **It steps aside for games.** Fullscreen apps hide the glass and stop the capture.
- **It's light.** Only the parts of the screen that changed are redrawn, and integrated graphics get a lighter shader by themselves.

## Get it

1. Download **[BubuOS-Setup.exe](https://github.com/Hellomyfriend19/BubuOS/releases/latest/download/BubuOS-Setup.exe)** and open it.
2. If Windows says it protected your PC, choose **More info**, then **Run anyway**. The installer isn't signed yet, so Windows doesn't know who made it.
3. To quit, right-click the dock or press `Ctrl` `Alt` `Shift` `Q`.

<details>
<summary><b>How the glass works</b></summary>

<br>

```mermaid
flowchart LR
  A[Your screen] -->|DXGI Desktop Duplication| B[Capture]
  B -->|changed parts only| C[glass.hlsl<br>refract, blur, light]
  C --> D[Direct2D<br>icons and text]
  D --> E[Click-through window on top]
```

BubuOS is written in C++ with Direct3D 11, Direct2D and DirectComposition. Its window is left out of the capture, so the glass never sees itself.

</details>

<details>
<summary><b>Shortcuts</b></summary>

<br>

| Keys | Action |
|---|---|
| `Alt` `Space` | Quick Search |
| `Ctrl` `1` / `2` / `3` | In Quick Search: only apps, files or settings |
| `Win` | Start menu |
| `Win` `Tab` | Overview |
| `Alt` `Tab` | App switcher |
| `Win` `Shift` `3` / `4` / `5` | Screenshots |
| `Ctrl` `T` / `W` in Folders | New tab / close tab |
| `Ctrl` `1` / `2` / `3` in Folders | Icons / list / columns |
| `Ctrl` `Alt` `Shift` `Q` | Quit |

</details>

<details>
<summary><b>Good to know</b></summary>

<br>

- Only the main monitor gets the glass. Rotated screens are not supported.
- File search is instant when [Everything](https://www.voidtools.com) is running. Without it, BubuOS searches the folders itself.
- The weather comes from open-meteo.com. Type `weather Paris` in Quick Search to choose a city, or click the widget to let ipwho.is find it from your internet address. It shows Celsius; right-click it for Fahrenheit.
- Taskbar missing? Run `restore-taskbar.bat`.

</details>

<br>

<div align="center">

Made by **[hellomyfriend19](https://github.com/hellomyfriend19)**. If the glass made you smile, leave a ⭐

<sub>An independent project, not made or endorsed by Microsoft. Windows is a trademark of Microsoft. Fonts: Inter, Nunito and Pacifico, SIL Open Font License.</sub>

</div>
