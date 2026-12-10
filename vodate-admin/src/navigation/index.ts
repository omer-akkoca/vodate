import { createElement } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import GuestRoute from "../components/GuestRoute";
import ProtectedRoute from "../components/ProtectedRoute";
import DashboardLayout from "../components/layout/DashboardLayout";
import AddContentScreen from "../screens/AddContentScreen";
import CategoriesScreen from "../screens/CategoriesScreen";
import CategoryDetailScreen from "../screens/CategoryDetailScreen";
import DashboardScreen from "../screens/DashboardScreen";
import EventDetailScreen from "../screens/EventDetailScreen";
import EventsScreen from "../screens/EventsScreen";
import LoginScreen from "../screens/LoginScreen";
import NewCategoryScreen from "../screens/NewCategoryScreen";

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
          { path: "/categories", Component: CategoriesScreen },
          { path: "/categories/new", Component: NewCategoryScreen },
          { path: "/categories/:id", Component: CategoryDetailScreen },
          { path: "/events", Component: EventsScreen },
          { path: "/events/:id", Component: EventDetailScreen },
        ],
      },
    ],
  },
  { path: "*", element: redirectToLogin },
]);
