import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import TopBar from "./components/TopBar";
import RouteProtegee from "./components/RouteProtegee";
import ClientMenu from "./pages/ClientMenu";
import ClientSuivi from "./pages/ClientSuivi";
import LoginStaff from "./pages/LoginStaff";
import CaissiereDashboard from "./pages/CaissiereDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import MenuVitrine from "./pages/MenuVitrine";
import DevisEvenement from "./pages/DevisEvenement";
import QRCodes from "./pages/QRCodes";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import BoutonHautDePage from "./components/BoutonHautDePage";
import { enPeriodeDesFetes } from "./components/BanniereNoel";

export default function App() {
  // Fond des fêtes sur les côtés de la page (1er décembre → 6 janvier), voir index.css
  useEffect(() => {
    document.body.classList.toggle("saison-fetes", enPeriodeDesFetes());
  }, []);

  return (
    <>
      <TopBar />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<ClientMenu />} />
          <Route path="/menu" element={<MenuVitrine />} />
          <Route path="/devis" element={<DevisEvenement />} />
          <Route path="/suivi/:id" element={<ClientSuivi />} />
          <Route path="/staff/login" element={<LoginStaff />} />
          <Route
            path="/caisse"
            element={
              <RouteProtegee rolesAutorises={["caissiere", "admin"]}>
                <CaissiereDashboard />
              </RouteProtegee>
            }
          />
          <Route
            path="/admin"
            element={
              <RouteProtegee rolesAutorises={["admin"]}>
                <AdminDashboard />
              </RouteProtegee>
            }
          />
          <Route
            path="/staff/qr-codes"
            element={
              <RouteProtegee rolesAutorises={["caissiere", "admin"]}>
                <QRCodes />
              </RouteProtegee>
            }
          />
        </Routes>
      </main>
      <Footer />
      <CartDrawer />
      <BoutonHautDePage />
    </>
  );
}
