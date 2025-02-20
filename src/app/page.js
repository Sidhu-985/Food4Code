"use client";
import { useState } from 'react';
import { HeaderTabs } from '../components/Home/HeaderTabs';
import { Top } from '../components/Home/Top';
import { Categories } from '../components/Home/Categories';
import { InfiniteMovingCards } from '@/components/infinite-moving-cards';
import { BreakFast } from '@/components/Home/BreakFast';

export default function Home() {
  const [activeTab, setActiveTab] = useState('Delivery');

  return (
    <div className='bg-white'>
      <Top />
      <HeaderTabs activeTab={activeTab} setActiveTab={setActiveTab}/>
      <Categories />
      <InfiniteMovingCards />
      <BreakFast />
    </div>
  );
}
