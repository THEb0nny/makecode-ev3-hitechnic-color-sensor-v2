## Расширение для BrickCode (MakeCode) для Mindstorms EV3

Расширение для **BrickCode (MakeCode)**, добавляющее поддержку датчика цвета **HiTechnic Color Sensor V2** (`NXT/EV3` I2C) для LEGO MINDSTORMS EV3.

### Возможности

* **Активный режим (с подсветкой):**
  * Код цвета (`0`–`17`) — `getActiveColor()`
  * Компоненты RGBW (`0`–`255`) — `getActiveRGBW()`
  * 6-битный индекс цвета (`0`–`63`) — `getColorIndex()`
  * Нормализованные значения RGB (`0`–`255`) — `getActiveNormRGB()`
  * Все активные значения за одно чтение — `getActiveAll()`
  * Вычисляемые значения HSVL (`Hue`, `Saturation`, `Value`, `Lightness`) — `getActiveHSVL()`
  * Комбинированные RGBW + HSVL и нормализованные RGB + HSVL — `getActiveRGBWHSVL()`, `getActiveNormRGBHSVL()`
* **Сырые режимы (16-битные значения):**
  * Сырые RGBW с подсветкой — `getActiveRawRGBW()`, `getActiveRawRGBWHSVL()`
  * Сырые RGBW без подсветки — `getPassiveRawRGBW()`
* **Настройка:**
  * Подавление мерцания от электросети (`50 Гц` / `60 Гц`, по умолчанию `60 Гц`) — `setHz(HTColorSensor2FreqMode.Freq50 | Freq60)`

## Использование расширения

Этот репозиторий можно добавить как **расширение** в MakeCode (BrickCode).

* откройте [https://brickcode.org](https://brickcode.org)
* нажмите **Новый проект** (**New Project**)
* откройте **Расширения** (**Extensions**) в меню шестерёнки
* найдите **https://github.com/THEb0nny/makecode-ev3-hitechnic-color-sensor-v2** и импортируйте

## Предпросмотр блоков

Это изображение показывает блоки из последнего коммита в ветке master.
Обновление изображения может занять несколько минут.

#### Metadata (used for search, rendering)

* for PXT/ev3