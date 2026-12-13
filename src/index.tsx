import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./app/store";
import App from "./app/App";
import reportWebVitals from "./reportWebVitals";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { BrowserRouter as Router } from "react-router-dom";
import theme from "./app/MaterialTheme"; //ts-ignore
import ContextProvider from "./app/context/ContextProvider";
// import "./css/index.css";

// GLOBAL INTEGRATION
const container = document.getElementById("root")!;
const root = createRoot(container);
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <ContextProvider>
            <App />
          </ContextProvider>
        </Router>
      </ThemeProvider>
    </Provider>
  </React.StrictMode>,
);

reportWebVitals();
