import { createElement } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import GuestRoute from "../components/GuestRoute";
import ProtectedRoute from "../components/ProtectedRoute";
import DashboardLayout from "../components/layout/DashboardLayout";
import AddContentScreen from "../screens/AddContentScreen";
import DashboardScreen from "../screens/DashboardScreen";
import LoginScreen from "../screens/LoginScreen";

const redirectToLogin = createElement(Navigate, {
  to: "/login",
  replace: true,
});

export const router = createBrowserRouter([
  { path: "/", element: redirectToLogin },
  {
    Component: GuestRoute,
    children: [{ path: "/login", Component: LoginScreen }],
  },
  {
    Component: ProtectedRoute,
    children: [
      {
        Component: DashboardLayout,
        children: [
          { path: "/dashboard", Component: DashboardScreen },
          { path: "/content/new", Component: AddContentScreen },
        ],
      },
    ],
  },
  { path: "*", element: redirectToLogin },
]);
