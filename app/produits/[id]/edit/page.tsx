import { currentUser } from "@clerk/nextjs/server";
import { readCategories } from "@/app/actions/category/category.actions";
import { getProductById } from "@/app/actions/product/product.actions";
import ProduitClient from "@/app/nouveau-produit/ProduitClient";

type Props = {
  params: { id: string };
};

export default async function page({ params }: Props) {
  const user = await currentUser();
   const email = user?.primaryEmailAddress?.emailAddress;
   if(!email){
     throw new Error ("Erreur lors de la récupération du user")
   }
   
     
     const produit = await getProductById(params.id,email)
       if(!produit){
         throw new Error("Erreur lors de la récupération du produit !")
       }
       
     
   
   return (
     <ProduitClient email={email} mode='edit' produit={produit}   />
   )
 }