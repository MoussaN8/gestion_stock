"use client";

import React, { useMemo, useState, useEffect } from "react";
import Wrapper from "../components/Wrapper";
import { ProduitAvecCategory, TypeTransaction } from "../types/produit-type";
import { Input } from "@/components/ui/input";
import EmptyState from "../components/Empty-state";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

type Props = {
  email: string;
  transactions: TypeTransaction[];
  produits: ProduitAvecCategory[];
};

const ITEMS_PER_PAGE = 5;

export default function TransactionClient({
  email,
  transactions,
  produits,
}: Props) {
  /* ------------------ Filtres ------------------ */
  const [selectedProduit, setSelectedProduit] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  /* ------------------ Pagination ------------------ */
  const [currentPage, setCurrentPage] = useState(1);

  /* ------------------ Filtrage ------------------ */
  const filteredTransactions = useMemo(() => {
    let filtered = transactions;

    if (selectedProduit) {
      filtered = filtered.filter(
        (tx) => tx.produitId === selectedProduit
      );
    }

    if (dateFrom) {
      filtered = filtered.filter(
        (tx) => new Date(tx.createdAt) >= new Date(dateFrom)
      );
    }

    if (dateTo) {
      filtered = filtered.filter(
        (tx) => new Date(tx.createdAt) <= new Date(dateTo)
      );
    }

    return filtered;
  }, [transactions, selectedProduit, dateFrom, dateTo]);

  /* ------------------ Reset page quand filtre change ------------------ */
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedProduit, dateFrom, dateTo]);

  /* ------------------ Pagination logique ------------------ */
  const totalPages = Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE);

  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  /* ------------------ UI ------------------ */
  return (
    <Wrapper>
      {/* Filtres */}
      <div className="flex mt-6 ml-4 justify-between items-center space-x-16">
        <div className="w-60">
          <select
            className="border w-full rounded-lg p-3"
            value={selectedProduit}
            onChange={(e) => setSelectedProduit(e.target.value)}
          >
            <option value="">Tous les Produits</option>
            {produits.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-5 w-80 mr-4">
          <Input
            placeholder="Date de début"
            type="text"
            onFocus={(e) => (e.target.type = "date")}
            onBlur={(e) => !e.target.value && (e.target.type = "text")}
            onChange={(e) => setDateFrom(e.target.value)}
          />
          <Input
            placeholder="Date de fin"
            type="text"
            onFocus={(e) => (e.target.type = "date")}
            onBlur={(e) => !e.target.value && (e.target.type = "text")}
            onChange={(e) => setDateTo(e.target.value)}
          />
        </div>
      </div>

      {/* États vides */}
      {transactions.length === 0 ? (
        <EmptyState
          message="Pas de transactions disponibles"
          IconComponent="CaptionsOff"
        />
      ) : filteredTransactions.length === 0 ? (
        <EmptyState
          message="Aucune transaction trouvée avec ces filtres"
          IconComponent="SearchX"
        />
      ) : (
        <>
          {/* Liste */}
          <div className="mt-6 ml-4 mr-4 flex flex-col gap-4 ">
            {paginatedTransactions.map((tx) => (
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
                  <Badge>{tx.categoryName}</Badge>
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() =>
                        setCurrentPage((p) => Math.max(p - 1, 1))
                      }
                    />
                  </PaginationItem>

                  {Array.from({ length: totalPages }).map((_, i) => {
                    const page = i + 1;
                    return (
                      <PaginationItem key={page}>
                        <PaginationLink
                          isActive={currentPage === page}
                          onClick={() => setCurrentPage(page)}
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  })}

                  <PaginationItem>
                    <PaginationNext
                      onClick={() =>
                        setCurrentPage((p) =>
                          Math.min(p + 1, totalPages)
                        )
                      }
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </>
      )}
    </Wrapper>
  );
}