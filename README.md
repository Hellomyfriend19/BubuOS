<div align="center">

<img src="docs/icon.png" alt="The BubuOS icon: a glass B with a mouse pointer cut out of it" width="220">

# BubuOS

**A glass desktop for Windows 10 and 11**

A dock, menu bar, file manager and settings app that replace the taskbar.<br>
The glass bends whatever is behind it, live.

### [Download for Windows](https://github.com/Hellomyfriend19/BubuOS/releases/latest/download/BubuOS-Setup.msi)

Free · Windows 10 (2004 or newer) and Windows 11 · no administrator rights needed<br>
[Website](https://hellomyfriend19.github.io/BubuOS/) · [What's new](https://github.com/Hellomyfriend19/BubuOS/releases/latest) · [Report a problem](https://github.com/Hellomyfriend19/BubuOS/issues)

</div>

<br>

<img src="docs/readme/desktop.jpg" alt="BubuOS: the menu bar at the top, the glass dock at the bottom and the Quick Panel open with a list of Wi-Fi networks" width="100%">

<sub>Drawn by BubuOS itself. The networks are examples.</sub>

## What you get

| | |
|---|---|
| **Dock** | Icons grow under the pointer, windows pour in when you minimize them. Drop files on an app to open them |
| **Quick Panel** | Pick a Wi-Fi network, pair headphones, switch speakers, change volume and brightness |
| **Quick Search** | `Alt` `Space` for apps, files, settings and sums. It also takes commands, such as "volume 40" |
| **Folders** | A file manager with tabs, icon, list and column views, and tags |
| **PC Settings** | Changes real Windows settings, and everything about BubuOS |
| **Overview** | `Win` `Tab` shows all windows and desktops, `Alt` `Tab` switches with large previews |
| **Widgets** | Clock, calendar, weather, battery and music on your desktop |
| **Notification Panel** | Pull it down from the top edge |
| **Screenshots** | The whole screen, an area or one window |
| **17 languages** | Choose one in the installer, change it any time in PC Settings |

## The glass

It is one shader, `glass.hlsl`, and it is open source: you find it in this repo. It takes the picture behind the glass, bends it at the edges like a lens, and lets pieces flow into each other when they touch. You can try it [in your browser](https://hellomyfriend19.github.io/BubuOS/).

Every value is a slider in the settings. You can also put your own `glass.hlsl` next to `BubuOS.exe`, and it reloads each time you save.

## Install

1. Download **[BubuOS-Setup.msi](https://github.com/Hellomyfriend19/BubuOS/releases/latest/download/BubuOS-Setup.msi)** and open it.
2. If Windows says it protected your PC, choose **More info**, then **Run anyway**. You see that because the installer isn't signed yet.
3. Choose your language and press **Install**.

To quit BubuOS, press `Ctrl` `Alt` `Shift` `Q`. Your taskbar comes back. To remove it, uninstall it in the Windows settings like any other app.

## Is it safe?

Some virus scanners flag BubuOS. On 1 January 2027, 3 of 68 scanners on VirusTotal flagged the installer of version 1.8.2: Microsoft, SecureAge and Arctic Wolf. We believe these are false alarms. BubuOS is new and not signed, it listens for shortcuts, and it reads the screen to draw the glass. Dangerous programs do such things too.

Each version links to its own VirusTotal report on the [releases page](https://github.com/Hellomyfriend19/BubuOS/releases/latest). If you aren't sure, don't install it yet, and please don't turn off your virus scanner for it.

| What it uses | What for |
|---|---|
| **Your screen** | To draw the glass. The picture isn't saved or sent anywhere |
| **Keys** | Shortcuts such as `Win`, `Alt` `Tab` and the volume keys. What you type is never saved or sent |
| **The internet** | Updates and the weather widget, nothing else |
| **Updates** | It looks once a day and asks you first. A file that isn't exactly the published one is thrown away |
| **Starting with Windows** | Only if you switch it on |
| **Other programs** | Nothing is injected into them |

If BubuOS ever crashes, a second small process brings your taskbar back. Fullscreen games hide the glass and stop the screen capture.

<details>
<summary><b>Check the file yourself</b></summary>

<br>

In PowerShell, `Get-FileHash BubuOS-Setup.msi` has to show the number that is on the [website](https://hellomyfriend19.github.io/BubuOS/) under "Check the file". If it doesn't, delete the file and download it here.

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
- The weather comes from open-meteo.com. Type `weather Paris` in Quick Search to choose a city, or click the widget to let ipwho.is find it from your internet address.
- The translations were made by a computer. If something sounds wrong in your language, please [tell us](https://github.com/Hellomyfriend19/BubuOS/issues).
- Updating from 1.9.0 or older: BubuOS goes to 1.9.1 first and gets newer versions from there.

</details>

<details>
<summary><b>How it works</b></summary>

<br>

BubuOS is written in C++ with Direct3D 11, Direct2D and DirectComposition. Desktop Duplication delivers the picture of the screen, only the parts that changed are drawn again, and BubuOS's own window is left out of the capture so the glass never sees itself. Integrated graphics get a lighter shader automatically.

</details>

<br>

<div align="center">

Made by **[hellomyfriend19](https://github.com/hellomyfriend19)**

<sub>An independent project, not made or endorsed by Microsoft. Windows is a trademark of Microsoft. Fonts: Inter, Nunito and Pacifico, SIL Open Font License.</sub>

</div>
