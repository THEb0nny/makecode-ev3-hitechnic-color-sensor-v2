const enum HTColorSensor2Mode {
    Active = 0, // Standard mode with backlight on
    PassiveRaw = 1, // Disable ambient light cancellation
    ActiveRaw = 3 // Raw data from the ambient light sensor with the backlight on
}

const enum HTColorSensor2SoftMode {
    ActiveAll = 0,
    ActiveColor = 1,
    ActiveRgbw = 2,
    ActiveColorIdxNum = 3,
    ActiveNormRgb = 4,
    PassiveRawRgbw = 5,
    ActiveRawRgbw = 6
}

const enum HTColorSensor2FreqMode {
    //% block="50"
    Freq50 = 53, // Set sensor to 50Hz cancellation mode // 0x35
    //% block="60"
    Freq60 = 54 // Set sensor to 60Hz cancellation mode // 0x36
}

namespace sensors {
    
    // https://web.archive.org/web/20240316155720/https://modernroboticsinc.com/product/hitechnic-nxt-color-sensor-v2/
    // https://web.archive.org/web/20170413234343/http://botbench.com/driversuite/hitechnic-colour-v2_8h_source.html
    // https://github.com/ofdl-robotics-tw/EV3-CLEV3R-Modules/blob/main/Mods/HTColorV2.bpm
    // https://github.com/salavater/Clev3r-HTColor
    // https://www.youtube.com/watch?v=-QG2p6HcAT0
    // https://picaxe.com/circuit-creator/sensors/lego-nxt-rgb-color-sensor-v2/
    // https://github.com/botbench/robotcdriversuite/blob/master/include/hitechnic-colour-v2.h

    const SEND_REGISTER = 65; // 0x41, command/mode register
    const READ_REGISTER = 66; // 0x42, first data register
    const MODE_SWITCH_DELAY = 100; // Delay (ms) after switching sensor mode
    const FREQ_SWITCH_DELAY = 250; // Delay (ms) after writing 50/60Hz setting to sensor EEPROM
    const READ_SETTLE_DELAY = 30; // Delay (ms) for the first I2C read after mode switch
    const WRITE_RETRY_DELAY = 15; // Delay (ms) between IO.IIC_SETUP retries when d_iic is BUSY
    const WRITE_MAX_ATTEMPTS = 4; // Max attempts to clear an active I2C bus window

    const ACTIVE_READ_LENGTH = 9; // Bytes to read in active mode (color, RGBW, index, norm RGB)
    const RAW_READ_LENGTH = 8; // Bytes to read in raw modes (4 x 16-bit RGBW)

    const ACTIVE_RGB_MAX = 255; // Max channel value in 8-bit active modes
    const RAW_RGB_MAX = 65535; // Max channel value in 16-bit raw modes

    /**
    * The new and totally redesigned HiTechnic Color Sensor V2 operates by using a single white LED to illuminate the target, analyses the color components of the light reflected by the target's surface, and calculates a Color Number that is returned.
    * NOTE: The Color Sensor V2 must be configured to match the mains electricity frequency for your country. Details on how to configure the Color Sensor V2 can be found in the configuration tab on this page.
    */
    //% fixedInstances
    export class HiTechnicColorSensor2 extends internal.I2cSensor {

        private _switchingMode: boolean = false;

        constructor(port: number) {
            super(port);
            this.realMode = -1;
            this.setMode(HTColorSensor2SoftMode.ActiveAll);
        }

        _deviceType() {
            return DAL.DEVICE_TYPE_NXT_IIC;
        }

        _activated() {
            this.realMode = -1;
            this.setMode(this.mode);
        }

        // Map software mode to the corresponding hardware I2C mode
        private _toHardwareMode(m: HTColorSensor2SoftMode): HTColorSensor2Mode {
            if (m == HTColorSensor2SoftMode.PassiveRawRgbw) {
                return HTColorSensor2Mode.PassiveRaw;
            } else if (m == HTColorSensor2SoftMode.ActiveRawRgbw) {
                return HTColorSensor2Mode.ActiveRaw;
            }
            return HTColorSensor2Mode.Active;
        }

