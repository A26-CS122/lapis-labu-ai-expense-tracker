export default function PlaceholderPage({ title }) {
    return (
        <div className="animate-[fadeSlideUp_0.25s_ease-out_both] rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 dark:bg-charcoal-card dark:ring-white/10">
            <style>{`
                @keyframes fadeSlideUp {
                    from {
                        opacity: 0;
                        transform: translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                Halaman ini akan dibuat pada issue berikutnya.
            </p>
        </div>
    )
}