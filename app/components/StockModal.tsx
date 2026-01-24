"use client;";
import React, { useEffect, useState, useTransition } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ProduitAvecCategory } from "../types/produit-type";
import { useUser } from "@clerk/nextjs";
import { toast } from "react-toastify";
import {
    augmentationQuantity,
   readProducts,
} from "../actions/product/product.actions";
import { Spinner } from "@/components/ui/spinner";
import ProduitComponent from "./ProduitComponent";
type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function StockModal({ open, onOpenChange }: Props) {
  const [produits, setProduits] = useState<ProduitAvecCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const [selectedProduitId, setSelectedProduitId] = useState<string | null>(
    null
  );
  const [selectedProduit, setSelectedProduit] =
    useState<ProduitAvecCategory | null>(null);
  const [quantity, setQuantity] = useState(0);
  const [isPending, startTransition] = useTransition();
  const email = user?.primaryEmailAddress?.emailAddress;

  useEffect(() => {
    if (!open || !email) return;
    let isMounted = true;
    const fetchProduits = async () => {
      setLoading(true);
      try {
        if (isMounted) {
          const data = await readProducts(email);
          setProduits(data);
        }
      } catch (e) {
        console.error(e);
        toast.error("Erreur lors de la récupération des produits");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchProduits();
    return () => {
      isMounted = false;
    };
  }, [email, open]);

  const handleSelectedProduit = (produitId: string) => {
    setSelectedProduitId(produitId);
    const produit = produits.find((p) => p.id === produitId) || null;
    if (produit) {
      setSelectedProduit(produit);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();

  if (!selectedProduitId || quantity <= 0 || !email) {
    toast.error("Veuillez sélectionner un produit et une quantité valide");
    return;
  }

  startTransition(async () => {
    try {
      await augmentationQuantity(selectedProduitId, quantity, email);
      toast.success("Stock réapprovisionné avec succès ✅");

      // reset
      setQuantity(0);
      setSelectedProduit(null);
      setSelectedProduitId(null);
      onOpenChange(false);
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors du réapprovisionnement");
    }
  });
};

  return (
    <div>
      <Dialog open={open} onOpenChange={onOpenChange}>
        
          <DialogContent className="sm:max-w-[425px]">
            <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle className="font-bold">Gestion du stock</DialogTitle>
              <DialogDescription>
                Ajouter des quantités aux produits disponibles dans votre stock.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-3">
                <Label htmlFor="name-1">Sélectionner un produit</Label>
                <Select onValueChange={handleSelectedProduit}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sélectionner un produit" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {produits.map((p) => (
                        <SelectItem value={p.id} key={p.id}>
                          {p.name}-{p.category.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-3">
                <Label htmlFor="quantite">Quantité à ajouter</Label>
                <Input
                  id="quantite"
                  type="number"
                  name="quantite"
                  value={quantity}
                  required
                  placeholder="saisir la quantité"
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Quitter</Button>
              </DialogClose>
              <Button type="submit" disabled={isPending} >
                {isPending ? <Spinner /> : "Ajouter au stock"}
              </Button>
            </DialogFooter>
            </form>
            {selectedProduit !== null && (
              <ProduitComponent produit={selectedProduit} />
            )}
          </DialogContent>
       
      </Dialog>
    </div>
  );
}
