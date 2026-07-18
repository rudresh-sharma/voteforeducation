import React from "react";

export default function Footer() {
  return (
    <footer className="bg-white text-gray-500 py-12 border-t border-gray-100">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono tracking-widest uppercase space-y-4 sm:space-y-0">
        <div>
          <span>© 2026 EXAM INTEGRITY COALITION. ALL RIGHTS RESERVED.</span>
        </div>
        <div className="flex items-center space-x-6 text-gray-400">
          <span>SECURE DATABASE</span>
          <span>CIVIC INQUIRY</span>
        </div>
      </div>
    </footer>
  );
}
