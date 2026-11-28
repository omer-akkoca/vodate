import { RouterProvider } from "react-router";
import { router } from "./navigation";

export default function App() {
  return <RouterProvider router={router} />;
}
