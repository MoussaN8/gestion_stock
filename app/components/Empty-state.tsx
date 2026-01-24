import {  icons } from 'lucide-react'
import React from 'react'

interface Props  {
    message:string,
    IconComponent:keyof typeof icons
}

export default function EmptyState({message,IconComponent}: Props) {
    const Icon = icons[IconComponent]
  return (
    <div className='flex flex-col justify-center items-center h-screen  gap-3'>
        <div>
            <Icon size={60}/>
        </div>
        <p>{message}</p>

    </div>
  )
}