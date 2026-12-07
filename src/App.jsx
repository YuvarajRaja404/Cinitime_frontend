import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import { ACCESS } from "./auth/access.js";

import Home from "./pages/Home.jsx";
import Explore from "./pages/Explore.jsx";
import News from "./pages/News.jsx";
import Auditions from "./pages/Auditions.jsx";
import Movies from "./pages/Movies.jsx";
import Projects from "./pages/Projects.jsx";
import Policies from "./pages/Policies.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Profile from "./pages/Profile.jsx";
import ActorProfile from "./pages/ActorProfile.jsx";
import Plans from "./pages/Plans.jsx";
import PostRequirement from "./pages/PostRequirement.jsx";
import Shortlist from "./pages/Shortlist.jsx";
import MyRequirements from "./pages/MyRequirements.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";
import AdminRequirements from "./pages/AdminRequirements.jsx";
import AdminNews from "./pages/AdminNews.jsx";
import AdminMovies from "./pages/AdminMovies.jsx";
import NotFound from "./pages/NotFound.jsx";

// Roles for each protected path come from auth/access.js.
const guard = (path, el) => <ProtectedRoute roles={ACCESS[path]}>{el}</ProtectedRoute>;

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Open to everyone */}
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/news" element={<News />} />
        <Route path="/auditions" element={<Auditions />} />
        <Route path="/movies" element={<Movies />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/policies" element={<Policies />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Any logged-in user */}
        <Route path="/actors/:id" element={<ProtectedRoute><ActorProfile /></ProtectedRoute>} />

        {/* Actor */}
        <Route path="/profile" element={guard("/profile", <Profile />)} />
        <Route path="/plans" element={guard("/plans", <Plans />)} />

        {/* Recruiter */}
        <Route path="/post" element={guard("/post", <PostRequirement />)} />
        <Route path="/shortlist" element={guard("/shortlist", <Shortlist />)} />
        <Route path="/my-requirements" element={guard("/my-requirements", <MyRequirements />)} />

        {/* Admin */}
        <Route path="/admin" element={guard("/admin", <AdminDashboard />)} />
        <Route path="/admin/users" element={guard("/admin/users", <AdminUsers />)} />
        <Route path="/admin/requirements" element={guard("/admin/requirements", <AdminRequirements />)} />
        <Route path="/admin/news" element={guard("/admin/news", <AdminNews />)} />
        <Route path="/admin/movies" element={guard("/admin/movies", <AdminMovies />)} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
