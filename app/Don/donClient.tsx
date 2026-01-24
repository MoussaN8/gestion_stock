"use client";

import React, { useState } from "react";
import Wrapper from "../components/Wrapper";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProduitAvecCategory } from "../types/produit-type";
import EmptyState from "../components/Empty-state";
import ProduitComponent from "../components/ProduitComponent";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trash } from "lucide-react";
import { DonItem } from "../types/produit-type";
import { donateProduct } from "../actions/product/product.actions";
import { email } from "zod";
import { toast } from "react-toastify";

type Props = {
  produits: ProduitAvecCategory[];
  email: string;
};

export default function DonClient({ produits,email }: Props) {
  const [querySearch, setQuerySearch] = useState("");
  const [selectedProduitIds, setSelectedProduitIds] = useState<string[]>([]);
  const [cart, setCart] = useState<DonItem[]>([]);

  // 🔍 filtre produits
  const filteredProduits = produits
    .filter((p) =>
      p.name.toLowerCase().includes(querySearch.toLowerCase())
    )
    .filter((p) => !selectedProduitIds.includes(p.id))
    .slice(0, 10);

  // ➕ ajouter au panier
  const handleAddToCart = (produit:ProduitAvecCategory) => {
    setCart((prevCart) => {
      const existing = prevCart.find(
        (item) => item.produitId === produit.id
      );

      let updatedCart;

      if (existing) {
        updatedCart = prevCart.map((item) =>
          item.produitId === produit.id
            ? {
                ...item,
                cartQuantity: Math.min(
                  item.cartQuantity + 1,
                  item.quantity
                ),
              }
            : item
        );
      } else {
        updatedCart = [
          ...prevCart,
          {
            produitId: produit.id,
            name: produit.name,
            cartQuantity: 1,
            quantity: produit.quantite,
          },
        ];
      }

      setSelectedProduitIds((prev) =>
        prev.includes(produit.id) ? prev : [...prev, produit.id]
      );

      return updatedCart;
    });
  };

  // 🔢 changer quantité
  const handleQuantityChange = (productId: string, quantity: number) => {
        setCart((prevOrder) =>
            prevOrder.map((item) =>
                item.produitId === productId ? { ...item, quantity } : item
            )
        )
    }

  // 🗑 supprimer produit
  const handleDeleteProduit = (produitId: string) => {
    setCart((prev) =>
      prev.filter((item) => item.produitId !== produitId)
    );

    setSelectedProduitIds((prev) =>
      prev.filter((id) => id !== produitId)
    );
  };

  const handleSubmitDon = async () =>{
    if(!email) {
        toast.error(('Erreur'));
        return;
    }
    
    try{
        const response = await  donateProduct (cart,email);
        if(response.success){
            toast.success("Don éffectué avec succés !")
        }
        
    }catch(e){
        toast.error(('Erreur lors de l\opération'));
        console.error(e)
    }
  }

  return (
    <Wrapper>
      {/* 🔍 Recherche */}
      <div className="ml-4 mt-5">
        <Input
          type="search"
          placeholder="Rechercher un produit..."
          className="w-80"
          value={querySearch}
          onChange={(e) => setQuerySearch(e.target.value)}
        />
      </div>

      <div className="flex gap-10 mt-6 px-4">
        {/* 📦 Liste produits */}
        <div className="flex flex-col gap-4 w-1/2">
          {filteredProduits.length > 0 ? (
            filteredProduits.map((produit) => (
              <ProduitComponent
                key={produit.id}
                produit={produit}
                add
                addToCart={handleAddToCart}
              />
            ))
          ) : (
            <EmptyState
              message="Aucun produit disponible"
              IconComponent="Ban"
            />
          )}
        </div>

        {/* 🛒 Panier */}
        <div className="w-1/2">
          {cart.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Produit</TableHead>
                  <TableHead>Quantité</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {cart.map((item, index) => (
                  <TableRow key={item.produitId}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min={1}
                        max={item.quantity}
                        value={item.cartQuantity}
                        onChange={(e) =>
                          handleQuantityChange(
                            item.produitId,
                            Number(e.target.value)
                          )
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <Trash
                        className="text-red-600 cursor-pointer"
                        onClick={() =>
                          handleDeleteProduit(item.produitId)
                        }
                      />
                    </TableCell>
                   
                  </TableRow>
                  
                ))}
              </TableBody>
               <div>
                        <Button onClick={()=>handleSubmitDon()} className='bg-green-600 rounded-2xl'>
                            Confirmer Don
                        </Button>
                    </div>
            </Table>
          ) : (
            <EmptyState
              message="Le panier est vide"
              IconComponent="Ban"
            />
          )}
        </div>
      </div>
    </Wrapper>
  );
}