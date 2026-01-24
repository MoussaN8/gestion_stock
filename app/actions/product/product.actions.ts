"use server";
import prisma from "@/lib/prisma";
import { Produit } from "@/app/generated/prisma/client";
import { revalidatePath } from "next/cache";
import {
  produitSchema,
  updateProduitSchema,
} from "@/lib/validator/produit.schema";
import cloudinary from "@/lib/cloudinary";
import type { UploadApiResponse } from "cloudinary";
import { getAssociation } from "../actions";
import { DonItem } from "@/app/types/produit-type";
import { success } from "zod";

export async function createProduct(formData: FormData, email: string) {
  if (!email) {
    throw new Error("Erreur d'authentification");
  }
  const imageFile = formData.get("imageUrl") as File | null;

  if (!imageFile || imageFile.size === 0) {
    throw new Error("Image obligatoire");
  }
  const buffer = Buffer.from(await imageFile.arrayBuffer());

  const uploadResult = await new Promise<UploadApiResponse>(
    (resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: "produits" }, (error, result) => {
          if (error) {
            reject(error);
          } else if (result) {
            resolve(result);
          }
        })
        .end(buffer);
    }
  );

  const imageUrl = uploadResult.secure_url;
  const imagePublicId = uploadResult.public_id; // ✅ STRING
  const userData = {
    name: formData.get("name"),
    description: formData.get("description"),
    prix: formData.get("prix"),
    quantite: formData.get("quantite"),
    Unite: formData.get("Unite"),
    categoryId: formData.get("categoryId"),
  };

  const parsedUserData = produitSchema.safeParse(userData);
  if (!parsedUserData.success) {
    throw new Error("Données invalides");
  }
  const association = await getAssociation(email);
  if (!association) {
    throw new Error("Erreur email non valide");
    return;
  }

  try {
    await prisma.produit.create({
      data: {
        ...parsedUserData.data,
        imageUrl,
        imagePublicId,
        associationId: association.id,
      },
    });
    revalidatePath("/produits");
  } catch (e) {
    console.error(e);
    throw new Error("Erreur lors de la création du produit !");
  }
}
export async function updateProduct(
  produitId: string,
  formData: FormData,
  email: string
) {
  if (!email || !produitId) {
    throw new Error("Paramètres manquants");
  }

  const association = await getAssociation(email);
  if (!association) {
    throw new Error("Association invalide");
  }

  const produit = await prisma.produit.findFirst({
    where: {
      id: produitId,
      associationId: association.id,
    },
  });

  if (!produit) {
    throw new Error("Produit introuvable");
  }

  // Image (optionnelle)
  const imageFile = formData.get("imageUrl") as File | null;
  let imageUrl = produit.imageUrl;
  let imagePublicId = produit.imagePublicId;

  if (imageFile && imageFile.size > 0) {
    const buffer = Buffer.from(await imageFile.arrayBuffer());

    const uploadResult = await new Promise<UploadApiResponse>(
      (resolve, reject) => {
        cloudinary.uploader
          .upload_stream({ folder: "produits" }, (error, result) => {
            if (error) reject(error);
            else if (result) resolve(result);
          })
          .end(buffer);
      }
    );

    if (produit.imagePublicId) {
      await cloudinary.uploader.destroy(produit.imagePublicId);
    }

    imageUrl = uploadResult.secure_url;
    imagePublicId = uploadResult.public_id;
  }

  const userData = {
    name: formData.get("name") || undefined,
    description: formData.get("description") || undefined,
    prix: formData.get("prix") || undefined,
    quantite: formData.get("quantite") || undefined,
    Unite: formData.get("Unite") || undefined,
    categoryId: formData.get("categoryId") || undefined,
  };

  const parsed = updateProduitSchema.safeParse(userData);
  if (!parsed.success) {
    throw new Error("Données invalides");
  }

  await prisma.produit.update({
    where: { id: produitId },
    data: {
      ...parsed.data,
      imageUrl,
      imagePublicId,
    },
  });

  revalidatePath("/produits");
}

