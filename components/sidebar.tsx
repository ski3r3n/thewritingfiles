"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { FiHome, FiMenu, FiX } from "react-icons/fi";
import { CgNotes } from "react-icons/cg";
import { PiSignOutBold } from "react-icons/pi";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();

async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    alert("Error signing out: " + error.message);
  } else {
    alert("Successfully signed out!");
    window.location.href = "/"; // Redirect to login page on successful logout
  }
}
export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const linkClass = (href: string) =>
    `flex items-center px-4 py-2 rounded w-full
    ${
      pathname === href
        ? "bg-mist-900 text-white"
        : "text-mist-400 hover:text-white"
    }`;

  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="md:hidden fixed top-4 left-4 z-30 text-mist-400 hover:text-white"
        aria-label="Open sidebar"
      >
        <FiMenu size={24} />
      </button>

      {isOpen && (
        <div
          onClick={closeSidebar}
          className="md:hidden fixed inset-0 bg-black/50 z-40"
        />
      )}

      <div
        className={`fixed md:static top-0 left-0 min-w-64 h-screen bg-mist-800 text-mist-400 justify-center flex flex-col p-5 z-50 transition-transform duration-200 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          onClick={closeSidebar}
          className="md:hidden self-end mb-2 text-mist-400 hover:text-white"
          aria-label="Close sidebar"
        >
          <FiX size={24} />
        </button>

        <h2 className="text-2xl font-bold mb-5 mt-auto text-white ml-4">
          thewritingfiles
        </h2>

        <ul className="mb-auto">
          <li className="text-lg mb-3 w-full">
            <Link
              href="/dashboard"
              className={linkClass("/dashboard")}
              onClick={closeSidebar}
            >
              <FiHome className="mr-3" />
              Home
            </Link>
          </li>

          <li className="text-lg mb-3 w-full">
            <Link
              href="/dashboard/write"
              className={linkClass("/dashboard/write")}
              onClick={closeSidebar}
            >
              <CgNotes className="mr-3" />
              Write
            </Link>
          </li>

          <li className="text-lg mb-3 w-full">
            <button
              onClick={signOut}
              className="flex items-center px-4 py-2 rounded w-full text-mist-400 hover:text-white cursor-pointer"
            >
              <PiSignOutBold className="mr-3" />
              Logout
            </button>
          </li>
        </ul>
      </div>
    </>
  );
}
