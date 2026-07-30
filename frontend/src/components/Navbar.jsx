import { useState } from "react";
import { Link} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";
export default function Navbar({
  user,
  admin = false,
  setTab,
}) {
const [open, setOpen] = useState(false);


const { logout } = useAuth();

const handleLogout = () => {
  logout();

  window.location.href = "/";
};

return ( <nav className="relative z-20 bg-white py-4 shadow-sm"> <div className="container-shell flex items-center justify-between"> <Link to="/user" className="flex items-center gap-2"> <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-700 text-xl font-bold text-white">
S </span>


      <span className="text-2xl font-bold text-gray-900">
        Servix
      </span>
    </Link>

    <div className="flex items-center gap-4">

       <NotificationBell />
      <div className="relative">
        <button
          onClick={() => setOpen((value) => !value)}
          className="flex items-center gap-2 text-left"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-700 text-sm font-semibold text-white">
            {user?.name?.[0]?.toUpperCase() || "U"}
          </span>

          <span className="hidden sm:block">
           <span className="block text-sm font-medium text-gray-900">
              {user?.name}
            </span>

            <span className="block text-xs text-gray-500">
              {user?.role}
            </span>
          </span>
        </button>

        {open && (
         <div className="absolute right-0 top-12 w-48 rounded-lg border border-gray-200 bg-white p-2 shadow-lg">
            <div className="space-y-1">
<button
  onClick={() => {
    setOpen(false);

    if (setTab) {
      setTab("profile");
    }
  }}
  className="w-full rounded px-3 py-2 text-left text-sm hover:bg-gray-100"
>
  Profile
</button>
              <button
                onClick={handleLogout}
                className="w-full rounded px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-slate-700"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
</nav>


);
}
