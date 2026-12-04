import { createBrowserRouter, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Reader from "./pages/Reader";
import Practice from "./pages/Practice";
import Admin from "./pages/Admin";

export const router = createBrowserRouter(
  [
    {
      path: "/",
      element: <Layout />,
      children: [
        { index: true, element: <Home /> },
        { path: "quran", element: <Reader /> },
        { path: "practice", element: <Practice /> },
        { path: "admin", element: <Admin /> },
        { path: "*", element: <Navigate to="/" replace /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, "") || "/" },
);
