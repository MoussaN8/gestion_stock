import { currentUser } from "@clerk/nextjs/server";
import ProductOverview from "./components/ProductOverview";
import Wrapper from "./components/Wrapper";
import CategoryChart from "./components/CategoryChart";
import RecentTransactions from "./components/RecentTransactions";
import Summary from "./components/Summary";

export default async function Home() {
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  if (!email) return;
  return (
    <div>
      <Wrapper>
        <div className=" flex flex-col">
          <ProductOverview email={email} />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 mx-4 mt-4">
            {/* Graphe */}
            <div className="lg:col-span-2 rounded-xl border p-4">
              <CategoryChart email={email} />
            </div>

            {/* Sidebar progression */}
            <div className="rounded-xl border p-4">
              <h3 className="mb-4 text-lg font-semibold">Progression</h3>
              <Summary email={email} />
            </div>
          </div>
          <RecentTransactions email={email}  />
        </div>
      </Wrapper>
    </div>
  );
}
