import { LogOut, FolderKanban } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";

export function Navbar() {
  const { username, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="h-14 border-b border-gray-800 bg-gray-950 flex items-center justify-between px-6">
      <div className="flex items-center gap-2 text-indigo-400 font-semibold text-lg cursor-pointer" onClick={() => navigate("/")}>
        <FolderKanban size={22} />
        ProjectFlow
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-400">{username}</span>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-200 transition-colors"
        >
          <LogOut size={16} />
          Salir
        </button>
      </div>
    </nav>
  );
}
