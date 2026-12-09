# Active RGBW RAW value

Get raw values from the sensor: r, g, b, white.

```sig
sensors.htColor1.getActiveRawRGBW()
```

The return value is an array with the raw values red, green, blue, and white when the backlight is on (16-bit unsigned integers).

## Returns

* an [array](/types/array) returning the red raw value at index `0`, index `1` - green, index `2` - blue, index `3` - white.

## Example

Display the raw values of the ``red``, ``green``, ``blue`` and ``white`` components.

```blocks
forever(function () {
    brick.clearScreen();
    brick.showValue("R", sensors.htColor1.getActiveRawRGBW()[0], 1);
    brick.showValue("G", sensors.htColor1.getActiveRawRGBW()[1], 2);
    brick.showValue("B", sensors.htColor1.getActiveRawRGBW()[2], 3);
    brick.showValue("W", sensors.htColor1.getActiveRawRGBW()[3], 4);
    pause(10);
})
```

## See also

[active all](/docs/reference/sensors/ht-color-sensor-v2/active-all),
[active rgbw](/docs/reference/sensors/ht-color-sensor-v2/active-rgbw),
[passive raw rgbw](/docs/reference/sensors/ht-color-sensor-v2/passive-raw-rgbw)
