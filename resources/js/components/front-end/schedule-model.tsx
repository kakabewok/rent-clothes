import { getSavedCatalogQuery, syncScheduleToSavedCatalogQuery } from '@/lib/catalog-navigation';
import { Branch, Filter } from '@/types/models';
import { router } from '@inertiajs/react';
import { format, isValid, parse } from 'date-fns';
import { Calendar, Minus, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface ScheduleModalProps {
    isUnclose: boolean;
    onClose: () => void;
    baseFilters: Filter;
    branchs: Branch[];
    redirectPath?: string;
}

const ScheduleModal = ({ isUnclose, onClose, baseFilters, branchs, redirectPath }: ScheduleModalProps) => {
    const dateInputRef = useRef<HTMLInputElement>(null);
    const [form, setForm] = useState<Filter>({
        ...baseFilters,
        useByDate: normalizeDate(baseFilters.useByDate),
    });

    useEffect(() => {
        const getFiltersFromUrl = () => {
            const params = new URLSearchParams(window.location.search);
            const filters: Record<string, unknown> = { ...baseFilters };

            params.forEach((value, key) => {
                if (value === 'true') {
                    filters[key] = true;
                } else if (value === 'false') {
                    filters[key] = false;
                } else if (!isNaN(Number(value)) && value.trim() !== '') {
                    filters[key] = Number(value);
                } else {
                    filters[key] = value;
                }
            });

            return filters;
        };

        if (isUnclose) {
            const filters = getFiltersFromUrl();
            setForm({
                ...filters,
                useByDate: normalizeDate(filters.useByDate as string),
            } as Filter);
        }
    }, [baseFilters, isUnclose]);

    function getTodayDate(): string {
        const today = new Date();
        return today.toISOString().split('T')[0];
    }

    function normalizeDate(dateStr: string): string {
        const parsed = parse(dateStr, 'dd-MM-yyyy', new Date());
        return format(isValid(parsed) ? parsed : new Date(), 'yyyy-MM-dd');
    }

    function toDDMMYYYY(dateStr: string): string {
        const parsed = parse(dateStr, 'yyyy-MM-dd', new Date());
        return format(isValid(parsed) ? parsed : new Date(), 'dd-MM-yyyy');
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const formattedUseByDate = toDDMMYYYY(form.useByDate);
        const targetPath = redirectPath ?? window.location.pathname;
        const baseSearch =
            targetPath === '/' && window.location.pathname !== '/'
                ? (getSavedCatalogQuery() ?? '')
                : window.location.search;
        const params = new URLSearchParams(baseSearch);

        const nextSchedule = {
            ...form,
            useByDate: formattedUseByDate,
        };

        Object.entries(nextSchedule).forEach(([key, value]) => {
            if (value !== null && value !== undefined && value !== '') {
                params.set(key, String(value));
            } else {
                params.delete(key);
            }
        });

        syncScheduleToSavedCatalogQuery({
            useByDate: formattedUseByDate,
            duration: Number(form.duration),
            city: String(form.city ?? ''),
            shippingType: form.shippingType,
        });

        const url = `${targetPath}?${params.toString()}`;

        router.get(
            url,
            {},
            {
                preserveScroll: true,
                preserveState: targetPath === window.location.pathname,
                replace: true,
            },
        );

        onClose();
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-[1px] [color-scheme:light]"
            onClick={() => !isUnclose && onClose()}
        >
            <div
                className="relative z-50 w-full max-w-md rounded-2xl border border-[#EAE0D7] bg-[#FDFBF9] p-5 shadow-xl sm:p-6"
                onClick={(e) => e.stopPropagation()}
            >
                {/* header */}
                <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-medium text-[#2A221E]">Cek Jadwal Ketersediaan</h2>
                    {!isUnclose && (
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Tutup modal"
                            className="cursor-pointer rounded-full p-1 text-[#5A504B] transition-colors hover:bg-[#EFE7DF] hover:text-[#2A221E]"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    )}
                </div>

                <hr className="mt-3 mb-5 border-t border-[#EAE0D7]" />

                {/* form */}
                <form onSubmit={handleSubmit} className="font-dm-sans space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-[#3D3430]">Tanggal Pakai</label>
                        <div
                            onClick={() => dateInputRef.current?.showPicker?.()}
                            className="mt-1.5 flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#DDD1C6] bg-white px-3.5 py-2.5 transition-colors focus-within:border-[#8B5E4B]"
                        >
                            <Calendar className="h-4.5 w-4.5 shrink-0 text-[#8B5E4B]" />
                            <input
                                ref={dateInputRef}
                                type="date"
                                name="useByDate"
                                value={form.useByDate}
                                onChange={handleChange}
                                min={getTodayDate()}
                                className="w-full cursor-pointer bg-transparent text-sm text-[#2A221E] focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-[#3D3430]">Durasi Pakai (Hari)</label>
                        <div className="mt-1.5 flex items-center justify-between rounded-xl border border-[#DDD1C6] bg-white px-2.5 py-1.5">
                            {/* minus */}
                            <button
                                type="button"
                                aria-label="Kurangi durasi"
                                onClick={() =>
                                    setForm({
                                        ...form,
                                        duration: Math.max(1, Number(form.duration) - 1),
                                    })
                                }
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#EFE7DF] text-[#5C4D45] transition-colors hover:bg-[#E4D8CC]"
                            >
                                <Minus className="h-4 w-4" />
                            </button>

                            {/* Input number */}
                            <input
                                type="number"
                                min="1"
                                name="duration"
                                value={form.duration}
                                onChange={handleChange}
                                className="font-dm-sans w-20 [appearance:textfield] bg-transparent text-center text-sm font-medium text-[#2A221E] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                            />

                            {/* plus */}
                            <button
                                type="button"
                                aria-label="Tambah durasi"
                                onClick={() =>
                                    setForm({
                                        ...form,
                                        duration: Number(form.duration) + 1,
                                    })
                                }
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#EFE7DF] text-[#5C4D45] transition-colors hover:bg-[#E4D8CC]"
                            >
                                <Plus className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-[#3D3430]">Tipe Pengiriman</label>
                        <select
                            name="shippingType"
                            value={form.shippingType}
                            onChange={handleChange}
                            className="mt-1.5 w-full cursor-pointer rounded-xl border border-[#DDD1C6] bg-white px-3.5 py-2.5 text-sm text-[#2A221E] transition-colors focus:border-[#8B5E4B] focus:outline-none"
                        >
                            <option value="">-- Pilih --</option>
                            <option value="Next day">Next Day</option>
                            <option value="Same day">Same Day</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-[#3D3430]">Asal Pengiriman</label>
                        <select
                            name="city"
                            value={form.city}
                            onChange={handleChange}
                            className="mt-1.5 w-full cursor-pointer rounded-xl border border-[#DDD1C6] bg-white px-3.5 py-2.5 text-sm text-[#2A221E] transition-colors focus:border-[#8B5E4B] focus:outline-none"
                        >
                            <option value="">-- Pilih --</option>
                            {branchs &&
                                branchs.length > 0 &&
                                branchs.map((branch) => (
                                    <option key={branch.id} value={`${branch.id}`}>
                                        {branch.name}
                                    </option>
                                ))}
                        </select>
                    </div>

                    <button
                        type="submit"
                        className="font-display mt-2 w-full cursor-pointer rounded-xl bg-[#545245] py-3 text-lg font-medium text-white transition-colors hover:bg-[#434136]"
                    >
                        Cari
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ScheduleModal;
