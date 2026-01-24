"use client";
import React, { useEffect, useState, useTransition } from "react";
import Wrapper from "../components/Wrapper";
import { Category } from "../generated/prisma/client";
import { createProduct, updateProduct } from "../actions/product/product.actions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { toast } from "react-toastify";
import { useRef } from "react";
import { ImageOff } from "lucide-react";
import { ProduitAvecCategory } from "../types/produit-type";
import { useRouter } from "next/navigation";
type Props = {
  categories?: Category[];
  email: string,
  mode?: 'create' | 'edit',
  produit?: ProduitAvecCategory,
  
};

export default function ProduitClient({ categories, email,produit,mode }: Props) {
  const [imagePreview, setImagePreview] = useState<string | null>(produit?.imageUrl ?? null);
  const [isPending, startTransition] = useTransition();
  //reset le form après l'envoie
  const router =useRouter()
  const formRef = useRef<HTMLFormElement | null>(null);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    }
  };
  const handleAction = async (formData: FormData) => {
    startTransition(async () => {
      try {
        if(mode === 'create'){
          await createProduct(formData, email);
        toast.success("produit créé avec succés 🎉");
        formRef.current?.reset();
        setImagePreview(null);
        }else{
          if(produit){
             await updateProduct(produit?.id,formData,email);
              toast.success("Produit modifié");
              router.push("/produits");
          }
         
         
        }
        

        
      } catch (e) {
        if(mode==='create'){
        console.error(e);
        toast.error("erreur lors de la création du produit");
        }
        console.error(e);
        toast.error("erreur lors de la modification du produit");
      }
    });
  };
  //libérer la mémoire

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);
  return (
    <Wrapper>
      <h1 className="font-bold ml-4 mt-6 text-2xl">  {mode === "create" ? "Créer un produit" : "Modifier le produit"}</h1>
      <form action={handleAction} className="mt-5" ref={formRef}>
        <div className="flex mx-4 w-full">
          <div className="flex flex-col gap-3 w-1/2">
            <Input type="text" placeholder="Nom produit" name="name" defaultValue={produit?.name} />
            <Textarea
              placeholder="Description du produit."
              name="description"
              defaultValue={produit?.description}
            />
            <Input type="number" placeholder="Saisir le prix " name="prix" defaultValue={produit?.prix} />
            <select
              name="categoryId"
              className="border  w-full  rounded-lg p-3"
              defaultValue={produit?.categoryId}
            >
              <option value="">Selectionner une catégorie</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <select name="Unite" className="border  w-full rounded-lg p-3"defaultValue={produit?.Unite}>
              <option value="" >{"selectionner l'unité"}</option>
              <option value="g">Gramme</option>
              <option value="kg">Kilogramme</option>
              <option value="l">Litre</option>
              <option value="m">Mètre</option>
              <option value="cm">Centimètre</option>
              <option value="g">Gramme</option>
            </select>
            <Input
              type="file"
              placeholder="Choisir un fichier"
              accept="image/*"
              onChange={handleImage}
              name="imageUrl"
              
            />
            <Button disabled={isPending} className="bg-blue-600">
              {isPending ? 
                mode === 'create' ?  "création..." : "modification"
                :  mode === 'create' ? "Créer un produit" : 'Modifier'
              }
            </Button>
          </div>
          {/* Image */}
          <div className="w-1/2 flex items-center justify-center rounded-2xl border m-4">
            <div className="">
              {imagePreview ? (
                <Image
                  src={imagePreview}
                  alt="image-produit"
                  height={200}
                  width={200}
                  className="object-contain"
                  unoptimized
                />
              ) : (
                <ImageOff />
              )}
            </div>
          </div>
        </div>
      </form>
    </Wrapper>
  );
}
