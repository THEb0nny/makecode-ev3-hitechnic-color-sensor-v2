# Passive RGBW RAW value

Get values from the sensor: r, g, b, white when the backlight is off.

```sig
sensors.htColor1.getPassiveRawRGBW()
```

The return value is an array with the raw values red, green, blue, and white when the backlight is off (16-bit unsigned integers).

## Returns

* an [array](/types/array) returning the values when the backlight is off: index `0` - red, index `1` - green, index `2` - blue, index `3` - white.

## Example

Display the raw values of the ``red``, ``green``, ``blue`` and ``white`` components.

```blocks
forever(function () {
    brick.clearScreen();
    brick.showValue("R", sensors.htColor1.getPassiveRawRGBW()[0], 1);
    brick.showValue("G", sensors.htColor1.getPassiveRawRGBW()[1], 2);
    brick.showValue("B", sensors.htColor1.getPassiveRawRGBW()[2], 3);
    brick.showValue("W", sensors.htColor1.getPassiveRawRGBW()[3], 4);
    pause(100);
})
```

## See also

[active all](/docs/reference/sensors/ht-color-sensor-v2/active-all),
[active rgbw](/docs/reference/sensors/ht-color-sensor-v2/active-rgbw),
[active raw rgbw](/docs/reference/sensors/ht-color-sensor-v2/active-raw-rgbw)
