import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "./router";
import ScrollToTop from "@/components/feature/ScrollToTop";
import AutoDonateDialog from "@/components/feature/AutoDonateDialog";
import { I18nextProvider } from "react-i18next";
import i18n from "./i18n";


function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <BrowserRouter basename={__BASE_PATH__}>
        <ScrollToTop />
        <AppRoutes />
        <AutoDonateDialog />
      </BrowserRouter>
    </I18nextProvider>
  );
}

export default App;