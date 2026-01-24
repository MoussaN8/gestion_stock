"use server";
import prisma from "@/lib/prisma";
import { Category } from "@/app/generated/prisma/client";
import { revalidatePath } from "next/cache";
import { getAssociation } from "../actions";

export async function createCategory(name:string,email: string,description?:string) {
  if (!email) return
  try {
    const association = await getAssociation(email);
    if(!association){
        throw new Error("l'association n'existe pas");
    }
   const category = await  prisma.category.create({
        data:{
            name:name,
            description: description || '',
            associationId: association.id
        }
       
    })
    revalidatePath('/category')
    return category;

  } catch (error) {
    console.log(error);
    throw new Error("Erreur lors de la création de la catégorie ");
  }
  
}

export async function updateCategory(id:string,name:string,email?: string,description?:string) {
  if (!email || !id) {
    throw new Error("l'id et l'email sont requis ");
  }
 
  try {
    const association = await getAssociation(email);
    if(!association){
        throw new Error("l'association n'existe pas");
    }
   const updatedCategory = await prisma.category.update({
        where:{id,associationId: association.id},
        data:{
            name:name,
            description: description || '',
            
        }
       
    })
     revalidatePath('/category')
     return updatedCategory;

  } catch (error) {
    console.log(error);
    throw new Error("Erreur lors de la mise à jour  de la catégorie ");
  }
}
export async function deleteCategory(id:string,email: string) {
  if (!email || !id) {
    throw new Error("l'id et l'email sont requis ");
  }
 
  try {
    const association = await getAssociation(email);
    if(!association){
        throw new Error("l'association n'existe pas");
    }
   await prisma.category.delete({
        where:{id,associationId: association.id},
        
       
    })
    revalidatePath('/category')
     
  } catch (error) {
    console.log(error);
    throw new Error("Erreur lors de la suppression ");
  }
}

export async function readCategories(email: string):Promise<Category[]> {
  if (!email) {
    throw new Error("l'email est requis ");
  }
 
  try {
    const association = await getAssociation(email);
    if(!association){
        throw new Error("l'association n'existe pas");
    }
   const categories = await prisma.category.findMany({
        where:{associationId: association.id},
        
    })
     return categories;
  } catch (error) {
    console.log(error);
    throw new Error("Erreur pas de catégories disponible ");
  }
}


    
