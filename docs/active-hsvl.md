# Active HSVL values

Get array of HSVL values from RGBW mode.
```sig
sensors.htColor1.getActiveHSVL()
```

An additional function that allows you to get an array of HSVL values calculated from active RGBW mode.

## Returns

* an [array](/types/array) returning hue at index `0`, saturation at index `1`, value at index `2`, and lightness at index `3`.

## Example

Display the values of the ``hue``, ``saturation``, ``value`` and ``light`` components.

```blocks
forever(function () {
    brick.clearScreen();
    brick.showValue("H", sensors.htColor1.getActiveHSVL()[0], 1);
    brick.showValue("S", sensors.htColor1.getActiveHSVL()[1], 2);
    brick.showValue("V", sensors.htColor1.getActiveHSVL()[2], 3);
    brick.showValue("L", sensors.htColor1.getActiveHSVL()[3], 4);
    pause(10);
})
```

## See also

[active all](/docs/reference/sensors/ht-color-sensor-v2/active-all),
[active color](/docs/reference/sensors/ht-color-sensor-v2/active-color)
