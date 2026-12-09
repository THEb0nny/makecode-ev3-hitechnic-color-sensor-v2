# Active color

Get the color number value.

```sig
sensors.htColor1.getActiveColor()
```

The return value number color. Color is the color number from the color table, which was determined by the manufacturer. The color value can be from 0 to 17 inclusive, where 0 is black and 17 is white.

## Returns

* a [number](/types/number) returning the color value: `0` - black, `1` - violet, `2` - blue, `3` - cyan, `4` - green, `5` - light green, `6` - yellow, `7` - deep yellow, `8` - orange, `9` - red, `10` - hot pink, `11` - lilac, `12` - light lilac, `13` - mint, `14` - pastel shade, `15` - pastel shade, `16` - pastel shade, `17` - white.

## Example

Display the ``color`` value.

```blocks
forever(function () {
    brick.clearScreen();
    brick.showValue("C", sensors.htColor1.getActiveColor(), 1);
    pause(10);
})
```

## See also

[active all](/docs/reference/sensors/ht-color-sensor-v2/active-all)
