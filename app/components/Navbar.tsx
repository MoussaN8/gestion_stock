"use client";
import React, { useEffect, useState } from "react";
import { NavType } from "../types/nav-type";
import { ShoppingBasket, ListTree, Menu, X,Plus, Warehouse, HandHeart, Receipt, LayoutDashboard } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { motion, spring } from "framer-motion";
import { UserButton } from "@clerk/nextjs";
import { useUser } from "@clerk/nextjs";
import { checkAndAddAssociation } from "../actions/actions";
import StockModal from "./StockModal";

const navLinks: NavType[] = [
  {
    href: "/category",
    label: "Catégories",
    icon: ListTree,
  },
   {
    href: "/nouveau-produit",
    label: "Nouveau produit",
    icon: Plus
  },
  {
    href: "/produits",
    label: "Produits",
    icon: ShoppingBasket,
  },
  {
    href: "/Don",
    label: "Faire un don",
    icon: HandHeart,
  },
  {
    href: "/transactions",
    label: "Transactions",
    icon: Receipt,
  },
  {
    href: "/",
    label: "Tableau de bord",
    icon: LayoutDashboard,
  },
  
];
type RenderLinksProps = {
  baseClass?: string;
};

export default function Navbar() {
  const [openStockModal, setOpenStockModal] = useState(false);
  // on récupérer les infos de l'utilisateur connecté
  const { user } = useUser();
  useEffect(() => {
    const run = async () => {
      if (!user?.primaryEmailAddress?.emailAddress || !user?.fullName) return;
      try {
        const res = await checkAndAddAssociation(
          user.primaryEmailAddress.emailAddress,
          user.fullName
        );
        if (res?.success) {
          console.log("Association OK");
        }
      } catch (error) {
        console.log(error);
      }
    };
    run(); // <- ici, hors de la fonction
  }, [user]);
  const [openMenu, setOpenMenu] = useState(false);
  const pathName = usePathname();
  const renderLinks = ({ baseClass = "" }: RenderLinksProps) =>(
    <>
    
    {navLinks.map(({ href, label, icon: Icon }) => {
      const isActive = pathName === href || pathName.startsWith(`${href}`);
      const btnClass = isActive
        ? "rounded text-white p-1 bg-blue-500"
        : " rounded bg-transparent text-gray-700 hover:bg-gray-100 ";
      return (
        <Link
          key={href}
          href={href}
          className={`${baseClass} ${btnClass} flex items-center justify-center gap-2 px-2 py-1 rounded mx-4 mt-4`}
        >
          <Icon />
          <span>{label}</span>
        </Link>
      )})}
      <Button className="flex items-center justify-center gap-2 px-2 py-1 rounded mx-4 mt-4" size={'sm'}
      onClick={()=>setOpenStockModal(true)}
      >
        <Warehouse /> Alimenter le stock
      </Button>
  
  
  </>
);

  
  return (
    <nav className="border-b-2 relative">
      <div className="flex items-center justify-between px-4 py-4">
        <div className="flex items-center">
          <Image
            src={"/images/logo.png"}
            width={60}
            height={60}
            alt="logo site"
          />
          <p className="font-bold">Gestion de stock</p>
        </div>
        {/*Menu hamburger */}
        <div className="w-fit lg:hidden">
          <Button
            className="bg-blue-500"
            onClick={() => setOpenMenu(!openMenu)}
          >
            <Menu></Menu>
          </Button>
        </div>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: spring, duration: 1 }}
          className={`absolute top-0 left-0 transform transition-transform duration-300 bg-neutral-100 h-screen flex flex-col z-50 w-full overflow-x-hidden ${
            openMenu ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex justify-between">
            <Button
              className="bg-red-500 size-8 mt-4 mx-4"
              onClick={() => setOpenMenu(!openMenu)}
            >
              <X></X>
            </Button>
          </div>
          {renderLinks({})}
          <div className="flex items-center justify-center px-4">
            <UserButton />
          </div>
          test
        </motion.div>

        <div className="hidden  lg:flex items-center">
          {renderLinks({})}
          <UserButton />
        </div>
      </div>
      <StockModal open={openStockModal} onOpenChange={setOpenStockModal} />
    </nav>
    
  );
}
