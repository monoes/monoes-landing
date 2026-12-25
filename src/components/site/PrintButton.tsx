"use client";

export function PrintButton() {
  return (
    <button type="button" className="btn btn-line" onClick={() => window.print()} data-cta="whitepaper-pdf">
      Save as PDF
    </button>
  );
}
