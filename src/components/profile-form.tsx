"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type ProfileFormProps = {
  initialName: string;
  initialBio: string;
  initialInterests: string;
};

export default function ProfileForm({ initialName, initialBio, initialInterests }: ProfileFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  const [interests, setInterests] = useState(initialInterests);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio, interests }),
      });
      if (!res.ok) throw new Error("Errore nel salvataggio.");
      setMessage("Profilo aggiornato!");
      router.refresh();
    } catch {
      setMessage("Errore nel salvataggio.");
    } finally {
      setSaving(false);
    }
  }

  const categoryOptions = [
    { value: "cultura", label: "Cultura" },
    { value: "musica", label: "Musica" },
    { value: "cibo", label: "Cibo & Vino" },
    { value: "sport", label: "Sport" },
    { value: "universita", label: "Università" },
    { value: "famiglia", label: "Famiglia" },
    { value: "tradizione", label: "Tradizione" },
    { value: "social", label: "Socialità" },
  ];

  const selectedInterests = interests.split(",").filter(Boolean);

  function toggleInterest(cat: string) {
    const current = new Set(selectedInterests);
    if (current.has(cat)) {
      current.delete(cat);
    } else {
      current.add(cat);
    }
    setInterests(Array.from(current).join(","));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-[32px] border border-zinc-200 bg-white p-8 shadow-sm">
      <h2 className="text-xl font-semibold text-zinc-950">Modifica profilo</h2>

      <label className="block space-y-2 text-sm font-medium text-zinc-700">
        <span>Nome</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
        />
      </label>

      <label className="block space-y-2 text-sm font-medium text-zinc-700">
        <span>Bio</span>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          placeholder="Racconta qualcosa di te..."
        />
      </label>

      <div className="space-y-2">
        <p className="text-sm font-medium text-zinc-700">Interessi</p>
        <div className="flex flex-wrap gap-2">
          {categoryOptions.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => toggleInterest(cat.value)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                selectedInterests.includes(cat.value)
                  ? "bg-rose-700 text-white"
                  : "border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {message && (
        <p className={`text-sm font-medium ${message.includes("Errore") ? "text-red-600" : "text-emerald-600"}`}>
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:bg-zinc-400"
      >
        {saving ? "Salvataggio..." : "Salva modifiche"}
      </button>
    </form>
  );
}
