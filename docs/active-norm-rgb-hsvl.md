# Active normalized RGB + HSVL values

Get arrays from the sensor in active mode: normalized r, g, b and h, s, v, l.

```sig
sensors.htColor1.getActiveNormRGBHSVL()
```

The return value is a 2D array: the first array contains normalized red, green, and blue values (`0`–`255`), and the second array contains hue, saturation, value, and lightness.

## Returns

* a 2D [array](/types/array) where:
  * index `0` is an array `[red, green, blue]` (`0` - red, `1` - green, `2` - blue);
  * index `1` is an array `[hue, saturation, value, light]` (`0` - hue, `1` - saturation, `2` - value, `3` - light).

## Example

Display the normalized ``red``, ``green``, ``blue`` and ``hue``, ``saturation``, ``value``, ``light`` components.

```blocks
forever(function () {
    brick.clearScreen();
    brick.showValue("R", sensors.htColor1.getActiveNormRGBHSVL()[0][0], 1);
    brick.showValue("G", sensors.htColor1.getActiveNormRGBHSVL()[0][1], 2);
    brick.showValue("B", sensors.htColor1.getActiveNormRGBHSVL()[0][2], 3);
    brick.showValue("H", sensors.htColor1.getActiveNormRGBHSVL()[1][0], 4);
    brick.showValue("S", sensors.htColor1.getActiveNormRGBHSVL()[1][1], 5);
    brick.showValue("V", sensors.htColor1.getActiveNormRGBHSVL()[1][2], 6);
    brick.showValue("L", sensors.htColor1.getActiveNormRGBHSVL()[1][3], 7);
    pause(10);
})
```

## See also

[active norm rgb](/docs/reference/sensors/ht-color-sensor-v2/active-norm-rgb),
[active hsvl](/docs/reference/sensors/ht-color-sensor-v2/active-hsvl),
[active rgbw+hsvl](/docs/reference/sensors/ht-color-sensor-v2/active-rgbw-hsvl)