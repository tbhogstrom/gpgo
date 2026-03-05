'use client';

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="text-sm text-stone-500 hover:text-stone-700 border border-stone-300 px-3 py-1.5 rounded-lg"
    >
      Print
    </button>
  );
}
