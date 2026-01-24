"use client";
import React from 'react'
import { ToastContainer } from 'react-toastify'
import Navbar from './Navbar'

type Props = {
    children:React.ReactNode
}

export default function Wrapper({children}: Props) {
  return (
    <div>
        <Navbar/>
        <div>
            <ToastContainer
            position='top-right'
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            draggable
            closeOnClick
            />
            {children}
        </div>
    </div>
  )
}