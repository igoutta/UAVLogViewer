// The messages with a compass, in priority order: telemetry logs (RAW_IMU, SCALED_IMU*), DataFlash logs
// with instances (MAG[0..2]) and older ones (MAG, MAG2, MAG3)
const COMPASS_MESSAGES = [
    "RAW_IMU",
    "SCALED_IMU2",
    "SCALED_IMU3",
    "MAG[0]",
    "MAG[1]",
    "MAG[2]",
    "MAG",
    "MAG2",
    "MAG3",
];
const COMPASS_FIELDS = ["xmag", "ymag", "zmag", "MagX", "MagY", "MagZ"];

// Those of a log, given the fields of each of its messages. Some have the name but no compass.
export const compassMessagesOf = (fieldsOf) =>
    COMPASS_MESSAGES.filter((message) =>
        COMPASS_FIELDS.some((field) => fieldsOf(message)?.includes(field)),
    );

// Whether a compass is there: one that is not has all its samples at 0
export const hasReadings = (message) =>
    COMPASS_FIELDS.some((field) =>
        message[field]?.some((value) => value !== 0),
    );
