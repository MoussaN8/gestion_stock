'use client'
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getSummary, getTransaction } from "../actions/actions";
import { SummaryType, TypeTransaction } from "../types/produit-type";
import EmptyState from "./Empty-state";
import { getCurrentStep } from "../utils/getCurrentStep";
import { Stepper } from "./Stepper";

type Props = {
  email: string;
};

export default function Summary({ email }: Props) {
  const [isLoading, setLoading] = useState(false);
  const [data, setData] = useState<SummaryType | null>(null);
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const result = await getSummary(email);
        if (result) {
          setData(result);
        }
      } catch (e) {
        console.error(e);
        if (e instanceof Error) {
          toast.error(e.message);
        } else {
          toast.error("Erreur pas de données disponible");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [email]);
  if(!data) return(
    <div>
      <EmptyState message="Pas de données diponible" IconComponent="Box"/>
    </div>
  )
  const currentStep = getCurrentStep(data);
  return (
    <div className="mt-6 rounded-xl border p-6 w-1/3">
      <h2 className="mb-4 text-lg font-semibold">Progression</h2>
      <Stepper currentStep={currentStep} />
    </div>
  );
  
}
