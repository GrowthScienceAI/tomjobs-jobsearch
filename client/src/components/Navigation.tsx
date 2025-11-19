import { Link, useLocation } from "wouter";
import { APP_TITLE } from "@/const";
import { Search } from "lucide-react";

export default function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/">
            <span className="flex items-center gap-2 font-bold text-xl text-slate-900 hover:text-primary transition-colors cursor-pointer">
              <Search className="h-6 w-6" />
              {APP_TITLE}
            </span>
          </Link>

          {/* Simple tagline */}
          <div className="text-sm text-slate-600">
            Search across multiple job boards in one place
          </div>
        </div>
      </div>
    </nav>
  );
}
