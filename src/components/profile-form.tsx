"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useMemo, useState } from "react";
import { useToast } from "@/components/toast";

type ProfileFormProps = {
  initialName: string;
  initialBio: string;
  initialInterests: string;
};

type FormErrors = {
  name?: string;
  bio?: string;
  interests?: string;
};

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

function validate(name: string, bio: string, selectedInterests: string[]) {
  const errors: FormErrors = {};

  if (name.trim().length < 2) {
    errors.name = "Inserisci un nome di almeno 2 caratteri.";
  }

  if (bio.trim().length > 280) {
    errors.bio = "La bio non può superare i 280 caratteri.";
  }

  if (selectedInterests.length === 0) {
    errors.interests = "Seleziona almeno un interesse per personalizzare i suggerimenti.";
  }

  return errors;
}

export default function ProfileForm({
  initialName,
  initialBio,
  initialInterests,
}: ProfileFormProps) {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  const [interests, setInterests] = useState(initialInterests);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const selectedInterests = interests.split(",").filter(Boolean);
  const isValid = useMemo(
    () => Object.keys(validate(name, bio, selectedInterests)).length === 0,
    [bio, name, selectedInterests],
  );

  function toggleInterest(category: string) {
    const current = new Set(selectedInterests);
    if (current.has(category)) {
      current.delete(category);
    } else {
      current.add(category);
    }
    setInterests(Array.from(current).join(","));
    setErrors((currentErrors) => ({ ...currentErrors, interests: undefined }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = validate(name, bio, selectedInterests);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio, interests }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error || "Errore nel salvataggio del profilo.");
      }

      toast.success("Profilo aggiornato con successo.");
      router.refresh();
    } catch (submissionError) {
      toast.error(
        submissionError instanceof Error
          ? submissionError.message
          : "Errore nel salvataggio del profilo.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-[32px] border border-zinc-200 bg-white p-8 shadow-sm" noValidate>
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-zinc-950">Modifica profilo</h2>
        <p className="text-sm leading-6 text-zinc-600">
          Più dettagli aggiungi, più PiazzaViva saprà proporti eventi, follow e suggerimenti utili.
        </p>
      </div>

      <label className="block space-y-2 text-sm font-medium text-zinc-700" htmlFor="profile-name">
        <span>Nome</span>
        <input
          id="profile-name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setErrors((current) => ({ ...current, name: undefined }));
          }}
          className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "profile-name-error" : undefined}
        />
        {errors.name ? <p id="profile-name-error" className="text-sm text-red-600">{errors.name}</p> : null}
      </label>

      <label className="block space-y-2 text-sm font-medium text-zinc-700" htmlFor="profile-bio">
        <span>Bio</span>
        <textarea
          id="profile-bio"
          value={bio}
          onChange={(event) => {
            setBio(event.target.value);
            setErrors((current) => ({ ...current, bio: undefined }));
          }}
          rows={4}
          maxLength={280}
          className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
          placeholder="Racconta qualcosa di te..."
          aria-invalid={!!errors.bio}
          aria-describedby={errors.bio ? "profile-bio-error" : "profile-bio-help"}
        />
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <p id="profile-bio-help">Usa la bio per raccontare che tipo di serate, luoghi o community ami di più.</p>
          <span>{bio.length}/280</span>
        </div>
        {errors.bio ? <p id="profile-bio-error" className="text-sm text-red-600">{errors.bio}</p> : null}
      </label>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-zinc-700">Interessi</legend>
        <p className="text-sm text-zinc-500">Scegli almeno una categoria per ricevere suggerimenti personalizzati.</p>
        <div className="flex flex-wrap gap-2">
          {categoryOptions.map((category) => (
            <button
              key={category.value}
              type="button"
              onClick={() => toggleInterest(category.value)}
              aria-pressed={selectedInterests.includes(category.value)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                selectedInterests.includes(category.value)
                  ? "bg-rose-700 text-white"
                  : "border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>
        {errors.interests ? <p className="text-sm text-red-600">{errors.interests}</p> : null}
      </fieldset>

      <button
        type="submit"
        disabled={saving || !isValid}
        className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:bg-zinc-400"
      >
        {saving ? "Salvataggio..." : "Salva modifiche"}
      </button>
    </form>
  );
}
