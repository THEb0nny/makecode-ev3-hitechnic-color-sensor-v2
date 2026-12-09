# Active normalized RGB values

Get normalized RGB values from the sensor in standard active mode: red, green, and blue.

```sig
sensors.htColor1.getActiveNormRGB()
```

The return value is an array with the normalized red, green, and blue values (`0`–`255`) scaled to compensate for overall brightness.

## Returns

* an [array](/types/array) returning the normalized red value at index `0`, index `1` - normalized green, index `2` - normalized blue.

## Example

Display the normalized ``red``, ``green``, and ``blue`` values.

```blocks
forever(function () {
    brick.clearScreen();
    brick.showValue("R", sensors.htColor1.getActiveNormRGB()[0], 1);
    brick.showValue("G", sensors.htColor1.getActiveNormRGB()[1], 2);
    brick.showValue("B", sensors.htColor1.getActiveNormRGB()[2], 3);
    pause(10);
})
```

## See also

[active all](/docs/reference/sensors/ht-color-sensor-v2/active-all),
[active rgbw](/docs/reference/sensors/ht-color-sensor-v2/active-rgbw),
[active norm rgb+hsvl](/docs/reference/sensors/ht-color-sensor-v2/active-norm-rgb-hsvl)