"use client";
import React, { useState } from "react";
import Wrapper from "../components/Wrapper";
import EmptyState from "../components/Empty-state";
import Image from "next/image";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ProduitAvecCategory } from "../types/produit-type";
import { Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteProduct } from "../actions/product/product.actions";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

type Props = {
  listeProduits: ProduitAvecCategory[];
  email: string;
};

export default function ProduitClient({ listeProduits, email }: Props) {
  const deleteProduit = async (produitId:string,email:string)=>{
    try{
     const res = confirm("Voulez-vous vraiment supprimer ce produit ?");
     
     if(!res){
      toast.error("Suppression annulée");
     }
     await deleteProduct(produitId,email);
     toast.success("Suppression effectuée avec succés !");
    }catch(e){
      console.error(e);
      toast.error("Erreur")
    }
  }
  const produits = listeProduits;
  const router = useRouter();
  
  return (
    <Wrapper>
      <div>
        {produits.length === 0 ?
        <EmptyState
          message="Pas de produits disponible"
          IconComponent="Scroll"
        />
        :
        <div className="px-4 mt-6  ">
          <Table className="">
            <TableCaption>Liste des produits</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead className="font-bold">#</TableHead>
                <TableHead className="font-bold">Image</TableHead>
                <TableHead className="font-bold">Nom</TableHead>
                <TableHead className="font-bold">description</TableHead>
                <TableHead className="font-bold">Prix</TableHead>
                 <TableHead className="font-bold">Quantité</TableHead>
                 <TableHead className="font-bold">Catégorie</TableHead>
                 <TableHead className="font-bold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {
                  produits.map((produit,index)=>
                    <TableRow key={produit.id} className="">
                    <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell className="font-medium">
                         <Image
                            src={produit.imageUrl}
                            alt={produit.name}
                            width={60}
                            height={60}
                            className="rounded-md object-cover"
                            unoptimized
                          />
                      </TableCell>
                      <TableCell  className="font-medium">{produit.name}</TableCell>
                      <TableCell  className="font-medium max-w-62.5 line-clamp-2">{produit.description}</TableCell>
                      <TableCell  className="font-medium">{produit.prix} FCFA</TableCell>
                      <TableCell  className="font-medium">{produit.quantite}</TableCell>
                      <TableCell  className="font-medium">{produit.category.name}</TableCell>
                      <TableCell>
                        <div className="flex  items-center gap-2">
                          <Button className="w-fit bg-blue-600 " size={'sm'} onClick={()=>router.push(`/produits/${produit.id}/edit`)}>Modifier</Button>
                          <Trash className="text-red-600" onClick={()=>deleteProduit(produit.id,email)} />
                        </div>
                        
                        
                      </TableCell>
                    </TableRow>
                     
                     
                  )
                }
               
              <TableRow>
                
              </TableRow>
            </TableBody>
          </Table>
        </div>
}
      </div>
    </Wrapper>
  );
}
