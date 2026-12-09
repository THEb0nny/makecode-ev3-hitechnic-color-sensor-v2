# HiTechnic Color Sensor V2 Extension for BrickCode (MakeCode) EV3

Extension for **BrickCode (MakeCode)** adding support for the **HiTechnic Color Sensor V2** (`NXT/EV3` I2C sensor) on LEGO MINDSTORMS EV3.

### Features

* **Active mode (backlight on):**
  * Color number (`0`–`17`) — `getActiveColor()`
  * RGBW components (`0`–`255`) — `getActiveRGBW()`
  * 6-bit color index (`0`–`63`) — `getColorIndex()`
  * Normalized RGB (`0`–`255`) — `getActiveNormRGB()`
  * All active values in one read — `getActiveAll()`
  * Calculated HSVL (`Hue`, `Saturation`, `Value`, `Lightness`) — `getActiveHSVL()`
  * Combined RGBW + HSVL and Normalized RGB + HSVL — `getActiveRGBWHSVL()`, `getActiveNormRGBHSVL()`
* **Raw modes (16-bit values):**
  * Active Raw RGBW (backlight on) — `getActiveRawRGBW()`, `getActiveRawRGBWHSVL()`
  * Passive Raw RGBW (backlight off) — `getPassiveRawRGBW()`
* **Configuration:**
  * Mains electricity frequency cancellation (`50 Hz` / `60 Hz`, default `60 Hz`) — `setHz(HTColorSensor2FreqMode.Freq50 | Freq60)`

## Use this extension

This repository can be added as an **extension** in MakeCode (BrickCode).

* open [https://brickcode.org](https://brickcode.org)
* click on **New Project**
* click on **Extensions** under the gearwheel menu
* search for **https://github.com/THEb0nny/makecode-ev3-hitechnic-color-sensor-v2** and import

## Blocks preview

This image shows the blocks code from the last commit in master.
This image may take a few minutes to refresh.

#### Metadata (used for search, rendering)

* for PXT/ev3
<script src="https://makecode.com/gh-pages-embed.js"></script><script>makeCodeRender("{{ site.makecode.home_url }}", "{{ site.github.owner_name }}/{{ site.github.repository_name }}");</script>
