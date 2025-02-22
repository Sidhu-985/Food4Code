"use client"
import React from 'react'
import { BackgroundGradientAnimation } from '../ui/background-gradient-animation'
import {SignUpUser} from '../../components/Auth/User/SignUpUser'

export const MainPage = () => {
  return (
    <BackgroundGradientAnimation>
      <SignUpUser />
    </BackgroundGradientAnimation>
  )
}
