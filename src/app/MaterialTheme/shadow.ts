import { Shadows } from "@mui/material/styles";

const softShadow = "0 4px 16px rgb(41 52 61 / 8%)";

const shadows = ["none", ...Array(24).fill(softShadow)] as Shadows;

export default shadows;
