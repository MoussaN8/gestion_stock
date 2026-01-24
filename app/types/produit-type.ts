import { Produit, Transaction } from "../generated/prisma/client";

export  type ProduitAvecCategory = Produit & {
category:{
    name:string;
};
}


export interface DonItem {
    produitId:string,
    cartQuantity:number,
    quantity:number
    name:string
    
}
export interface TypeTransaction extends Transaction {
  categoryName: string | null;
  produitName: string | null;
  prix: number | null;
  unit: string | null;
  imageUrl: string | null;
}

export interface StatsProduits{
    totalProduits:number,
    totalCategories:number,
    totalTransactions:number,
    totalStock:number
}

export interface ChartData{
   name:string
   value:number
}

export interface SummaryType {
    inStockCount:number;
    lowStockCount:number;
    outOfStockCount:number;
    criticalProducts:ProduitAvecCategory[]
}
