
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import OrganizationPortal from "./pages/OrganizationPortal";
import ClientPortal from "./pages/ClientPortal";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/organization" element={<OrganizationPortal />} />
        <Route path="/client" element={<ClientPortal />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;


