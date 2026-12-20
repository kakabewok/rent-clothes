'use client';
import { Product } from '@/types/models';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';

const AvailabilityCalendar = lazy(() => import('./availability-calendar'));

interface CalendarToggleProps {
    allSizesUnavailable: boolean;
    product: Product;
}

export default function CalendarToggle({ allSizesUnavailable, product }: CalendarToggleProps) {
    const [showCalendar, setShowCalendar] = useState<boolean>(false);

    if (allSizesUnavailable) return null;

    return (
        <div className="mt-2">
            <button
                type="button"
                onClick={() => setShowCalendar((prev) => !prev)}
                className="cursor-pointer rounded-sm bg-[#C6416A] px-3 py-2 text-sm font-medium text-white transition-all md:text-sm"
            >
                <div className="flex items-center justify-center gap-2">
                    <Calendar size={17} />
                    <span className="text-sm md:text-md lg:text-lg font-semibold">
                        {showCalendar ? 'Tutup ' : 'Lihat '}
                        Ketersediaan
                    </span>
                </div>
            </button>

            <AnimatePresence initial={false}>
                {showCalendar && (
                    <motion.div
                        key="calendar"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="overflow-hidden"
                    >
                        <Suspense fallback={<div className="py-6 text-center text-xs text-slate-500">Memuat kalender...</div>}>
                            <AvailabilityCalendar bookedDates={product.booked_dates ?? []} />
                        </Suspense>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
