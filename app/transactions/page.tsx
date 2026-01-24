

import React from 'react'
import { currentUser } from '@clerk/nextjs/server'
import TransactionClient from './transactionClient';
import { getTransaction } from '../actions/actions';
import { readProducts } from '../actions/product/product.actions';
import { toast } from 'react-toastify';


export default async function page() {
    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress;
    if(!email){
        throw new Error ("paramètre email manquant")
    }
    const tx = await getTransaction(email);
    const produits = await readProducts(email)
    if(!tx || !produits){
        toast.error("Erreur lors de la récupération des transactions et de produits")
        
    }
    
  return (
    <TransactionClient email={email} transactions={tx} produits={produits}/>
  )
}