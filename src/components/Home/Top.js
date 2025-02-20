"use client";
import React, { useState } from "react";
import { HoveredLink, Menu, MenuItem } from "../ui/navbar-menu";
import { cn } from "@/lib/utils";

// export function Top() {
//   return (
//     <div className="flex items-center bg-orange-500 p-9 rounded-full border-collapse">
//       {/* <Navbar className="top-10" /> */}
      
//       <p className="text-black dark:text-white font-serif text-2xl">
//         Swiggy
//       </p>
//     </div>
//   );
// }

// function Navbar({ className }) {
//   const [active, setActive] = useState(null);

//   return (
//     <div className={cn("fixed top-10 inset-x-0 max-w-2xl mx-auto z-50 items-center justify-center", className)}>
//       <Menu setActive={setActive}>
//         <a href="#" 
//            className="text-black dark:text-white transition-all duration-300 hover:text-gray-500"
//            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
//         >
//           Home
//         </a>

//         <MenuItem setActive={setActive} active={active} item="Pricing">
//           <div className="flex flex-col space-y-4 text-sm">
//             <HoveredLink href="/hobby">Hobby</HoveredLink>
//             <HoveredLink href="/individual">Individual</HoveredLink>
//             <HoveredLink href="/team">Team</HoveredLink>
//             <HoveredLink href="/enterprise">Enterprise</HoveredLink>
//           </div>
//         </MenuItem>

//       </Menu>
//     </div>
//   );
// }

import { FloatingNav } from "../ui/floating-navbar";
import { IconHome, IconMessage, IconUser } from "@tabler/icons-react";
export function FloatingNavDemo({setIsSidebarHovered}) {
  const navItems = [
    {
      name: "Home",
      link: "/",
      icon: <IconHome className="h-4 w-4 text-neutral-500 dark:text-white" />,
    },
    {
      name: "About",
      link: "/about",
      icon: <IconUser className="h-4 w-4 text-neutral-500 dark:text-white" />,
    },
    {
      name: "Contact",
      link: "/contact",
      icon: (
        <IconMessage className="h-4 w-4 text-neutral-500 dark:text-white" />
      ),
    },
  ];
  return (
    (<div className="relative  w-full">
      <FloatingNav navItems={navItems} />
      <DummyContent setIsSidebarHovered={setIsSidebarHovered}/>
    </div>)
  );
}
const DummyContent = ({setIsSidebarHovered}) => {
  return (
        <div className="bg-orange-500 dark:bg-black relative border border-neutral-200 dark:border-white/[0.2] rounded-full h-32 flex justify-center items-center">
          <p className="dark:text-white text-blue-500 text-center text-4xl font-bold">
            Swiggy
          </p>
          <div className="inset-0 absolute bg-grid-black/[0.1] dark:bg-grid-white/[0.2]" />
        </div>
      );
};
