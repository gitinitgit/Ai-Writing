import { Navigate, Route, Routes } from "react-router-dom";
import CommonLayout from "./components/common/layout";
import Login from "./pages/login";
import Support from "./pages/support";
import Dashboard from "./pages/dashboard";
import Letters from "./pages/letters";
import Applications from "./pages/applications";
import Academics from "./pages/academics";
import SmartCompose from "./pages/smart-compose";
import { AuthGate } from "./context/auth";

export default function App() {
  return (
    <Routes>
      <Route element={<CommonLayout />}>
        <Route path="/" element={<Navigate to={"/login"} replace />} />
        <Route path="/login" element={<Login />} />

        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={
            <AuthGate>
              <Dashboard />
            </AuthGate>
          }
        />
        <Route
          path="/compose"
          element={
            <AuthGate>
              <SmartCompose />
            </AuthGate>
          }
        />
        <Route
          path="/support"
          element={
            <AuthGate>
              <Support />
            </AuthGate>
          }
        />
        <Route
          path="/letters"
          element={
            <AuthGate>
              <Letters />
            </AuthGate>
          }
        />
        <Route
          path="/applications"
          element={
            <AuthGate>
              <Applications />
            </AuthGate>
          }
        />
        <Route
          path="/academics"
          element={
            <AuthGate>
              <Academics />
            </AuthGate>
          }
        />

        <Route path="*" element={<div>Not found</div>} />
      </Route>
    </Routes>
  );
}
