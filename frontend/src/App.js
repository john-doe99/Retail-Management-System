import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import routes from "./routes";
import Sidebar from "./components/Sidebar";
import { AuthProvider, AuthContext } from "./context/AuthContext";
import { useContext } from "react";
import "./App.css";

function AppLayout() {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const hideSidebar = location.pathname === '/' || location.pathname === '/register';

  return (
    <div className="app-layout">
      {!hideSidebar && <Sidebar />}
      <main className="main-content" style={{ marginLeft: (!hideSidebar && user) ? '260px' : '0' }}>
        <Routes>
          {routes.map((route, index) => (
            <Route
              key={index}
              path={route.path}
              element={route.element}
            />
          ))}
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;