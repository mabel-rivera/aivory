
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Home from "./components/home/Home";
import Index from "./components/index/Index";
import SignIn from "./components/signIn/Sign-In";
import DashboardLayout from "./layouts/DashboardLayout";
import Pets from "./components/pets/Pets";
import MedicalHistory from "./components/medicalHistory/MedicalHistory";
import NewConsultation from "./components/newConsultation/NewConsultation";
import Owners from "./components/pets/Owners";

function App() {
  return (
    <Router>
      <Routes>
        {/* Rutas públicas: sin menú lateral */}
        <Route path="/" element={<Index />} />
        <Route path="/sign-in" element={<SignIn />} />

        {/* Rutas privadas/internas: con menú lateral */}
        <Route element={<DashboardLayout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/pets" element={<Pets />} />
          <Route path="/medicalHistory" element={<MedicalHistory />} />
          <Route path="/new_consultation" element={<NewConsultation />} />
          <Route path="/owners" element={<Owners />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
