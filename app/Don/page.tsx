import React from 'react'
import DonClient from './donClient'
import { currentUser } from '@clerk/nextjs/server'
import { readProducts } from '../actions/product/product.actions';




export default async function page() {
  
    const user =  await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress;
    if(!email){
        throw new Error("Erreur lors de la récupération de l'email")
        
    }
    const produits = await readProducts(email);
  return (
    <div>
        <DonClient produits={produits} email={email}/>
    </div>
  )
}