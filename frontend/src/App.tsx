import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Home } from "./pages/home/Home";
import { Login } from "./pages/login/Login";
import { Register } from "./pages/register/Register";
import { GuestRoute, ProtectedRoute } from "./routes/guards";
import { AppLayout } from "./layouts/App.layout.tsx";
import { Profile } from "./pages/profile/Profile.tsx";
import { Tasks } from "./pages/tasks/Tasks.tsx";
import { Shop } from "./pages/shop/Shop.tsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          {/* Todas as telas autenticadas dividem o layout com a sidebar. */}
          <Route element={<AppLayout />}>
            <Route path="/home" element={<Home />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>

        {/* Qualquer outro endereço cai na Home (ou no login, se não houver sessão). */}
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