        // Run IO.IIC_SETUP single-shot write with retries across busy poll windows
        private _i2cWrite(writeBuf: number[]) {
            const i2cData = output.createBuffer(74); // IICDat.Size
            for (let attempt = 0; attempt < WRITE_MAX_ATTEMPTS; attempt++) {
                i2cData.setNumber(NumberFormat.Int32LE, 0, 0); // Result
                i2cData.setNumber(NumberFormat.Int8LE, 4, this._port); // Port
                i2cData.setNumber(NumberFormat.UInt8LE, 5, 1); // Repeat = 1 (single-shot)
                i2cData.setNumber(NumberFormat.Int16LE, 6, 0); // Time = 0
                i2cData.setNumber(NumberFormat.Int8LE, 8, writeBuf.length + 1); // WrLng
                i2cData.setNumber(NumberFormat.Int8LE, 9, 1); // WrData[0] = 7-bit I2C address (0x01)
                for (let i = 0; i < writeBuf.length; i++) {
                    i2cData.setNumber(NumberFormat.Int8LE, 10 + i, writeBuf[i]);
                }
                i2cData.setNumber(NumberFormat.Int8LE, 41, 0); // RdLng = 0
                internal.getI2cMM().ioctl(internal.IO.IIC_SETUP, i2cData);
                if (i2cData.getNumber(NumberFormat.Int32LE, 0) == 0) { // OK
                    return;
                }
                pause(WRITE_RETRY_DELAY);
            }
        }
        
        setMode(m: HTColorSensor2SoftMode) {
            // Override I2cSensor mode switching because this sensor uses I2C commands instead of EV3 UART/I2C modes
            let v = m | 0;
            this.mode = v;
            if (!this.isActive()) return;
            while (this._switchingMode) {
                pause(10);
            }
            const hardwareMode = this._toHardwareMode(m);
            const prevMode = this.realMode;
            if (prevMode < 0 || this._toHardwareMode(prevMode) != hardwareMode) {
                const readBytes = (hardwareMode == HTColorSensor2Mode.Active) ? ACTIVE_READ_LENGTH : RAW_READ_LENGTH;
                this._switchingMode = true;
                this._i2cWrite([SEND_REGISTER, hardwareMode]);
                pause(MODE_SWITCH_DELAY);
                this.transaction(1, [READ_REGISTER], readBytes);
                pause(READ_SETTLE_DELAY);
                this.realMode = v;
                this._switchingMode = false;
            } else {
                this.realMode = v;
            }
        }

        _query() {
            while (this._switchingMode) {
                pause(10);
            }
            if (!this.isActive()) {
                if (this.mode == HTColorSensor2SoftMode.ActiveAll) return [0, 0, 0, 0, 0, 0, 0, 0, 0];
                if (this.mode == HTColorSensor2SoftMode.ActiveNormRgb) return [0, 0, 0];
                if (this.mode == HTColorSensor2SoftMode.ActiveColor || this.mode == HTColorSensor2SoftMode.ActiveColorIdxNum) return [0];
                return [0, 0, 0, 0];
            }
            if (this.realMode != this.mode) {
                this.setMode(this.mode);
            }
            const readBytes = (this._toHardwareMode(this.mode) == HTColorSensor2Mode.Active) ? ACTIVE_READ_LENGTH : RAW_READ_LENGTH;
            this.transaction(1, [READ_REGISTER], readBytes);
            const bytes = this.getBytes();
            if (this.mode == HTColorSensor2SoftMode.ActiveAll) {
                // return [bytes[0], bytes[1], bytes[2], bytes[3], bytes[4], bytes[5], bytes[6], bytes[7], bytes[8]];
                return bytes.toArray(NumberFormat.UInt8LE); // Return all 9 bytes
            } else if (this.mode == HTColorSensor2SoftMode.ActiveColor) {
                return [bytes[0]];
            } else if (this.mode == HTColorSensor2SoftMode.ActiveRgbw) {
                // return [bytes[1], bytes[2], bytes[3], bytes[4]];
                return bytes.slice(1, 4).toArray(NumberFormat.UInt8LE);
            } else if (this.mode == HTColorSensor2SoftMode.ActiveColorIdxNum) {
                return [bytes[5]];
            } else if (this.mode == HTColorSensor2SoftMode.ActiveNormRgb) {
                // return [bytes[6], bytes[7], bytes[8]];
                return bytes.slice(6, 3).toArray(NumberFormat.UInt8LE);
            } else if (this.mode == HTColorSensor2SoftMode.PassiveRawRgbw || this.mode == HTColorSensor2SoftMode.ActiveRawRgbw) {
                return [
                    bytes[0] * 256 + bytes[1],
                    bytes[2] * 256 + bytes[3],
                    bytes[4] * 256 + bytes[5],
                    bytes[6] * 256 + bytes[7]
                ];
            }
            return [0];
        }

