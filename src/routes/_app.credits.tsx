import { createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/breadcrumbs";

export const Route = createFileRoute("/_app/credits")({
  component: CreditsPage,
});

const team = [
  { name: "Agneay B Nair", role: "Full-stack Developer" },
  { name: "Chetan Kumar G", role: "Full-stack Developer" },
  { name: "Ganath Avinash G R", role: "Full-stack Developer" },
  { name: "Yamuna S", role: "Backend Developer" },
  { name: "C S Deeraj", role: "Database & Game Developer" },
  { name: "Raaghav Vel P", role: "Software & Frontend Developer" },
  { name: "Yogeshwari S", role: "Software Developer" },
  { name: "Viveka S", role: "Software Developer" },
  { name: "Divya Shree R", role: "AI Developer" },
  { name: "Yamuna K", role: "Full-stack Developer" },
  { name: "Cynthia M", role: "Backend Developer" },
  { name: "M. A. Kaushik", role: "Full-stack Developer" },
];

function CreditsPage() {
  return (
    <div className="p-6 space-y-6 max-w-[1100px] mx-auto">
      <Breadcrumbs items={[{ label: "Credits" }]} />
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Credits</h1>
        <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
          The original system was built by a team of interns at the Airports Authority of India in
          2026. This public edition is based on it, has only made-up data, and is not an official
          AAI product.
        </p>
      </div>
      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {team.map((person) => (
          <li key={person.name} className="bg-card border rounded-lg p-4">
            <div className="font-medium">{person.name}</div>
            <div className="text-sm text-muted-foreground">{person.role}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
