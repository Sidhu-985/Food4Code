import React from 'react'

export const HeaderTabs = ({activeTab,setActiveTab}) => {
  return (
    <div className='flex gap-5 p-5 justify-center'>
        <HeaderButton text={"Delivery"} activeTab={activeTab} setActiveTab={setActiveTab}/>
        <HeaderButton text={"PickUp"} activeTab={activeTab} setActiveTab={setActiveTab}/>
    </div>
  )
}

const HeaderButton = ({text,activeTab,setActiveTab}) => {
    return(
        <div>
            <button onClick={() => setActiveTab(text)}
            className={`px-10 py-3 text-lg transition duration-300 font-bold border-black ${activeTab===text?'bg-black text-white':'bg-white text-black'} border-4 rounded-full`}>
                {text}
            </button>
        </div>
    )
}