        _info() {
            return this._query().slice(0, 3).map(v => v.toString());
        }

        // Compute HSVL values from sensor RGB components
        private _rgbToHsvl(rgb: number[], maxVal: number = ACTIVE_RGB_MAX): number[] {
            let r = rgb[0], g = rgb[1], b = rgb[2];

            // https://clev3r.ru/codesamples/
            let hue = 0, sat = 0, val = 0, light = 0;

            let rgb_max = Math.max(Math.max(r, g), b);
            let rgb_min = Math.min(Math.min(r, g), b);

            light = (rgb_max + rgb_min) * 50 / maxVal;
            val = rgb_max * 100 / maxVal;

            if (rgb_max == 0) { // It's black, there's no way to tell hue and sat
                hue = -1;
                sat = -1;
            } else {
                r = r / rgb_max;
                g = g / rgb_max;
                b = b / rgb_max;

                rgb_max = Math.max(Math.max(r, g), b);
                rgb_min = Math.min(Math.min(r, g), b);

                sat = (rgb_max - rgb_min) * 100;

                if (sat == 0) { // It's white, there's no way to tell hue
                    hue = -1;
                } else {
                    r = (r - rgb_min) / (rgb_max - rgb_min);
                    g = (g - rgb_min) / (rgb_max - rgb_min);
                    b = (b - rgb_min) / (rgb_max - rgb_min);

                    rgb_max = Math.max(Math.max(r, g), b);
                    rgb_min = Math.min(Math.min(r, g), b);

                    if (rgb_max == r) {
                        hue = 0 + 60 * (g - b);
                        if (hue < 0) hue += 360;
                    } else if (rgb_max == g) {
                        hue = 120 + 60 * (b - r);
                    } else {
                        hue = 240 + 60 * (r - g);
                    }
                }
            }
            return [hue >= 0 ? Math.round(hue) % 360 : -1, Math.round(sat), Math.round(val), Math.round(light)];
        }

        /**
         * Get software mode of HiTechnic Color Sensor v2.
         */
        //% blockId=HTCS2GetMode
        //% block="**ht color sensor** $this|get mode"
        //% parts=htcolorsensor2
        //% blockHidden=true
        //% blockNamespace=sensors
        //% weight=99
        //% subcategory=HiTechnic
        //% this.fieldEditor="images"
        //% this.fieldOptions.columns=4
        //% this.fieldOptions.width=300
        //% help=github:makecode-ev3-hitechnic-color-sensor-v2/docs/mode
        getMode() {
            return <HTColorSensor2SoftMode>this.mode;
        }

