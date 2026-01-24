

import React from 'react'
import Wrapper from '../components/Wrapper'
import { currentUser } from '@clerk/nextjs/server'
import { readCategories } from "@/app/actions/category/category.actions";
import ProduitClient from './ProduitClient';


export default async function page() {
    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress;
    if(!email){
        throw new Error ("paramètre email manquant")
    }
    const categories = await readCategories(email)
  return (
    <ProduitClient categories={categories} email={email} mode={'create'}/>
  )
}