import { readCategories } from "@/app/actions/category/category.actions";
import { currentUser } from "@clerk/nextjs/server";
import CategoriesClient from "./CategoriesClient";


export default async function CategoriesPage() {
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  if (!email) {
    return <p>Veuillez vous connecter</p>;
  }

  const categories = await readCategories(email);

  return (
    <CategoriesClient
      initialCategories={categories}
      mail={email}
      userN={user.fullName ?? ""}
    />
  );
}