        /**
         * Set the HiTechnic Color Sensor v2 to the selected mains frequency. The sensor is configured by default for locations with 60Hz electrical supplies.
         * @param freq the HiTechnic Color Sensor v2 frequency, eg: HTColorSensor2FreqMode.Freq60
         */
        //% blockId=HTCS2SetHz
        //% block="**ht color sensor** $this|set $freq|(Hz) frequency"
        //% parts=htcolorsensor2
        //% blockNamespace=sensors
        //% weight=98
        //% blockGap=12
        //% subcategory=HiTechnic
        //% group="Color Sensor V2"
        //% this.fieldEditor="images"
        //% this.fieldOptions.columns=4
        //% this.fieldOptions.width=300
        //% help=github:makecode-ev3-hitechnic-color-sensor-v2/docs/frequency
        setHz(freq: HTColorSensor2FreqMode) {
            // https://github.com/ofdl-robotics-tw/EV3-CLEV3R-Modules/blob/main/Mods/HTColorV2.bpm
            this.poke();
            if (!this.isActive()) return;
            while (this._switchingMode) {
                pause(10);
            }
            this._switchingMode = true;
            this.realMode = -1;
            // Stop continuous polling so the single-shot EEPROM write cannot hit d_iic BUSY
            this._i2cWrite([SEND_REGISTER, HTColorSensor2Mode.Active]);
            pause(READ_SETTLE_DELAY);
            this.transaction(1, [SEND_REGISTER, freq], 0, 1);
            pause(FREQ_SWITCH_DELAY);
            this._switchingMode = false;
        }

        /**
         * Get array with all active values (color, RGBW, 6-bit color index, and normalized RGB) from HiTechnic Color Sensor v2 in standard active mode.
         */
        //% blockId=HTCS2GetActiveAll
        //% block="**ht color sensor** $this|all values at active"
        //% parts=htcolorsensor2
        //% blockNamespace=sensors
        //% weight=89
        //% blockGap=12
        //% subcategory=HiTechnic
        //% group="Color Sensor V2"
        //% this.fieldEditor="images"
        //% this.fieldOptions.columns=4
        //% this.fieldOptions.width=300
        //% help=github:makecode-ev3-hitechnic-color-sensor-v2/docs/active-all
        getActiveAll(): number[] {
            this.setMode(HTColorSensor2SoftMode.ActiveAll);
            this.poke();
            return this._query();
        }

        /**
         * Get color code from HiTechnic Color Sensor v2 in standard active mode.
         */
        //% blockId=HTCS2GetActiveColor
        //% block="**ht color sensor** $this|color at active"
        //% parts=htcolorsensor2
        //% blockNamespace=sensors
        //% weight=88
        //% blockGap=12
        //% subcategory=HiTechnic
        //% group="Color Sensor V2"
        //% this.fieldEditor="images"
        //% this.fieldOptions.columns=4
        //% this.fieldOptions.width=300
        //% help=github:makecode-ev3-hitechnic-color-sensor-v2/docs/active-color
        getActiveColor(): number {
            this.setMode(HTColorSensor2SoftMode.ActiveColor);
            this.poke();
            return this._query()[0];
        }

        /**
         * Get array with RGBW values from HiTechnic Color Sensor v2 in standard active mode.
         */
        //% blockId=HTCS2GetActiveRGBW
        //% block="**ht color sensor** $this|RGBW at active"
        //% parts=htcolorsensor2
        //% blockNamespace=sensors
        //% weight=87
        //% blockGap=12
        //% subcategory=HiTechnic
        //% group="Color Sensor V2"
        //% this.fieldEditor="images"
        //% this.fieldOptions.columns=4
        //% this.fieldOptions.width=300
        //% help=github:makecode-ev3-hitechnic-color-sensor-v2/docs/active-rgbw
        getActiveRGBW(): number[] {
            this.setMode(HTColorSensor2SoftMode.ActiveRgbw);
            this.poke();
            return this._query();
        }

