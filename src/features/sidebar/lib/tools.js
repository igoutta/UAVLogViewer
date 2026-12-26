import { compassMessagesOf } from "@/features/widgets/lib/compassMessages.js";

const hasCompass = ({ messageTypes }) =>
    ("ATT" in messageTypes || "ATTITUDE" in messageTypes) &&
    compassMessagesOf((message) => messageTypes[message]?.expressions).length >
        0;

// The tool windows, by use: flag is what shows them in the store, and needs, the data without which
// they would be empty
const TOOLS = [
    { flag: "showAttitude", name: "Attitude", icon: "fa-plane-departure" },
    { flag: "showRcInputs", name: "RC Inputs", icon: "fa-gamepad" },
    {
        flag: "showParams",
        name: "Parameters",
        icon: "fa-sliders",
        needs: ({ params }) => Boolean(params),
    },
    {
        flag: "showMessages",
        name: "Messages",
        icon: "fa-comment",
        needs: ({ textMessages }) => textMessages.length > 0,
    },
    {
        flag: "showDeviceIDs",
        name: "Sensors",
        icon: "fa-microchip",
        // the ids of the sensors are parameters
        needs: ({ params }) => Boolean(params),
    },
    {
        flag: "showEkfHelper",
        name: "EKF Helper",
        icon: "fa-heart-pulse",
        needs: ({ messageTypes }) => "XKF4[0]" in messageTypes,
    },
    {
        flag: "showMagfit",
        name: "Mag Fit",
        icon: "fa-compass",
        needs: hasCompass,
    },
];

export const toolsFor = (state) =>
    TOOLS.filter(({ needs }) => !needs || needs(state));
