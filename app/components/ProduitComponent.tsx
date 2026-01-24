'use client'
import React, { useEffect, useState } from 'react'
import { ProduitAvecCategory } from '../types/produit-type'
import { getProductById } from '../actions/product/product.actions';
import { toast } from 'react-toastify';
import Image from 'next/image';
import { Badge } from "@/components/ui/badge";
import { Button } from '@/components/ui/button';
import { CirclePlus } from 'lucide-react';
type Props = {
  produit: ProduitAvecCategory;
  add?:boolean,
  addToCart?:(produit:ProduitAvecCategory)=>void
};

export default function ProduitComponent({ produit,add,addToCart }: Props) {
  return (
    <div className="flex items-center gap-4 rounded-lg border p-3">
        <Image src={produit.imageUrl}  alt={produit.name}  className=" rounded-md object-cover" width={80} height={80}/>
      
      <div>
        <h3 className="font-semibold">{produit.name}</h3>
        <p className="text-sm text-muted-foreground">
          {produit.category.name}
        </p>
        
            <Badge variant="default" className='bg-red-500 font-bold mt-4'>{produit.quantite} -  {produit.Unite}</Badge>
           <div className='pt-3'>
             {add && addToCart &&(
              <Button onClick={()=>addToCart(produit)} className='bg-blue-600 rounded-2xl'><CirclePlus className='text-white-600  ' size={'sm'} /></Button>
            )}
           </div>
            
        
      </div>
    </div>
  );
}