        /**
         * Get 6-bit color index number (0-63) from HiTechnic Color Sensor v2.
         * Bits 5-4: Red, Bits 3-2: Green, Bits 1-0: Blue.
         */
        //% blockId=HTCS2GetColorIndex
        //% block="**ht color sensor** $this|color index"
        //% parts=htcolorsensor2
        //% blockNamespace=sensors
        //% weight=86
        //% blockGap=12
        //% subcategory=HiTechnic
        //% group="Color Sensor V2"
        //% this.fieldEditor="images"
        //% this.fieldOptions.columns=4
        //% this.fieldOptions.width=300
        //% help=github:makecode-ev3-hitechnic-color-sensor-v2/docs/color-index
        getColorIndex(): number {
            // https://share.google/aimode/BgJq5fdf9TAafeNWg
            this.setMode(HTColorSensor2SoftMode.ActiveColorIdxNum);
            this.poke();
            return this._query()[0];
        }

        /**
         * Get array with normalized RGB values from HiTechnic Color Sensor v2 in standard active mode.
         */
        //% blockId=HTCS2GetActiveNormRGB
        //% block="**ht color sensor** $this|norm RGB at active"
        //% parts=htcolorsensor2
        //% blockNamespace=sensors
        //% weight=85
        //% blockGap=12
        //% subcategory=HiTechnic
        //% group="Color Sensor V2"
        //% this.fieldEditor="images"
        //% this.fieldOptions.columns=4
        //% this.fieldOptions.width=300
        //% help=github:makecode-ev3-hitechnic-color-sensor-v2/docs/active-norm-rgb
        getActiveNormRGB(): number[] {
            this.setMode(HTColorSensor2SoftMode.ActiveNormRgb);
            this.poke();
            return this._query();
        }

        /**
         * Get array with HSVL values from HiTechnic Color Sensor v2 when the backlight is on.
         */
        //% blockId=HTCS2GetActiveHSVL
        //% block="**ht color sensor** $this|HSVL at active"
        //% parts=htcolorsensor2
        //% blockNamespace=sensors
        //% weight=84
        //% subcategory=HiTechnic
        //% group="Color Sensor V2"
        //% this.fieldEditor="images"
        //% this.fieldOptions.columns=4
        //% this.fieldOptions.width=300
        //% help=github:makecode-ev3-hitechnic-color-sensor-v2/docs/active-hsvl
        getActiveHSVL(): number[] {
            // https://github.com/botbench/robotcdriversuite/blob/master/include/common-light.h
            // https://github.com/ofdl-robotics-tw/EV3-CLEV3R-Modules/blob/main/Mods/HTColorV2.bpm
            this.setMode(HTColorSensor2SoftMode.ActiveRgbw);
            this.poke();
            const rgbw = this._query();
            return this._rgbToHsvl(rgbw);
        }

        /**
         * Get RGBW + HSVL values from HiTechnic Color Sensor v2 in active mode.
         */
        //% blockId=HTCS2GetActiveRGBWHSVL
        //% block="**ht color sensor** $this|RGBW + HSVL at active"
        //% parts=htcolorsensor2
        //% blockNamespace=sensors
        //% weight=83
        //% blockGap=12
        //% subcategory=HiTechnic
        //% group="Color Sensor V2"
        //% this.fieldEditor="images"
        //% this.fieldOptions.columns=4
        //% this.fieldOptions.width=300
        //% help=github:makecode-ev3-hitechnic-color-sensor-v2/docs/active-rgbw-hsvl
        getActiveRGBWHSVL(): number[][] {
            this.setMode(HTColorSensor2SoftMode.ActiveRgbw);
            this.poke();
            const rgbw = this._query();
            const hsvl = this._rgbToHsvl(rgbw);
            return [rgbw, hsvl];
        }

