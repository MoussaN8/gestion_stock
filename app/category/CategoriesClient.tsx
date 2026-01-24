"use client";
import React, { useEffect, useState, useTransition } from "react";
import Wrapper from "@/app/components/Wrapper";
import { Button } from "@/components/ui/button";
import CategoryModal from "@/app/components/Category-modal";
import { useUser } from "@clerk/nextjs";
import { toast } from "react-toastify";
import {createCategory, deleteCategory, updateCategory } from "@/app/actions/category/category.actions";
import { Category } from "@/app/generated/prisma/client";
import EmptyState from "../components/Empty-state";
import { Pencil, Trash } from "lucide-react";
import { checkAndAddAssociation } from "../actions/actions";


type Props = {
  initialCategories:Category[];
  mail:string;
  userN:string;
}
export default function CategoriesClient({initialCategories,mail,userN}:Props) {
 

  // ... le reste de ta logique
  const [categories,setCategories]=useState(initialCategories);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectedId,setSelectedId]=useState<string | null>(null)
  // on récupérer les infos de l'utilisateur connecté
  const {user} = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  const userName = user?.fullName;
  const openModal = () => {
    setName("");
    setDescription("");
    setEditMode(false);
    setOpen(true);

  };
  
  // fonction qui sera appeler que le user cliquera sur le boutton ajouter
  const handleCategory = async ()=>{
    if(!email || !userName){
      toast.error("Veuillez vous connectez");
      return
    }
    
    try{
      if(editMode && selectedId){
        const updated = await updateCategory(selectedId,name,email,description);
        setCategories((prev)=>prev.map((cat)=>cat.id === updated.id ? updated : cat)
        );
        toast.success("Catégorie modifiée avec succés")
      }else{
      await checkAndAddAssociation(userName,email) 
       const data = await createCategory(name,email,description);
       if(data){
        setCategories((prev)=>[...prev,data]);
        toast.success("Catégorie créée avec succés !")
        setName("");
        setDescription("");
        setOpen(false)
       }
       
      
    }}catch(e){
      console.log(e);
      toast.error("Erreur lors de la création de la catégorie")

      //nettoyage; reset
    }finally{
      setName("");
      setDescription("");
      setOpen(false)
      setSelectedId(null);
      setEditMode(false)
    }
  }

  const handleEdit = (category: Category) => {
  setSelectedId(category.id);
  setName(category.name);
  setDescription(category.description ?? "");
  setEditMode(true);
  setOpen(true);
};

const handleDelete = async (catId:string)=>{
  const res = confirm('Voulez-vous vraiment supprimer cette catégorie ?')
  if(!res){
    toast.error("suppression annulée") 
    return;
  }
  try{
    await deleteCategory(catId,mail);
    setCategories((prev)=>prev.filter((cat)=>cat.id !== catId));
    toast.success("Catégorie supprimée avec succés !")
  }catch(e){
    console.error(e)
    toast.error("Erreur lors de la suppression !")
  }
}

  
 
  return (
    <div>
      <Wrapper>
        <Button
          variant={"outline"}
          className="bg-blue-500 text-white mt-4 ml-4"
          size={"sm"}
          onClick={openModal}
        >
          Ajouter une catégorie
        </Button>
        <CategoryModal
          open={open}
          onOpenChange={setOpen}
          name={name}
          description={description}
          editMode={editMode}
          onChangeName={setName}
          onChangeDescription={setDescription}
          onSubmit={handleCategory}
        />
        <div className="">
          {
            categories.length === 0 ? <EmptyState message="Pas de catégories disponible" IconComponent="PackageOpen"  /> : 
            <div className="px-4 flex flex-col gap-5 ">
              {categories.map((categorie)=>
              <div key={categorie.id} className="bg-neutral-100 flex px-4 rounded-3xl py-4 justify-between items-center ">
                <div>
                  <h3 className="font-bold "><strong>{categorie.name}</strong></h3>
                  <p>{categorie.description}</p>
                </div>
                <div className=" flex gap-3 p-1 w-fit h-fit">
                  <Pencil className="text-amber-700" onClick={()=>handleEdit(categorie)} />
                   <Trash className="text-red-600  "  onClick={()=>handleDelete(categorie.id)}/>
                </div>
              </div>
              )}
            </div>
          }
        </div>
      </Wrapper>
    </div>
  );
}
