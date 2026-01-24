
import { Produit } from '../generated/prisma/client'
import { readProducts } from '../actions/product/product.actions'
import { currentUser } from '@clerk/nextjs/server'
import ProduitClient from './produitClient';


export default async function page() {
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  if(!email){
    throw new Error ("Erreur lors de la récupération du user")
  }
  
    
      const produits = await readProducts(email);
      if(!produits){
        throw new Error("Erreur pas de produits disponible !")
      }
      
    
  
  return (
    <ProduitClient listeProduits={produits} email={email}  />
  )
}