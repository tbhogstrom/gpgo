'use client';

export default function SeedButton() {
  const handleSeed = async () => {
    if (!confirm('Seed initial recipe data? This only runs if no recipes exist.')) return;
    const res = await fetch('/api/seed', { method: 'POST' });
    const data = await res.json();
    alert(data.message || data.error);
    window.location.reload();
  };

  return (
    <button
      onClick={handleSeed}
      className="bg-stone-200 hover:bg-stone-300 text-stone-700 font-medium px-4 py-2.5 rounded-xl transition-colors text-sm"
    >
      Seed Data
    </button>
  );
}
