"use client";
import React, { useEffect, useState } from "react";
import { StatsProduits } from "../types/produit-type";
import { getProductOverviewStats } from "../actions/actions";
import { toast } from "react-toastify";
import { Spinner } from "@/components/ui/spinner";
import { Box, DollarSign, ShoppingBag, Tag } from "lucide-react";

type Props = {
  email: string;
};

export default function ProductOverview({ email }: Props) {
  const [stats, setStats] = useState<StatsProduits | null>(null);
  const [isloading, setLoading] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const result = await getProductOverviewStats(email);
        if (result) setStats(result);
      } catch (e) {
        console.error(e);
        toast.error("Erreur lors de la récupération des données");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [email]);
function formatNumber(value: number): string {
    if (value >= 1_000_000) return (value / 1_000_000).toFixed(1) + "M";
    if (value >= 1_000) return (value / 1_000).toFixed(1) + "k";
    return value.toFixed(1);
  }
  

  return(
     <div className="grid grid-cols-2 gap-6 mx-4 mt-6 max-w-5xl">
    {stats ? (
      <>
        {/* Carte 1 */}
        <div className="rounded-2xl flex flex-col border-2 px-4 py-4 w-full">
          <h3 className="text-muted-foreground">Produits en stock</h3>

          <div className="flex justify-between items-center">
            <p className="text-green-800 font-black text-3xl">
              {stats.totalProduits}
            </p>

            <Box
              size={32}
              className="rounded-2xl bg-red-300 text-white p-2"
            />
          </div>
        </div>

        {/* Carte 2 */}
        <div className="rounded-2xl flex flex-col border-2 px-4 py-4 w-full">
          <h3 className="text-muted-foreground">Catégories</h3>

          <div className="flex justify-between items-center">
            <p className="text-green-800 font-black text-3xl">
              {stats.totalCategories}
            </p>

            <Tag
              size={32}
              className="rounded-2xl bg-red-300 text-white p-2"
            />
          </div>
        </div>

        {/* Carte 3 */}
        <div className="rounded-2xl flex flex-col border-2 px-4 py-4 w-full">
          <h3 className="text-muted-foreground">Valeur total du stock</h3>

          <div className="flex justify-between items-center">
            <p className="text-green-800 font-black text-3xl">
              {formatNumber(stats.totalStock)}
            </p>

            <DollarSign
              size={32}
              className="rounded-2xl bg-red-300 text-white p-2"
            />
          </div>
        </div>

        {/* Carte 4 */}
        <div className="rounded-2xl flex flex-col border-2 px-4 py-4 w-full">
          <h3 className="text-muted-foreground">Total des transactions</h3>

          <div className="flex justify-between items-center">
            <p className="text-green-800 font-black text-3xl">
              {stats.totalTransactions}
            </p>

            <ShoppingBag
              size={32}
              className="rounded-2xl bg-red-300 text-white p-2"
            />
          </div>
        </div>
      </>
    ) : (
      <div className="col-span-2 flex justify-center items-center">
        <Spinner />
      </div>
    )}
  </div>
  )
}
