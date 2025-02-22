"use client";
import { useState } from 'react';
import { FloatingNavDemo, Top } from '../components/Home/Top';
import { Categories } from '../components/Home/Categories';
import { InfiniteMovingCards } from '@/components/infinite-moving-cards';
import { BreakFast } from '@/components/Home/BreakFast';
import {SideBar} from '../components/Home/SideBar'
import { FrontPage, TypewriterEffectSmoothDemo } from '@/components/Start/FrontPage';
import { MainPage } from '@/components/Auth/MainPage';

export default function Home() {
  // const [activeTab, setActiveTab] = useState('Delivery');
  // const [isSidebarHovered,setIsSidebarHovered] = useState(true);

  return (
    // <div className="flex bg-white transition-all duration-300">
    //   {/* Sidebar Component */}
    //   <SideBar setIsSidebarHovered={setIsSidebarHovered} />

    //   {/* Main Content */}
    //   <div
    //     className={`flex-1 p-6 transition-all duration-300 ${
    //       isSidebarHovered ? "ml-72" : "ml-7"
    //     }`}
    //   >
    //     {/* <Top /> */}
    //     <FloatingNavDemo setIsSidebarHovered={setIsSidebarHovered}/>
    //     <Categories />
    //     <InfiniteMovingCards />
    //     <BreakFast />
    //   </div>
    // </div>
    <div className='flex bg-white transition-all duration-300'>
      {/* <FrontPage /> */}
      <MainPage />
    </div>
  );
}
