# Mode

Get current mode.

```sig
sensors.htColor1.getMode()
```

Returns the current mode number.

## Returns

* a [number](/types/number) representing the current software operating mode of the sensor (`0`–`6`).

## Example

The display shows the `number` of the sensor operating mode.

```blocks
brick.clearScreen();
brick.showValue("Mode", sensors.htColor1.getMode(), 1);
```

## See also

[frequency](/docs/reference/sensors/ht-color-sensor-v2/frequency)