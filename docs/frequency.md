# Frequency

Set frequency 60 Hz or 50 Hz.

```sig
sensors.htColor1.setHz(HTColorSensor2FreqMode.Freq60)
```

The sensor is configured by default for locations with 60Hz electrical supplies. Note: this method may behave inconsistently depending on the sensor hardware/firmware and should be tested with your setup.

## Example

In this example the frequency is set to `50 Hz`.

```blocks
sensors.htColor1.setHz(HTColorSensor2FreqMode.Freq50);
```

## See also

[mode](/docs/reference/sensors/ht-color-sensor-v2/mode)