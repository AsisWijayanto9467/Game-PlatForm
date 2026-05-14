import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import Home from "./pages/Shared/Home";
import DiscoverGames from "./pages/games/DiscoverGames";
import DetailGame from "./pages/games/DetailGame";
import UserProfile from "./pages/User/UserProfile";
import ListAdmin from "./pages/Admin/ListAdmin";
import ListUser from "./pages/Admin/ListUser";
import ManageGames from "./pages/Developer/ManageGames";
import ProtectedRoute from "./services/ProtectedRoute";
import GameScore from "./pages/games/GameScore";
import Reports from "./pages/Admin/Report";


export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          element={
            <ProtectedRoute allowedRoles={["admin", "developer", "player"]} />
          }
        >
            <Route path="/home" element={<Home />} />
            <Route path="/games" element={<DiscoverGames />} />
            <Route path="/games/:slug" element={<DetailGame />} />
            <Route path="/games/:slug/scores" element={<GameScore />} />
            <Route path="/profile/:username" element={<UserProfile />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin/list" element={<ListAdmin />} />
            <Route path="/admin/users" element={<ListUser />} />
            <Route path="/admin/reports" element={<Reports />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["developer"]} />}>
            <Route path="/manage-games" element={<ManageGames />} />
            <Route path="/manage-games/:slug" element={<ManageGames />} />
        </Route>
      </Routes>
    </Router>
  );
}
