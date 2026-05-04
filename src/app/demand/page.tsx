import DemandBoard from "@/components/demand-board";
import { getDemandBoard } from "@/lib/pledges";

export const dynamic = "force-dynamic";

export default async function DemandPage() {
  const requests = await getDemandBoard();

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-10 lg:px-8 lg:py-14">
      <section className="rounded-[36px] bg-white px-8 py-10 shadow-sm ring-1 ring-zinc-200 lg:px-12">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">Crowdfunded event creation</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950">La domanda che crea nuova offerta</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-zinc-600">
          Se la città desidera davvero un evento, PiazzaViva trasforma il desiderio in capitale, priorità e trazione per gli organizzatori.
        </p>
      </section>

      <DemandBoard requests={requests.map((request) => ({
        ...request,
        pledgeDeadline: request.pledgeDeadline?.toISOString() || null,
      }))} />
    </div>
  );
}
