# Active RGBW + HSVL value

Get arrays from the sensor: r, g, b, white and h, s, v, l.

```sig
sensors.htColor1.getActiveRGBWHSVL()
```

The return value is a 2D array: the first array contains red, green, blue, and white values (`0`–`255`), and the second array contains hue, saturation, value, and lightness.

## Returns

* a 2D [array](/types/array) where:
  * index `0` is an array `[red, green, blue, white]` (`0` - red, `1` - green, `2` - blue, `3` - white);
  * index `1` is an array `[hue, saturation, value, light]` (`0` - hue, `1` - saturation, `2` - value, `3` - light).

## Example

Display the values of the ``red``, ``green``, ``blue``, ``white``, ``hue``, ``saturation``, ``value`` and ``light`` components.

```blocks
forever(function () {
    brick.clearScreen();
    brick.showValue("R", sensors.htColor1.getActiveRGBWHSVL()[0][0], 1);
    brick.showValue("G", sensors.htColor1.getActiveRGBWHSVL()[0][1], 2);
    brick.showValue("B", sensors.htColor1.getActiveRGBWHSVL()[0][2], 3);
    brick.showValue("W", sensors.htColor1.getActiveRGBWHSVL()[0][3], 4);
    brick.showValue("H", sensors.htColor1.getActiveRGBWHSVL()[1][0], 5);
    brick.showValue("S", sensors.htColor1.getActiveRGBWHSVL()[1][1], 6);
    brick.showValue("V", sensors.htColor1.getActiveRGBWHSVL()[1][2], 7);
    brick.showValue("L", sensors.htColor1.getActiveRGBWHSVL()[1][3], 8);
    pause(10);
})
```

## See also

[active all](/docs/reference/sensors/ht-color-sensor-v2/active-all),
[active raw rgbw](/docs/reference/sensors/ht-color-sensor-v2/active-raw-rgbw),
[passive raw rgbw](/docs/reference/sensors/ht-color-sensor-v2/passive-raw-rgbw),
[active hsvl](/docs/reference/sensors/ht-color-sensor-v2/active-hsvl)