        /**
         * Get normalized RGB + HSVL values from HiTechnic Color Sensor v2 in active mode.
         */
        //% blockId=HTCS2GetActiveNormRGBHSVL
        //% block="**ht color sensor** $this|norm RGB + HSVL at active"
        //% parts=htcolorsensor2
        //% blockNamespace=sensors
        //% weight=82
        //% blockGap=12
        //% subcategory=HiTechnic
        //% group="Color Sensor V2"
        //% this.fieldEditor="images"
        //% this.fieldOptions.columns=4
        //% this.fieldOptions.width=300
        //% help=github:makecode-ev3-hitechnic-color-sensor-v2/docs/active-norm-rgb-hsvl
        getActiveNormRGBHSVL(): number[][] {
            this.setMode(HTColorSensor2SoftMode.ActiveNormRgb);
            this.poke();
            const rgb = this._query();
            const hsvl = this._rgbToHsvl(rgb);
            return [rgb, hsvl];
        }

        /**
         * Get array with raw RGBW values from HiTechnic Color Sensor v2 when the backlight is off.
         */
        //% blockId=HTCS2GetPassiveRawRGBW
        //% block="**ht color sensor** $this|raw RGBW at passive"
        //% parts=htcolorsensor2
        //% blockNamespace=sensors
        //% weight=79
        //% blockGap=12
        //% subcategory=HiTechnic
        //% group="Color Sensor V2"
        //% this.fieldEditor="images"
        //% this.fieldOptions.columns=4
        //% this.fieldOptions.width=300
        //% help=github:makecode-ev3-hitechnic-color-sensor-v2/docs/passive-raw-rgbw
        getPassiveRawRGBW(): number[] {
            this.setMode(HTColorSensor2SoftMode.PassiveRawRgbw);
            this.poke();
            return this._query();
        }

        /**
         * Get array with raw RGBW values from HiTechnic Color Sensor v2 when the backlight is on.
         */
        //% blockId=HTCS2GetActiveRawRGBW
        //% block="**ht color sensor** $this|raw RGBW at active"
        //% parts=htcolorsensor2
        //% blockNamespace=sensors
        //% weight=69
        //% subcategory=HiTechnic
        //% group="Color Sensor V2"
        //% this.fieldEditor="images"
        //% this.fieldOptions.columns=4
        //% this.fieldOptions.width=300
        //% help=github:makecode-ev3-hitechnic-color-sensor-v2/docs/active-raw-rgbw
        getActiveRawRGBW(): number[] {
            this.setMode(HTColorSensor2SoftMode.ActiveRawRgbw);
            this.poke();
            return this._query();
        }

        /**
         * Get raw RGBW + HSVL values from HiTechnic Color Sensor v2 in active mode.
         */
        //% blockId=HTCS2GetActiveRawRGBWHSVL
        //% block="**ht color sensor** $this|raw RGBW + HSVL at active"
        //% parts=htcolorsensor2
        //% blockNamespace=sensors
        //% weight=68
        //% blockGap=12
        //% subcategory=HiTechnic
        //% group="Color Sensor V2"
        //% this.fieldEditor="images"
        //% this.fieldOptions.columns=4
        //% this.fieldOptions.width=300
        //% help=github:makecode-ev3-hitechnic-color-sensor-v2/docs/active-raw-rgbw-hsvl
        getActiveRawRGBWHSVL(): number[][] {
            this.setMode(HTColorSensor2SoftMode.ActiveRawRgbw);
            this.poke();
            const rgbw = this._query();
            const hsvl = this._rgbToHsvl(rgbw, RAW_RGB_MAX);
            return [rgbw, hsvl];
        }

        _i2cId() {
            return 'HiTechncColorPD';
        }
    }

    //% whenUsed block="1" weight=95 fixedInstance jres=icons.port1
    export const htColor1: HiTechnicColorSensor2 = new HiTechnicColorSensor2(1);

    //% whenUsed block="2" weight=90 fixedInstance jres=icons.port2
    export const htColor2: HiTechnicColorSensor2 = new HiTechnicColorSensor2(2);

    //% whenUsed block="3" weight=85 fixedInstance jres=icons.port3
    export const htColor3: HiTechnicColorSensor2 = new HiTechnicColorSensor2(3);

    //% whenUsed block="4" weight=80 fixedInstance jres=icons.port4
    export const htColor4: HiTechnicColorSensor2 = new HiTechnicColorSensor2(4);
}