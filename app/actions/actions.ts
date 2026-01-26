"use server";
import prisma from "@/lib/prisma";
import { StatsProduits, SummaryType, TypeTransaction } from "../types/produit-type";
import { email, success } from "zod";
import { error } from "console";
import { Transaction }  from '@prisma/client';
import { Prisma } from '@prisma/client'
export async function checkAndAddAssociation(name: string, email: string) {
  if (!email || !name) {
    throw new Error("le nom et l'email sont obligatoires");
  }
  try {
    await prisma.association.upsert({
      where: { email },
      update: {},
      create: { email, name },
    });
    return { success: true };
  } catch (error) {
    console.log(error);
    throw new Error("Erreur lors de la création de l’association");
  }
}

export async function getAssociation(email: string) {
  if (!email) {
    throw new Error(" l'email n'existe pas");
  }
  try {
    const existingAssociation = await prisma.association.findUnique({
      where: { email },
    });
    return existingAssociation;
  } catch (error) {
    console.log(error);
    throw new Error("Erreur lors de la récupération de l'email");
  }
}
export async function getTransaction(
  email: string,
  limit?: number
): Promise<TypeTransaction[]> {
  if (!email) {
    throw new Error("le nom et l'email sont obligatoires");
  }
  const association = await getAssociation(email);
  if (!association) throw new Error("L'association est requiq  !");

  try {
    const transactions = await prisma.transaction.findMany({
      where: { associationId: association.id },
      orderBy: {
        createdAt: "desc",
      },
      take: limit ?? undefined,
      include: {
        produit: {
          include: {
            category: true,
          },
        },
      },
    });
    return transactions.map((tx:any) => ({
      ...tx,
      categoryName: tx.produit?.category.name ?? null,
      produitName: tx.produit?.name ?? null,
      prix: tx.produit?.prix ?? null,
      imageUrl: tx.produit?.imageUrl ?? null,
      unit: tx.produit?.Unite ?? null,
    }));
  } catch (e) {
    console.error(e);
    throw new Error("Erreur Transactions");
  }
}

export async function getProductOverviewStats(
  email: string
): Promise<StatsProduits> {
  if (!email) {
    throw new Error("le nom et l'email sont obligatoires");
  }
  const association = await getAssociation(email);
  if (!association) throw new Error("L'association est requiq  !");

  try {
    const produits = await prisma.produit.findMany({
      where: { associationId: association.id },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        category: true,
      },
    });
    const transactions = await prisma.transaction.findMany({
      where: { associationId: association.id },
    });

    // récupérer les catégories de manière unique avec set
    const categorySet = new Set(produits.map((p:any)=>p.category.name));
    const totalProduits = produits.length;
    const totalCategories = categorySet.size;
    const totalTransactions = transactions.length;
    const totalStock = produits.reduce((acc:any,p:any)=>{
      return (acc + (p.quantite * p.prix))
    },0);
    return {
       totalProduits,
       totalCategories,
       totalTransactions,
       totalStock
    }
  } catch (e) {
    return {
       totalProduits:0,
       totalCategories:0,
       totalTransactions:0,
       totalStock:0
    }
  }
}

export async function getCategoryDistribution(
  email: string
)  {
  if (!email) {
    throw new Error("le nom et l'email sont obligatoires");
  }
  const association = await getAssociation(email);
  const T = 5;
  if (!association) throw new Error("L'association est requiq  !");

  try {
    const categoryWithProductCount = await prisma.category.findMany({
      where: { associationId: association.id },
      
      include: {
        produits:{
          select:{
            id:true
          }
        }
      },
    });
    const data = categoryWithProductCount.map((c:any)=>({
      name:c.name,
      value:c.produits.length
    }))
    .sort((a:any,b:any)=>a.value-b.value)
    .slice(0,T)
    return data
  } catch (e) {
   console.error(e)
   if(e instanceof Error) {
    throw new Error(e.message)
   }
  throw new Error ("Erreur lors de la récupération des données")
}
}

export async function getSummary(email: string):Promise<SummaryType>{
   if (!email) {
    throw new Error("le nom et l'email sont obligatoires");
  }
  const association = await getAssociation(email);
  const T = 5;
  if (!association) throw new Error("L'association est requiq  !");

  try {
    const produits = await prisma.produit.findMany({
      where: { associationId: association.id },
      
      include: {
        category:true
      },
    });
    const inStock = produits.filter((p:any)=>p.quantite>5)
    const lowStock = produits.filter((p:any)=>p.quantite>0 && p.quantite<=2)
    const outStock = produits.filter((p:any)=>p.quantite===0)
    const criticalStock=[...lowStock,...outStock]

    return {
       inStockCount:inStock.length,
       lowStockCount:lowStock.length,
       outOfStockCount:outStock.length,
       criticalProducts:criticalStock.map((p)=>({
        ...p,
        categoryName:p.category.name
       }))
    }
  } catch (e) {
   console.error(e)
   
    return {
      inStockCount:0,
       lowStockCount:0,
       outOfStockCount:0,
       criticalProducts:[]
    
   }
  
}
}

