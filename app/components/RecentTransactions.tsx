'use client'

import React, { useEffect, useState } from 'react'
import { getTransaction } from '../actions/actions';
import { toast } from 'react-toastify';
import { Transaction } from '../generated/prisma/client';
import EmptyState from './Empty-state';
import Image from "next/image";
import { TypeTransaction } from '../types/produit-type';
import { Badge } from 'lucide-react';
type Props = {
    email:string
}

export default function RecentTransactions({email}: Props) {
     const [isLoading, setLoading] = useState(false);
     const [transactions,setTransaction] = useState<TypeTransaction[]>([])
    useEffect(() => {
        const fetchData = async () => {
          try {
            setLoading(true);
            const result = await getTransaction(email,10);
            if (result) {
              setTransaction(result);
            }
          } catch (e) {
            console.error(e);
            if (e instanceof Error) {
              toast.error(e.message);
            } else {
              toast.error("Erreur affichage des transactions");
            }
          } finally {
            setLoading(false);
          }
        };
        fetchData()
      }, [email]);
  return (
    <>
    {transactions.length ===0 ? <EmptyState message='Pas de transactions disponible' IconComponent='Box' />
        :(
            <div className='mx-4 space-y-6 mt-6'>
                <h3 className='font-black text-2xl'>10 dernières transactions</h3>
                {transactions.map((tx)=>(
                    <div
                key={tx.id}
                className="flex items-center border-2 p-4 rounded-xl"
              >
                <Image
                  src={tx.imageUrl ?? ""}
                  width={70}
                  height={70}
                  alt="image produit"
                  className="rounded-xl"
                />

                <div className="pl-4">
                  <h3 className="font-semibold">{tx.produitName}</h3>
                  <div className='w-fit h-fit bg-red-100 px-2 rounded-xl mt-2'>
                    {tx.categoryName}
                  </div>
                </div>

                <div className="ml-auto text-right">
                  {tx.type === "entrée" ? (
                    <p className="font-black text-green-700">
                      + {tx.quantite} {tx.unit}
                    </p>
                  ) : (
                    <p className="font-black text-red-700">
                      - {tx.quantite} {tx.unit}
                    </p>
                  )}

                  <p className="text-muted-foreground text-sm">
                    {new Date(tx.createdAt).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            ))}
          
                
            </div>
        )
}
    </>
  )
 
         

  
}