import axios from "axios";
import Swal, { SweetAlertOptions } from "sweetalert2";
import { Messages } from "./config"; //@ts-ignore
import "../../css/sweetAlert.css";

const defaultErrorMessage = Messages.error1;
const defaultNetworkMessage =
  "We couldn't connect to the server. Check your connection and try again.";
const defaultAuthMessage = Messages.error2;
const defaultValidationMessage = Messages.error3;
const defaultStockMessage =
  "There isn't enough stock to fulfill this quantity.";

let activeAlertPromise: ReturnType<typeof Swal.fire> | null = null;

const modalStyle: SweetAlertOptions = {
  background: "#F4F6F7",
  color: "#252B30",
  buttonsStyling: false,
  reverseButtons: true,
  customClass: {
    popup: "athlex-alert-popup",
    title: "athlex-alert-title",
    htmlContainer: "athlex-alert-message",
    confirmButton: "athlex-alert-confirm",
    cancelButton: "athlex-alert-cancel",
  },
};

function fireAlert(options: SweetAlertOptions): ReturnType<typeof Swal.fire> {
  if (activeAlertPromise && Swal.isVisible()) return activeAlertPromise;

  //@ts-ignore
  const alertPromise = Swal.fire({ ...modalStyle, ...options });
  activeAlertPromise = alertPromise;
  void alertPromise.then(
    () => {
      if (activeAlertPromise === alertPromise) activeAlertPromise = null;
    },
    () => {
      if (activeAlertPromise === alertPromise) activeAlertPromise = null;
    },
  );
  return alertPromise;
}

function getErrorStatus(error: unknown): number | undefined {
  //@ts-ignore
  if (axios.isAxiosError<unknown>(error)) return error.response?.status;
  if (!error || typeof error !== "object") return undefined;

  const record = error as Record<string, unknown>;
  if (typeof record.status === "number") return record.status;
  if (record.response && typeof record.response === "object") {
    const response = record.response as Record<string, unknown>;
    if (typeof response.status === "number") return response.status;
  }
  return undefined;
}

function getErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;
  const record = error as Record<string, unknown>;
  const response = record.response;
  const data =
    response && typeof response === "object"
      ? (response as Record<string, unknown>).data
      : undefined;
  if (!data || typeof data !== "object") return undefined;
  const code = (data as Record<string, unknown>).code;
  return typeof code === "string" ? code.toLowerCase() : undefined;
}

export async function sweetErrorHandling(
  error: unknown,
  fallbackMessage: string = defaultErrorMessage,
): Promise<void> {
  const status = getErrorStatus(error);
  const code = getErrorCode(error);

  //@ts-ignore
  if (axios.isAxiosError<unknown>(error) && !error.response) {
    await sweetNetworkError();
    return;
  }
  if (status === 502 || status === 503 || status === 504) {
    await sweetNetworkError(
      "The server is temporarily unavailable. Please try again shortly.",
    );
    return;
  }
  if (code?.includes("stock")) {
    await sweetStockError();
    return;
  }
  if (status === 401 || status === 403) {
    await sweetAuthError(
      status === 401
        ? defaultAuthMessage
        : "You don't have permission to perform this action.",
    );
    return;
  }
  if (status === 400 || status === 422) {
    await sweetValidationError();
    return;
  }

  const message =
    status === 404
      ? "The requested information could not be found."
      : fallbackMessage;
  await fireAlert({
    icon: "error",
    iconColor: "#B96B6B",
    title: "Something went wrong",
    text: message,
    confirmButtonText: "OK",
  });
}

export async function sweetNetworkError(
  message: string = defaultNetworkMessage,
): Promise<void> {
  await fireAlert({
    icon: "error",
    iconColor: "#B96B6B",
    title: "Connection problem",
    text: message,
    confirmButtonText: "Try again",
  });
}

export async function sweetAuthError(
  message: string = defaultAuthMessage,
): Promise<void> {
  await fireAlert({
    icon: "error",
    iconColor: "#B96B6B",
    title: "Sign-in required",
    text: message,
    confirmButtonText: "OK",
  });
}

export async function sweetValidationError(
  message: string = defaultValidationMessage,
): Promise<void> {
  await fireAlert({
    icon: "warning",
    iconColor: "#8CA878",
    title: "Check your information",
    text: message,
    confirmButtonText: "OK",
  });
}

export async function sweetStockError(
  message: string = defaultStockMessage,
): Promise<void> {
  await fireAlert({
    icon: "error",
    iconColor: "#B96B6B",
    title: "Not enough stock",
    text: message,
    confirmButtonText: "OK",
  });
}

export async function sweetSuccessAlert(
  message: string,
  duration: number = 2200,
): Promise<void> {
  await fireAlert({
    toast: true,
    position: "top-end",
    icon: "success",
    iconColor: "#6F8D5F",
    title: message,
    showConfirmButton: false,
    timer: duration,
    timerProgressBar: true,
    customClass: {
      popup: "athlex-alert-toast",
      title: "athlex-alert-toast-title",
    },
  });
}

export async function sweetConfirmAlert(
  message: string,
  title: string = "Please confirm",
): Promise<boolean> {
  const result = await fireAlert({
    icon: "question",
    iconColor: "#8CA878",
    title,
    text: message,
    showCancelButton: true,
    confirmButtonText: "Continue",
    cancelButtonText: "Cancel",
    focusCancel: true,
  });
  return result.isConfirmed;
}

export async function sweetWarningAlert(
  message: string,
  title: string = "Please note",
): Promise<void> {
  await fireAlert({
    icon: "warning",
    iconColor: "#8CA878",
    title,
    text: message,
    confirmButtonText: "OK",
  });
}

// Backward-compatible helpers retained for existing imports.
export async function sweetTopSuccessAlert(
  message: string,
  duration: number = 2000,
): Promise<void> {
  await sweetSuccessAlert(message, duration);
}

export async function sweetTopSmallSuccessAlert(
  message: string,
  duration: number = 2000,
): Promise<void> {
  await sweetSuccessAlert(message, duration);
}

export async function sweetFailureProvider(
  message: string,
  showButton: boolean = false,
  forwardUrl: string = "",
): Promise<void> {
  await fireAlert({
    icon: "error",
    iconColor: "#B96B6B",
    title: message,
    showConfirmButton: showButton,
    confirmButtonText: "OK",
  });
  if (forwardUrl) window.location.replace(forwardUrl);
}
