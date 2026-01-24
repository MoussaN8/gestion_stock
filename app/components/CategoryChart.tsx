"use client";
import React, { useEffect, useState } from "react";
import { ChartData } from "../types/produit-type";
import { toast } from "react-toastify";
import { getCategoryDistribution } from "../actions/actions";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList, Cell } from 'recharts';
import EmptyState from "./Empty-state";

type Props = {
  email: string;
};

export default function CategoryChart({ email }: Props) {
  const [data, setData] = useState<ChartData[]>([]);
  const [isLoading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const result = await getCategoryDistribution(email);
        if (result) {
          setData(result);
        }
      } catch (e) {
        console.error(e);
        if (e instanceof Error) {
          toast.error(e.message);
        } else {
          toast.error("Erreur inattendue");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData()
  }, [email]);

  const renderBart = (withOverride?: string) => {
  return (
   <ResponsiveContainer width="100%" height={350}>
    <BarChart
     
      responsive
      data={data}
      margin={{
        top: 5,
        right: 0,
        left: 0,
        bottom: 5,
      }}
      barCategoryGap={withOverride ? 0 :'10'}
    >
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="name" axisLine={false} tickLine={false}
      tick={{fontSize:15,fontWeight:"bold"}} />
      <YAxis width="auto" hide />
      
      
      <Bar dataKey="value" fill="#8884d8"  barSize={200} radius={[8, 8, 0, 0]}>
        <LabelList
        fill="#FFFFFF"
            dataKey="value"
            position="insideStart"
            style={{fontSize:"30px",fontWeight:'bold'}}
        />
        {
            data.map((entry,index)=>(
                <Cell key={`cell-${index}`} cursor="default"/>
            ))
        }
      </Bar>
     
      
    </BarChart>
    </ResponsiveContainer> 
  );
};
    if(data.length == 0){
     return(<div className="flex items-center justify-center">
        
        <EmptyState message="La liiste des catégories est vide"  IconComponent="PackageX"/>
     </div>)
    
    }
  return(
    <div className="mx-4 mt-6">
        {data.length<=3 ?
         (<div style={{width:`${data.length * 250}px`}}>
            {renderBart('10')}
         </div>)
         
         :(<div>{renderBart()}</div>)}
    </div>
  ) 
   
    
  
}