export async function deleteProduct(produitId: string, email: string) {
  if (!email || !produitId) {
    throw new Error("Paramétres manquants");
  }

  const association = await getAssociation(email);
  if (!association) {
    throw new Error("Erreur email non valide");
    return;
  }
  // ✅ 1. récupérer le produit + vérifier ownership
  const produit = await prisma.produit.findFirst({
    where: {
      id: produitId,
      associationId: association.id,
    },
  });

  if (!produit) {
    throw new Error("Produit introuvable ou accès refusé");
  }

  try {
    // ✅ 2. supprimer l’image Cloudinary
    if (produit.imagePublicId) {
      await cloudinary.uploader.destroy(produit.imagePublicId);
    }

    await prisma.produit.delete({
      where: {
        id: produitId,
        associationId: association.id,
      },
    });

    revalidatePath("/produits");
  } catch (e) {
    console.error(e);
    throw new Error("Erreur lors de la suppression du produit !");
  }
}

export async function readProducts(email: string) {
  if (!email) {
    throw new Error("Erreur, paramétre manquant");
  }
  const association = await getAssociation(email);
  if (!association) {
    throw new Error("Erreur lors de la récupération de l'association");
  }
  try {
    const produits = await prisma.produit.findMany({
      where: {
        associationId: association.id,
      },
      include: {
        category: true,
      },
    });
    return produits;
  } catch (e) {
    console.error(e);
    throw new Error("Erreur lors de la récupération des produits");
  }
}

export async function oneProduct(produitId: string, email: string) {
  if (!email || !produitId) {
    throw new Error("Erreur, paramétre manquant");
  }
  const association = await getAssociation(email);
  if (!association) {
    throw new Error("Erreur lors de la récupération de l'association");
  }
  try {
    const produit = await prisma.produit.findUnique({
      where: {
        id: produitId,
        associationId: association.id,
      },
      include: {
        category: true,
      },
    });
    if (produit) return produit;
  } catch (e) {
    console.error(e);
    throw new Error("Erreur lors de la récupération du produit");
  }
}

export async function getProductById(produitId: string, email: string) {
  if (!email || !produitId) {
    throw new Error("Paramètres manquant");
  }

  // retrouver l'association liée à l'utilisateur
  const association = await prisma.association.findFirst({
    where: { email },
  });

  if (!association) {
    throw new Error("Association introuvable");
  }

  // récupérer le produit
  const produit = await prisma.produit.findFirst({
    where: {
      id: produitId,
      associationId: association.id,
    },
    include: {
      category: true,
    },
  });

  return produit;
}

export async function augmentationQuantity(
  produitId: string,
  quantity: number,
  email: string
) {
  if (!quantity || !produitId || !email) {
    throw new Error("Paramètres manquant");
  }
  if(quantity<=0){
    throw new Error("Veuillez saisir une valeur supérieur à 0")
  }

  // retrouver l'association liée à l'utilisateur
  const association = await prisma.association.findFirst({
    where: { email },
  });

  if (!association) {
    throw new Error("Association introuvable");
  }

  try {
    // on ajoute la quantité au produit concerné
    await prisma.produit.update({
      where: {
        id: produitId,
        associationId: association.id,
      },
      data: {
        quantite: {
          increment: quantity,
        },
      },
    });
    // on créé la transaction

    await prisma.transaction.create({
      data: {
        type: "entrée",
        quantite: quantity,
        produitId: produitId,
        associationId: association.id,
      },
    });
    revalidatePath("produits");
  } catch (e) {
    console.error(e);
    throw new Error("erreur lors de l'augmentation du stock");
  }
}

export async function donateProduct(donateItems:DonItem[],email:string){

  if(!email){
    throw new Error("L'email est manquant !");
  }
  const association = await getAssociation(email);
  if(!association) throw new Error("L'association est requiq  !");

  await prisma.$transaction(async(tx)=>{
    for(const item of donateItems){
      if(item.quantity<=0) throw new Error("La quantité saisie doit être supérieur à 0 !");
      const produit = await tx.produit.findFirst({
        where:{
          id:item.produitId,
          associationId:association.id
        }
      })
      if(!produit) throw new Error("Produit introuvable");
      if(produit.quantite < item.quantity){
        throw new Error(`la quantité demandé ${item.quantity} est inférieur à la quantité disponible dans le stock ${produit.quantite}`);
      }
      await tx.produit.update({
        where:{id:item.produitId},
        data:{
          quantite:{
            decrement:item.quantity
          }
        }
      })
      await tx.transaction.create({
        data:{
          type:'sortie',
          quantite:item.quantity,
          produitId:item.produitId,
          associationId:association.id
        }
      })
    }
    
  })
  
  return {success:true};
}