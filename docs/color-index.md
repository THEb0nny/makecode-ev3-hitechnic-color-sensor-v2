# Color index

Get the 6-bit color index number from the sensor in standard active mode.

```sig
sensors.htColor1.getColorIndex()
```

Returns a single 6-bit color index number (`0`–`63`). Bits 5 and 4 encode the red signal level, bits 3 and 2 encode the green signal level, and bits 1 and 0 encode the blue signal level.

## Returns

* a [number](/types/number) representing the 6-bit color index (`0`–`63`).

## Example

Display the 6-bit color index value on the screen.

```blocks
forever(function () {
    brick.clearScreen();
    brick.showValue("Idx", sensors.htColor1.getColorIndex(), 1);
    pause(10);
})
```

## See also

[active all](/docs/reference/sensors/ht-color-sensor-v2/active-all),
[active color](/docs/reference/sensors/ht-color-sensor-v2/active-color)