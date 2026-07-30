import { useNavigate, Navigate } from "react-router-dom";

import { motion } from "framer-motion";
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user"));


export default function LandingPage() {
    if (token && user) {
  if (user.role === "Admin") {
    return <Navigate to="/admin" replace />;
  }

  if (user.role === "Staff") {
    return <Navigate to="/staff" replace />;
  }

  return <Navigate to="/user" replace />;
}

  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#F8FBFF] via-[#EEF4FF] to-[#E6EEFF]">

      {/* Background Blur */}
      <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-[#29459B]/10 blur-3xl"></div>
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#5B7DE8]/10 blur-3xl"></div>

      {/* Logo */}

      <header className="absolute top-8 left-10 z-20">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#29459B] text-xl font-bold text-white shadow-md">
            S
          </div>

          <h1 className="text-3xl font-bold tracking-wide text-[#29459B]">
            Servix
          </h1>

        </div>

      </header>

      {/* Hero */}

      <main className="flex min-h-screen items-center justify-center px-6">

        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .8 }}
          className="max-w-4xl text-center"
        >

          <span className="rounded-full bg-[#E8F0FF] px-5 py-2 text-sm font-semibold text-[#29459B]">
            Smart Request Management Platform
          </span>

          <h1 className="mt-8 text-6xl font-extrabold leading-tight text-gray-900 md:text-7xl">

            Service Request
            <br />
            Management System

          </h1>

          <p className="mx-auto mt-8 max-w-3xl text-xl leading-9 text-gray-600">

            Simplify service request management with intelligent SLA tracking,
            automatic assignment and real-time monitoring, helping teams
            resolve issues faster while improving productivity and accountability.

          </p>

          <button
            onClick={() => navigate("/login")}
            className="mt-12 rounded-xl bg-[#29459B] px-9 py-4 text-lg font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-[#213A87] hover:shadow-xl"
          >
            Get Started →
          </button>

        </motion.div>

      </main>

    </div>
  );
}