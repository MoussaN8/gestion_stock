import {string, z} from "zod";

export const produitSchema = z.object({
    name:z.string(),
    description:z.string(),
    prix:z.coerce.number(),
    quantite:z.coerce.number().int().min(0),
    Unite:z.string().default(''),
    categoryId:string().uuid(),
    
})

export const updateProduitSchema = produitSchema.partial();

export type ProduitInput = z.infer<typeof produitSchema>
export type UpdateProduitInput = z.infer<typeof updateProduitSchema>