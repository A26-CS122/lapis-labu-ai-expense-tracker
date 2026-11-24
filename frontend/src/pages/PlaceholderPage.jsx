export default function PlaceholderPage({ title }) {
    return (
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 dark:bg-charcoal-card dark:ring-white/10">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                Halaman ini akan dibuat pada issue berikutnya.
            </p>
        </div>
    )
}