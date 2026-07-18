import React from "react";
import { LogIn, LogOut, User as UserIcon } from "lucide-react";
import { User } from "firebase/auth";

interface HeaderProps {
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

export default function Header({ user, onSignIn, onSignOut }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
        
        {/* Elegant Wordmark */}
        <div 
          className="flex items-center space-x-2 cursor-pointer" 
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-gray-950 uppercase">
            VOTE FOR<span className="text-indigo-600 font-extrabold"> EDUCATION</span>
          </span>
          <div className="h-1.5 w-1.5 rounded-full bg-indigo-600 animate-pulse ml-1 hidden sm:block"></div>
        </div>

        {/* Auth status */}
        <div className="flex items-center">
          {user && !user.isAnonymous ? (
            <div className="flex items-center space-x-2 bg-gray-50 border border-gray-200 px-2.5 py-1.5 rounded-lg">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || "User"}
                  className="h-5 w-5 rounded-full border border-gray-300"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <UserIcon className="h-4 w-4 text-gray-600" />
              )}
              <span className="hidden sm:inline font-mono font-bold text-[10px] text-gray-700 uppercase tracking-wider truncate max-w-[100px]">
                {user.displayName?.split(" ")[0]}
              </span>
              <button
                onClick={onSignOut}
                title="Sign Out"
                className="p-0.5 text-gray-400 hover:text-indigo-600 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onSignIn}
              className="flex items-center space-x-1.5 bg-gray-950 text-white hover:bg-gray-800 rounded-lg px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <LogIn className="h-3 w-3" />
              <span>Sign In with Google</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
