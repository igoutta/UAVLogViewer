# Plot expressions

A plot can draw more than a field of the log. It can also convert its units, compare two
fields, smooth a noisy one or keep only a part of the flight. This guide has what you can
write, with examples to copy.

- [Write one](#write-one)
- [Fields](#fields)
- [Operators](#operators)
- [Only a part of the samples](#only-a-part-of-the-samples)
- [Two messages in one expression](#two-messages-in-one-expression)
- [Functions](#functions)
- [Constants](#constants)
- [Examples](#examples)
- [When it does not draw what you expect](#when-it-does-not-draw-what-you-expect)
- [Coming from MAVExplorer](#coming-from-mavexplorer)

## Write one

1. In the sidebar, under **Plots**, press **Add**. You can also edit the text of a plot
   that you already have.
2. Type the expression. The box suggests the messages and fields of your log: choose one
   with the arrows and Enter.
3. Stop typing, and the plot draws it. If something is wrong, the reason appears under the
   expression, and the other plots stay.

The number next to the expression is its y axis: press it to move the plot to another one.
**Save** keeps all the plots as a preset, for other logs too.

## Fields

A field is written `MESSAGE.Field`, as in the list of fields of the sidebar. Capital
letters matter: `ATT.Roll` is not `ATT.roll`.

| Log              | Example         | Angles, usually |
| ---------------- | --------------- | --------------- |
| ArduPilot `.bin` | `ATT.Roll`      | degrees         |
| MAVLink `.tlog`  | `ATTITUDE.roll` | radians         |
| DJI `.txt`       | `OSD.roll`      | degrees         |

- **Several sensors.** When a `.bin` log has more than one of something, the number goes in
  brackets after the message: `BARO[0].Alt`, `BARO[1].Alt`.
- **Lists.** In a `.tlog`, the number goes after the field: `BATTERY_STATUS.voltages[0]`.
- **Time.** Every message has `time_boot_ms`, in milliseconds. Those of a `.bin` log also
  have `TimeUS`, in microseconds.
- **Units.** The values are those of the log. MAVLink often uses small units: millimeters,
  millivolts or hundredths. The coordinates of `.bin` logs, and most of MAVLink's, are
  degrees multiplied by 10,000,000. `GLOBAL_POSITION_INT` is the exception: its `lat` and
  `lon` are in degrees, and its `relative_alt` in meters.
- **Texts** can't be drawn, but they can be compared: `MODE.Mode == "RTL"`.

## Operators

| Write                            | For                                                     |
| -------------------------------- | ------------------------------------------------------- |
| `+` `-` `*` `/` `( )`            | arithmetic                                              |
| `%`                              | remainder of a division                                 |
| `**`                             | power: `GPS[0].Spd ** 2`. `^` is **not** a power        |
| `==` `!=` `<` `<=` `>` `>=`      | comparisons, for conditions                             |
| `&&` `\|\|` `!`                  | and, or, not                                            |
| `condition ? a : b`              | `a` when the condition is true, otherwise `b`           |
| `&` `\|` `^` `~` `<<` `>>` `>>>` | bits, to read flags such as `HEARTBEAT.base_mode & 128` |

A comparison alone is not a number, so it can't be drawn. Turn it into one:

```text
ATT.Roll > 10 ? 1 : 0
```

## Only a part of the samples

Put a condition in braces at the end, and the samples that don't meet it are left out. For
example, the altitude only with 10 satellites or more:

```text
GPS[0].Alt{GPS[0].NSats >= 10}
```

The braces go once, after everything else.

## Two messages in one expression

Each message has its own times. The expression has a value at each time of the **first**
message that you write; from the others it takes the sample at that time or, if there is
none, the next one.

- For a line with more points, write first the message that is logged more often.
- It works well with messages that are logged all the time, such as `ATT` and `GPS[0]`. With
  one that is only logged when something changes, such as `MODE`, you get the **next**
  change, not the current one. To see the modes, use the colors behind the plot.
- After the last sample of any of them, the line ends.

## Functions

### Numbers

All the functions of JavaScript's
[`Math`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Math)
work, with or without `Math.` before them. The most useful:

| Function                                    | Gives                                                   |
| ------------------------------------------- | ------------------------------------------------------- |
| `abs(x)`                                    | the value without its sign                              |
| `min(a, b, ...)` `max(a, b, ...)`           | the smallest, the largest                               |
| `sqrt(x)` `pow(x, y)`                       | square root, `x` to the power of `y`                    |
| `hypot(x, y, ...)`                          | length of a vector, such as a speed from its components |
| `round(x)` `floor(x)` `ceil(x)`             | a whole number: the nearest, the one below, above       |
| `ln(x)` or `log(x)`, `log10(x)`             | natural and base 10 logarithms                          |
| `sin(x)` `cos(x)` `tan(x)`                  | trigonometry, with `x` in **radians**                   |
| `asin(x)` `acos(x)` `atan(x)` `atan2(y, x)` | their inverses, in radians. `arcsin`... work too        |

### Units and angles

| Function           | Gives                                                                      |
| ------------------ | -------------------------------------------------------------------------- |
| `degrees(x)`       | radians to degrees                                                         |
| `radians(x)`       | degrees to radians                                                         |
| `kmh(x)`           | m/s to km/h                                                                |
| `angle_diff(a, b)` | `a - b` in degrees by the shortest way: from 359 to 1 there are 2, not 358 |
| `wrap_360(x)`      | the angle between 0 and 360 degrees, if it is out by less than one turn    |
| `wrap_180(x)`      | the angle between -180 and 180 degrees, if it is out by less than one turn |

### Filters and changes

These remember the previous sample.

| Function                    | Gives                                                                        |
| --------------------------- | ---------------------------------------------------------------------------- |
| `lowpass(x, factor)`        | `x` without noise. The factor goes from 0 (as it is) to almost 1 (smoothest) |
| `lowpass(x, "key", factor)` | the same, with a name for its memory                                         |
| `diff(x, "key")`            | how much `x` changed since the previous sample                               |
| `delta(x, "key")`           | the same as `diff`                                                           |
| `delta(x, "key", time)`     | how fast `x` changes, per second. The time is in microseconds                |

The key is any text. When an expression uses one of these functions twice, give each a
different key, or they mix their memories:

```text
lowpass(ATT.Roll, "fast", 0.5) - lowpass(ATT.Roll, "slow", 0.95)
```

`TimeUS` is the time for `delta` in a `.bin` log; in the others, `time_boot_ms * 1000`.

### Parameters

`getParam("NAME", default)` gives the value of a parameter of the vehicle, and the default
when the log does not have it. Without a default, a missing parameter gives no line at all.

```text
BAT[0].Volt - getParam("BATT_LOW_VOLT", 10.5)
```

If the parameter changed during the flight, the whole line uses its value at the moment
where the flight was when the line was drawn. DJI logs have no parameters.

### Position

These take whole messages, without a field. For the GPS, that is `GPS[0]` in a `.bin` log
and `GPS_RAW_INT` in a `.tlog`.

| Function                    | Gives                                                               |
| --------------------------- | ------------------------------------------------------------------- |
| `distance_home(GPS)`        | meters over the ground from the first position with a fix           |
| `distance_two(A, B)`        | meters over the ground between two positions, such as GPS and `POS` |
| `distance_two(A, B, false)` | the same, with the difference of altitude                           |

### Sensors

These take whole messages too. In a `.bin` log, `GPS`, `MAG`, `IMU` and `XKF2` need their
number: `GPS[0]`, `MAG[0]`... The magnetic fields are in milligauss.

| Function                                  | Gives                                                                                  |
| ----------------------------------------- | -------------------------------------------------------------------------------------- |
| `gravity(IMU)`                            | strength of the acceleration, in m/s². About 9.8 when still. Also takes `RAW_IMU`      |
| `altitude(PRESSURE)`                      | meters over the ground, from `SCALED_PRESSURE` and the parameters of the barometer     |
| `altitude(PRESSURE, ground, temperature)` | the same, with the pressure of the ground that you give, in Pa, and its °C if you want |
| `altitude2(PRESSURE)`                     | the same as `altitude`, with another formula                                           |
| `mag_field(RAW_IMU)`                      | strength of the magnetic field, in a `.tlog`                                           |
| `mag_field_df(MAG)`                       | strength of the magnetic field, in a `.bin`                                            |
| `mag_heading(RAW_IMU, ATTITUDE)`          | heading from the compass alone, in a `.tlog`                                           |
| `mag_heading_df(MAG, ATT)`                | heading from the compass alone, in a `.bin`                                            |
| `mag_yaw(GPS, ATT, MAG)`                  | the same, with the declination of the place instead of the parameter `COMPASS_DEC`     |
| `expected_mag(GPS, ATT)`                  | the field that the compass should measure there. Add `.x`, `.y` or `.z`                |
| `expected_mag_yaw(GPS, ATT, MAG)`         | the same, with the heading of the compass instead of the attitude's                    |
| `expected_earth_field(GPS)`               | the Earth's field at the place, to the north (`.x`), east (`.y`) and down (`.z`)       |
| `earth_field_error(GPS, XKF2)`            | the EKF's estimate of the Earth's field minus the expected one. Add `.x`, `.y` or `.z` |
| `sim_body_rates(SIM)`                     | rates of a simulated vehicle, in rad/s. Add `.x`, `.y` or `.z`                         |
| `named(NAMED_VALUE_FLOAT, "name")`        | the values that a script sent with that name, in a `.tlog`                             |

The expected fields come from a table of the whole Earth, so expect small differences.

## Constants

`PI`, `E`, `LN2`, `LN10`, `LOG2E`, `LOG10E`, `SQRT2` and `SQRT1_2`.

## Examples

One expression per line. Copy the one you need and change its names for those of your log.

### ArduPilot `.bin`

How far the vehicle is from the attitude it was asked for, in degrees:

```text
ATT.DesRoll - ATT.Roll
angle_diff(ATT.DesYaw, ATT.Yaw)
```

Speed over the ground in km/h, from the GPS and from the EKF:

```text
kmh(GPS[0].Spd)
kmh(hypot(XKF1[0].VN, XKF1[0].VE))
```

Power of the battery in watts, and the resistance that makes its voltage drop, in milliohms:

```text
BAT[0].Volt * BAT[0].Curr
BAT[0].Res * 1000
```

Climb rate from the barometer, without its noise:

```text
lowpass(delta(BARO[0].Alt, "alt", BARO[0].TimeUS), 0.9)
```

Difference between the two barometers, and between the GPS and the EKF's position, in meters.
The condition leaves out the time before the GPS had a 3D fix:

```text
BARO[0].Alt - BARO[1].Alt
distance_two(GPS[0], POS){GPS[0].Status >= 3}
```

Distance from the takeoff:

```text
distance_home(GPS[0])
```

Imbalance between the motors of a quadcopter:

```text
max(RCOU.C1, RCOU.C2, RCOU.C3, RCOU.C4) - min(RCOU.C1, RCOU.C2, RCOU.C3, RCOU.C4)
```

The worst axis of the vibrations:

```text
max(VIBE[0].VibeX, VIBE[0].VibeY, VIBE[0].VibeZ)
```

Compass: the strength of the field, which should stay almost the same when the motors push,
and how far its heading is from the EKF's:

```text
mag_field_df(MAG[0])
angle_diff(mag_heading_df(MAG[0], ATT), ATT.Yaw)
```

### MAVLink `.tlog`

Attitude in degrees, and altitude over the takeoff in meters:

```text
degrees(ATTITUDE.roll)
GLOBAL_POSITION_INT.relative_alt
```

Power of the battery in watts:

```text
SYS_STATUS.voltage_battery / 1000 * SYS_STATUS.current_battery / 100
```

Whether it was armed, as 1 or 0:

```text
(HEARTBEAT.base_mode & 128) ? 1 : 0
```

Altitude from the pressure, with the first and the second barometers:

```text
altitude(SCALED_PRESSURE)
altitude(SCALED_PRESSURE2, getParam("BARO2_GND_PRESS"))
```

Distance from the takeoff, and climb rate:

```text
distance_home(GPS_RAW_INT)
delta(VFR_HUD.alt, "alt", VFR_HUD.time_boot_ms * 1000)
```

### DJI `.txt`

Speed over the ground in km/h, and heading from 0 to 360:

```text
kmh(hypot(OSD.xSpeed, OSD.ySpeed))
wrap_360(OSD.yaw)
```

Power of the battery in watts, and tilt of the camera from the aircraft:

```text
BATTERY.voltage * abs(BATTERY.current)
GIMBAL.pitch - OSD.pitch
```

## When it does not draw what you expect

| You see                                  | Why                                                                                               |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `X is not in this log`                   | The message has another name here, or needs its number: `BARO[0]`                                 |
| `X has no field Y`                       | Check the name in the list of fields, with its capital letters                                    |
| `Expression does not result in a number` | It gives a comparison, a text or a whole message. Add `? 1 : 0`, or a field                       |
| `unknown name: x`                        | The function does not exist, or a message is not in capital letters                               |
| `could not parse expression`             | A parenthesis or a quote is missing, or an operator is not one of those above                     |
| A break in the line                      | The result was not a number there, such as `sqrt` of a negative one, or 3 seconds without samples |
| Crosses joined by a line                 | The message has few samples: each cross is one                                                    |

## Coming from MAVExplorer

Many functions, the `value{condition}` and the built-in presets come from MAVExplorer. These
things change:

- The second axis is the number next to the expression, not `:2` at the end.
- And, or and not are `&&`, `||` and `!`.
- An expression can have spaces, and each one goes in its own box.
