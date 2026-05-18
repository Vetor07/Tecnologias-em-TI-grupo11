import React from "react";
import { Routes, Route } from "react-router-dom";
import CreateProfilePage from "../app/interests/page";
import { RequireProfileOnFirstLogin } from "./RequireProfileOnFirstLogin";
import HomePage from "../app/page";
import LoginPage from "../app/login/page";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route path="/interests" element={<CreateProfilePage />} />

      <Route
        path="/*"
        element={
          <RequireProfileOnFirstLogin>
            <HomePage />
          </RequireProfileOnFirstLogin>
        }
      />
    </Routes>
  );
}
