import React, { useRef, useState } from "react";
import Modal from "@material-ui/core/Modal";
import Backdrop from "@material-ui/core/Backdrop";
import Fade from "@material-ui/core/Fade";
import {
  Button,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { T } from "../../lib/types/common";
import { Messages } from "../../lib/config";
import { LoginInput, Member, MemberInput } from "../../lib/types/member";
import MemberService from "../../services/MemberService";
import {
  sweetErrorHandling,
  sweetValidationError,
} from "../../lib/sweetAlert";
import "../../../css/signup.css";

interface AuthenticationModalProps {
  signupOpen: boolean;
  loginOpen: boolean;
  handleSignupClose: () => void;
  handleLoginClose: () => void;
  setSignupOpen: (open: boolean) => void;
  setLoginOpen: (open: boolean) => void;
  setAuthMember: (member: Member) => void;
}

export default function AuthenticationModal(props: AuthenticationModalProps) {
  const {
    signupOpen,
    loginOpen,
    handleSignupClose,
    handleLoginClose,
    setSignupOpen,
    setLoginOpen,
    setAuthMember,
  } = props;
  const [memberNick, setMemberNick] = useState<string>("");
  const [memberPhone, setMemberPhone] = useState<string>("");
  const [memberPassword, setMemberPassword] = useState<string>("");
  const [isLoginSubmitting, setIsLoginSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const loginRequestInFlight = useRef(false);

  /** HANDLERS **/
  const handleUsername = (e: T) => {
    console.log(e.target.value);
    setMemberNick(e.target.value);
  };

  const handleUserPhone = (e: T) => {
    setMemberPhone(e.target.value);
  };

  const handlePassword = (e: T) => {
    setMemberPassword(e.target.value);
  };

  const handlePasswordkeyDown = (e: T) => {
    if (e.key === "Enter" && signupOpen) {
      handleSignupRequest().then();
    } else if (e.key === "Enter" && loginOpen) {
      handleLoginRequest().then();
    }
  };

  const handleSignupRequest = async () => {
    try {
      const isFulfill = memberNick !== "" && memberPassword !== "";
      if (!isFulfill) throw new Error(Messages.error3);

      const signupInput: MemberInput = {
        memberNick: memberNick,
        memberPhone: memberPhone,
        memberPassword: memberPassword,
      };

      const member = new MemberService();
      const result = await member.signup(signupInput);

      setAuthMember(result);
      handleSignupClose();
    } catch (err) {
      handleSignupClose();
      sweetErrorHandling(err).then();
    }
  };

  const handleLoginRequest = async () => {
    if (loginRequestInFlight.current) return;

    const loginInput: LoginInput = {
      memberNick: memberNick.trim(),
      memberPassword,
    };

    if (!loginInput.memberNick || !loginInput.memberPassword.trim()) {
      setLoginOpen(false);
      await sweetValidationError(Messages.error3);
      return;
    }

    loginRequestInFlight.current = true;
    setIsLoginSubmitting(true);
    try {
      const member = new MemberService();
      const result = await member.login(loginInput);

      setAuthMember(result);
      setLoginOpen(false);
      setMemberNick("");
      setMemberPassword("");
    } catch (error: unknown) {
      setLoginOpen(false);
      await sweetErrorHandling(error);
    } finally {
      loginRequestInFlight.current = false;
      setIsLoginSubmitting(false);
    }
  };

  const renderAuthTabs = (active: "login" | "signup") => (
    <div className="auth-tabs" role="tablist" aria-label="Authentication form">
      <button
        type="button"
        role="tab"
        aria-selected={active === "login"}
        className={active === "login" ? "is-active" : ""}
        onClick={() => {
          handleSignupClose();
          setLoginOpen(true);
        }}
      >
        Login
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={active === "signup"}
        className={active === "signup" ? "is-active" : ""}
        onClick={() => {
          handleLoginClose();
          setSignupOpen(true);
        }}
      >
        Sign Up
      </button>
    </div>
  );

  return (
    <>
      <Modal
        aria-labelledby="auth-signup-title"
        className="auth-modal"
        open={signupOpen}
        onClose={handleSignupClose}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{ timeout: 250, className: "auth-backdrop" }}
      >
        <Fade in={signupOpen}>
          <Stack component="section" className="auth-dialog" role="dialog" aria-modal="true">
            <IconButton
              className="auth-close"
              aria-label="Close sign up"
              onClick={handleSignupClose}
              type="button"
            >
              <CloseIcon />
            </IconButton>
            <span className="auth-wordmark">ATHLEX</span>
            <h2 id="auth-signup-title">Create your account</h2>
            <p className="auth-subtitle">Start your journey with ATHLEX.</p>
            {renderAuthTabs("signup")}

            <div className="auth-form">
              <div className="auth-field">
                <label htmlFor="signup-member-nick">Username</label>
                <TextField
                  id="signup-member-nick"
                  className="auth-text-field"
                  fullWidth
                  variant="outlined"
                  placeholder="Enter your username"
                  value={memberNick}
                  onChange={handleUsername}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutlineIcon />
                      </InputAdornment>
                    ),
                  }}
                />
              </div>
              <div className="auth-field">
                <label htmlFor="signup-member-phone">Phone number</label>
                <TextField
                  id="signup-member-phone"
                  className="auth-text-field"
                  fullWidth
                  variant="outlined"
                  placeholder="Enter your phone number"
                  value={memberPhone}
                  onChange={handleUserPhone}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneIphoneIcon />
                      </InputAdornment>
                    ),
                  }}
                />
              </div>
              <div className="auth-field">
                <label htmlFor="signup-member-password">Password</label>
                <TextField
                  id="signup-member-password"
                  className="auth-text-field"
                  fullWidth
                  variant="outlined"
                  placeholder="Create a password"
                  type={showPassword ? "text" : "password"}
                  value={memberPassword}
                  onChange={handlePassword}
                  onKeyDown={handlePasswordkeyDown}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          onClick={() => setShowPassword((visible) => !visible)}
                          edge="end"
                          type="button"
                        >
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </div>
              <Button
                className="auth-submit"
                variant="contained"
                onClick={handleSignupRequest}
                type="button"
              >
                Create Account
              </Button>
            </div>
            <p className="auth-footer">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  handleSignupClose();
                  setLoginOpen(true);
                }}
              >
                Login
              </button>
            </p>
          </Stack>
        </Fade>
      </Modal>

      <Modal
        aria-labelledby="auth-login-title"
        className="auth-modal"
        open={loginOpen}
        onClose={handleLoginClose}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{ timeout: 250, className: "auth-backdrop" }}
      >
        <Fade in={loginOpen}>
          <Stack component="section" className="auth-dialog" role="dialog" aria-modal="true">
            <IconButton
              className="auth-close"
              aria-label="Close login"
              onClick={handleLoginClose}
              type="button"
            >
              <CloseIcon />
            </IconButton>
            <span className="auth-wordmark">ATHLEX</span>
            <h2 id="auth-login-title">Welcome back</h2>
            <p className="auth-subtitle">Log in to your ATHLEX account.</p>
            {renderAuthTabs("login")}

            <div className="auth-form">
              <div className="auth-field">
                <label htmlFor="login-member-nick">Username</label>
                <TextField
                  id="login-member-nick"
                  className="auth-text-field"
                  fullWidth
                  variant="outlined"
                  placeholder="Enter your username"
                  value={memberNick}
                  onChange={handleUsername}
                  disabled={isLoginSubmitting}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutlineIcon />
                      </InputAdornment>
                    ),
                  }}
                />
              </div>
              <div className="auth-field">
                <label htmlFor="login-member-password">Password</label>
                <TextField
                  id="login-member-password"
                  className="auth-text-field"
                  fullWidth
                  variant="outlined"
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  value={memberPassword}
                  onChange={handlePassword}
                  onKeyDown={handlePasswordkeyDown}
                  disabled={isLoginSubmitting}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          onClick={() => setShowPassword((visible) => !visible)}
                          edge="end"
                          type="button"
                          disabled={isLoginSubmitting}
                        >
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </div>
              <Button
                className="auth-submit"
                variant="contained"
                onClick={handleLoginRequest}
                disabled={isLoginSubmitting}
                type="button"
              >
                {isLoginSubmitting ? "Signing in..." : "Login"}
              </Button>
            </div>
            <p className="auth-footer">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  handleLoginClose();
                  setSignupOpen(true);
                }}
              >
                Sign Up
              </button>
            </p>
          </Stack>
        </Fade>
      </Modal>
    </>
  );
}
