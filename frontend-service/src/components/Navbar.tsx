import DarkModeToggle from "./DarkModeToggle";
import { ImageDown } from "lucide-react";

export default function Navbar() {

  return (
    <nav className="w-full border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
      <div className="container md:px-0 px-2 max-w-7xl mx-auto py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ImageDown size={25} />
          <span className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">
            JPEG Compressor
          </span>
        </div>
        <DarkModeToggle />
      </div>
    </nav>
  );
}
