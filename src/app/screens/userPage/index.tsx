import { Avatar, Box, Container, Stack } from "@mui/material";
import { Settings } from "./Settings";
import { useGlobals } from "../../hooks/useGlobals"; //@ts-ignore
import "../../../css/userPage.css";
import { useHistory } from "react-router-dom";
import { serverApi } from "../../lib/config";

export default function UserPage() {
  const history = useHistory();
  const { authMember } = useGlobals();

  if (!authMember) history.push("/");
  return (
    <div className={"user-page"}>
      <Container className="user-page-container">
        <header className="user-page-heading">
          <span className="user-page-eyebrow">ATHLEX ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Manage your personal details and profile information.</p>
        </header>
        <Stack className={"my-page-frame"}>
          <Stack className={"my-page-left"}>
            <Box display={"flex"} flexDirection={"column"}>
              <Box className={"menu-name"}>Edit profile details</Box>
              <Box className={"menu-content"}>
                <Settings />
              </Box>
            </Box>
          </Stack>

          <Stack className={"my-page-right"}>
            <Box className={"order-info-box"}>
              <Box
                display={"flex"}
                flexDirection={"column"}
                alignItems={"center"}
              >
                <div className={"order-user-img"}>
                    <Avatar
                      src={
                        authMember?.memberImage
                          ? `${serverApi}/${authMember.memberImage}`
                          : undefined
                      }
                      className={"order-user-avatar"}
                      alt={`${authMember?.memberNick || "Member"} profile`}
                    >
                      {authMember?.memberNick?.slice(0, 1).toUpperCase() || "A"}
                    </Avatar>
                </div>
                <span className={"order-user-name"}>
                  {authMember?.memberNick}
                </span>
                <span className={"order-user-prof"}>
                  {authMember?.memberType}
                </span>
                <span className={"order-user-prof"}>
                  {authMember?.memberAddress
                    ? authMember.memberAddress
                    : "no address"}
                </span>
              </Box>
              <p className={"user-desc"}>
                {authMember?.memberDesc
                  ? authMember?.memberDesc
                  : "no description"}
              </p>
            </Box>
          </Stack>
        </Stack>
      </Container>
    </div>
  );
}
