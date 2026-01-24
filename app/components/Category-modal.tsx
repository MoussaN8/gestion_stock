"use client";

import React, { useTransition } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";


interface Props {
  name: string;
  description: string;
  editMode?: boolean;
  onSubmit: () => Promise<void>;
  onChangeName: (value:string) => void;
  onChangeDescription: (value:string) => void;
  open:boolean;
  onOpenChange:(open:boolean)=>void;
}

export default function CategoryModal({
  name,
  description,
  editMode,
  onSubmit,
  onChangeDescription,
  onChangeName,
  open,
  onOpenChange
}: Props) {

  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e:React.FormEvent) =>{
    e.preventDefault();

    startTransition(async()=>{
        await onSubmit();
    })
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      
       
        <DialogContent className="sm:max-w-[425px]">
            <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
                {editMode? "Modifier catégorie" : "Nouvelle catégorie"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-3">
              <Label htmlFor="name-1">Nom</Label>
              <Input id="name" placeholder="Nom " value={name} onChange={(e)=>onChangeName(e.target.value)} disabled={isPending} />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="username-1">Description</Label>
              <Textarea placeholder="Description." value={description} onChange={(e)=>onChangeDescription(e.target.value)} disabled={isPending} />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Quitter</Button>
            </DialogClose>
            <Button type="submit"  disabled={isPending || !name.trim()}>
                {
                    isPending ? 
                        editMode ? 'Modification...' : 'Ajout...'
                        : editMode
                            ? 'Modifier' : 'Ajouter'
                }
            </Button>
          </DialogFooter>
            </form>
        </DialogContent>
    
    </Dialog>
  
  );
}


