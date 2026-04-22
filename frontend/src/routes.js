import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import AddProduct from "./pages/AddProduct";
import Orders from "./pages/Orders";
import OrderDetails from "./pages/OrderDetails";
import OrderItems from "./pages/OrderItems";
import Payments from "./pages/Payments";
import Billing from "./pages/Billing";
import Users from "./pages/Users";
import AddUser from "./pages/AddUser";
import UserProducts from "./pages/UserProducts";
import Register from "./pages/Register";
import Inventory from "./pages/Inventory";
import Settings from "./pages/Settings";
import Security from "./pages/Security";
import Suppliers from "./pages/Suppliers";
import ProfitChart from "./pages/ProfitChart";
import StaffDashboard from "./pages/StaffDashboard";

import ProtectedRoute from "./components/ProtectedRoute";

const routes = [
    {
        path: "/",
        element: <Login />
    },
    {
        path: "/register",
        element: <Register />
    },
    {
        path: "/dashboard",
        element: (
          <ProtectedRoute allowedRoles={["Admin", "Manager"]}>
            <Dashboard />
          </ProtectedRoute>
        )
    },
    {
        path: "/products",
        element: (
          <ProtectedRoute allowedRoles={["Admin", "Manager", "Staff"]}>
            <Products />
          </ProtectedRoute>
        )
    },
    {
        path: "/inventory",
        element: (
          <ProtectedRoute allowedRoles={["Admin", "Staff", "Manager"]}>
            <Inventory />
          </ProtectedRoute>
        )
    },
    {
        path: "/add-product",
        element: (
          <ProtectedRoute allowedRoles={["Admin", "Manager"]}>
            <AddProduct />
          </ProtectedRoute>
        )
    },
    {
        path: "/orders",
        element: (
          <ProtectedRoute allowedRoles={["Admin", "Staff", "User", "Manager"]}>
            <Orders />
          </ProtectedRoute>
        )
    },
    {
        path: "/order-details/:id",
        element: (
          <ProtectedRoute allowedRoles={["Admin", "Staff", "Manager"]}>
            <OrderDetails />
          </ProtectedRoute>
        )
    },
    {
        path: "/order-items",
        element: (
          <ProtectedRoute allowedRoles={["Admin", "Staff", "Manager"]}>
            <OrderItems />
          </ProtectedRoute>
        )
    },
    {
        path: "/payments",
        element: (
          <ProtectedRoute allowedRoles={["Admin", "Manager", "Staff"]}>
            <Payments />
          </ProtectedRoute>
        )
    },
    {
        path: "/billing",
        element: (
          <ProtectedRoute allowedRoles={["Admin", "Staff", "User"]}>
            <Billing />
          </ProtectedRoute>
        )
    },
    {
        path: "/users",
        element: (
          <ProtectedRoute allowedRoles={["Admin", "Manager"]}>
            <Users />
          </ProtectedRoute>
        )
    },
    {
        path: "/add-user",
        element: (
          <ProtectedRoute allowedRoles={["Admin", "Manager"]}>
            <AddUser />
          </ProtectedRoute>
        )
    },
    {
        path: "/user-products",
        element: (
          <ProtectedRoute allowedRoles={["User"]}>
            <UserProducts />
          </ProtectedRoute>
        )
    },
    {
        path: "/settings",
        element: (
          <ProtectedRoute allowedRoles={["Admin", "Manager"]}>
            <Settings />
          </ProtectedRoute>
        )
    },
    {
        path: "/security",
        element: (
          <ProtectedRoute allowedRoles={["Admin", "Manager"]}>
            <Security />
          </ProtectedRoute>
        )
    },
    {
        path: "/suppliers",
        element: (
          <ProtectedRoute allowedRoles={["Admin", "Manager"]}>
            <Suppliers />
          </ProtectedRoute>
        )
    },
    {
        path: "/profit-chart",
        element: (
          <ProtectedRoute allowedRoles={["Admin", "Manager"]}>
            <ProfitChart />
          </ProtectedRoute>
        )
    },
    {
        path: "/staff-dashboard",
        element: (
          <ProtectedRoute allowedRoles={["Staff"]}>
            <StaffDashboard />
          </ProtectedRoute>
        )
    }
];

export default routes;