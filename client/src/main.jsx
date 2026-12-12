import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import Auth from "./context/Auth";
import App from "./App";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./index.css";
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Auth>
      <App />
      <Toaster theme="dark" richColors />
    </Auth>
  </BrowserRouter>,
);
