# Active RGBW value

Get RGBW values from the sensor in standard active mode: red, green, blue, white.

```sig
sensors.htColor1.getActiveRGBW()
```

The return value is an array with the values red, green, blue, and white. The color components red, green, and blue give values from `0` to `255`. White gives a white reflectance value also from `0` to `255`.

## Returns

* an [array](/types/array) returning the red value at index `0`, index `1` - green, index `2` - blue, index `3` - white.

## Example

Display the values of the ``red``, ``green``, ``blue`` and ``white`` components.

```blocks
forever(function () {
    brick.clearScreen();
    brick.showValue("R", sensors.htColor1.getActiveRGBW()[0], 1);
    brick.showValue("G", sensors.htColor1.getActiveRGBW()[1], 2);
    brick.showValue("B", sensors.htColor1.getActiveRGBW()[2], 3);
    brick.showValue("W", sensors.htColor1.getActiveRGBW()[3], 4);
    pause(10);
})
```

## See also

[active all](/docs/reference/sensors/ht-color-sensor-v2/active-all),
[active color](/docs/reference/sensors/ht-color-sensor-v2/active-color),
[active raw rgbw](/docs/reference/sensors/ht-color-sensor-v2/active-raw-rgbw),
[passive raw rgbw](/docs/reference/sensors/ht-color-sensor-v2/passive-raw-rgbw),
[active hsvl](/docs/reference/sensors/ht-color-sensor-v2/active-hsvl)
