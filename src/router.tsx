import { createBrowserRouter, Navigate } from "react-router-dom";

import { Layout } from "./components/common/Layout";

import Dashboard from "./pages/Dashboard";
import Rooms from "./pages/Rooms";
import Tenants from "./pages/Tenants";
import Contracts from "./pages/Contracts";
import ContractDetail from "./pages/Contracts/ContractDetail";
import RoomDetail from "./pages/Rooms/RoomDetail";
import Bills from "./pages/Bills";

import MyRoom from "./pages/Users/MyRoom";
import MyContract from "./pages/Users/MyContract";
import MyBill from "./pages/Users/MyBill";

import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import RequireRole from "./components/auth/RequireRole";

export const router = createBrowserRouter([
  // AUTH
  {
    path: "/login",
    element: <Login />,
  },

  {
    path: "/register",
    element: <Register />,
  },

  // MAIN APP
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),

    children: [
      {
        index: true,
        element: <Navigate to="/my-room" replace />,
      },

      // ================= ADMIN =================
      {
        element: (
          <RequireRole role="Admin" />
        ),

        children: [
          {
            path: "dashboard",
            element: <Dashboard />,
          },

          {
            path: "tenants",
            element: <Tenants />,
          },
        ],
      },

      // ================= SHARED =================
      {
        path: "rooms",
        element: <Rooms />,
      },

      {
        path: "rooms/:id",
        element: <RoomDetail />,
      },

      {
        path: "contracts",
        element: <Contracts />,
      },

      {
        path: "contracts/:id",
        element: <ContractDetail />,
      },

      {
        path: "bills",
        element: <Bills />,
      },

      {
        path: "my-room",
        element: <MyRoom />,
      },
      {
        path: "my-contract",
        element:<MyContract />
      },
      {
        path: "my-bill",
        element: <MyBill />
      }
      
    ],
  },
]);