import React from 'react';
import profile from '../assets/profile pic.png'
import shape from '../assets/Combined Shape.png'
import { useApp } from '../context/AppContext';

export default function Sidebar() {
  const { dark, setDark } = useApp();

  return (
    <>
      {/* ── MOBILE / TABLET: top navbar ── */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 h-[72px] md:h-[80px]
        bg-[#373B53] dark:bg-[#1E2139]
        flex items-center justify-between
         overflow-hidden">

        {/* Logo */}
        <div className="h-full aspect-square bg-purple flex items-center justify-center relative overflow-hidden rounded-br-[20px]">
          <div className="absolute  bottom-0 left-0 right-0 h-1/2 bg-purple-hover rounded-tl-[20px]" />
          <img className='z-[999]' src={shape} alt="" />
        </div>

        {/* Right: theme + avatar */}
        <div className="flex items-center h-full">
          <button
            onClick={() => setDark(d => !d)}
            aria-label="Toggle dark mode"
            className="px-6 h-full flex items-center hover:opacity-80 transition-opacity border-r border-[#494E6E]"
          >
            {dark ? (
              // <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              //   <circle cx="10" cy="10" r="4" fill="#858BB2"/>
              //   <g stroke="#858BB2" strokeWidth="1.5" strokeLinecap="round">
              //     <line x1="10" y1="1" x2="10" y2="3"/>
              //     <line x1="10" y1="17" x2="10" y2="19"/>
              //     <line x1="1" y1="10" x2="3" y2="10"/>
              //     <line x1="17" y1="10" x2="19" y2="10"/>
              //     <line x1="3.22" y1="3.22" x2="4.64" y2="4.64"/>
              //     <line x1="15.36" y1="15.36" x2="16.78" y2="16.78"/>
              //     <line x1="3.22" y1="16.78" x2="4.64" y2="15.36"/>
              //     <line x1="15.36" y1="4.64" x2="16.78" y2="3.22"/>
              //   </g>
              // </svg>
              <div className='h-3 w-3 bg-[#858BB2] rounded-[6px]'></div>

            ) : (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M19 10.79A9 9 0 1 1 9.21 1a7 7 0 0 0 9.79 9.79Z" fill="#858BB2"/>
              </svg>
            )}
          </button>
          <div className="px-6 h-full flex items-center">
            <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-transparent hover:border-purple transition-colors">
              {/* <img src="https://api.dicebear.com/7.x/thumbs/svg?seed=invoice&backgroundColor=b6e3f4"
                alt="User avatar" className="w-full h-full object-cover" /> */}
                <img src={profile} alt="" />
            </div>
          </div>
        </div>
      </header>

      {/* ── DESKTOP: left sidebar ── */}
      <aside className="hidden lg:flex fixed top-0 left-0 z-50
        w-[103px] h-screen
        bg-[#373B53] dark:bg-[#1E2139]
        flex-col items-center justify-between
        rounded-r-[20px] overflow-hidden">

        {/* Logo */}
        <div className="w-full">
          <div className="w-full aspect-square bg-purple rounded-r-[20px] flex items-center justify-center relative overflow-hidden">
            <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-purple-hover rounded-tl-[20px]" />
            <img className='z-[999]' src={shape} alt="" />
          </div>
        </div>

        {/* Bottom */}
        <div className="flex flex-col items-center gap-6 pb-6">
          <button onClick={() => setDark(d => !d)} aria-label="Toggle dark mode"
            className="p-2 rounded-full hover:opacity-80 transition-opacity">
            {dark ? (
              // <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              //   <circle cx="10" cy="10" r="4" fill="#858BB2"/>
              //   <g stroke="#858BB2" strokeWidth="1.5" strokeLinecap="round">
              //     <line x1="10" y1="1" x2="10" y2="3"/>
              //     <line x1="10" y1="17" x2="10" y2="19"/>
              //     <line x1="1" y1="10" x2="3" y2="10"/>
              //     <line x1="17" y1="10" x2="19" y2="10"/>
              //     <line x1="3.22" y1="3.22" x2="4.64" y2="4.64"/>
              //     <line x1="15.36" y1="15.36" x2="16.78" y2="16.78"/>
              //     <line x1="3.22" y1="16.78" x2="4.64" y2="15.36"/>
              //     <line x1="15.36" y1="4.64" x2="16.78" y2="3.22"/>
              //   </g>
              // </svg>
              // <img src={profile} alt="" />
              <div className='h-3 w-3 bg-[#858BB2] rounded-[6px]'></div>
            ) : (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M19 10.79A9 9 0 1 1 9.21 1a7 7 0 0 0 9.79 9.79Z" fill="#858BB2"/>
              </svg>
            )}
          </button>
          <div className="w-full h-px bg-[#494E6E]" />
          <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-transparent hover:border-purple transition-colors">
            <img src={profile} 
              alt="User avatar" className="w-full h-full object-cover" />
            {/* <img src="https://api.dicebear.com/7.x/thumbs/svg?seed=invoice&backgroundColor=b6e3f4"
              alt="User avatar" className="w-full h-full object-cover" /> */}
          </div>
        </div>
      </aside>
    </>
  );
}
