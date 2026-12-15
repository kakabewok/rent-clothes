import { getSavedCatalogQuery, syncScheduleToSavedCatalogQuery } from '@/lib/catalog-navigation';
import { Branch, Filter } from '@/types/models';
import { router } from '@inertiajs/react';
import { format, isValid, parse } from 'date-fns';
import { useEffect, useState } from 'react';

interface ScheduleModalProps {
    isUnclose: boolean;
    onClose: () => void;
    baseFilters: Filter;
    branchs: Branch[];
    redirectPath?: string;
}

const ScheduleModal = ({ isUnclose, onClose, baseFilters, branchs, redirectPath }: ScheduleModalProps) => {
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
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50" onClick={() => !isUnclose && onClose()}>
            <div className="relative z-50 mx-2 w-full max-w-md bg-white p-5 shadow-sm md:mx-0" onClick={(e) => e.stopPropagation()}>
                {/* header */}
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-slate-800">Cek Jadwal Ketersediaan</h2>
                    {!isUnclose && (
                        <button type="button" onClick={onClose} className="cursor-pointer p-1.5 text-slate-700 hover:text-slate-800">
                            ✕
                        </button>
                    )}
                </div>

                <hr className="mt-2 mb-6 border-[0.5px] border-slate-100" />

                {/* form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Tanggal Pakai</label>
                        <input
                            type="date"
                            name="useByDate"
                            value={form.useByDate}
                            onChange={handleChange}
                            min={getTodayDate()}
                            className="mt-1 w-full cursor-pointer border border-slate-300 px-3 py-2 text-sm text-slate-700"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">Durasi Pakai (Hari)</label>
                        <div className="mt-1 flex items-center justify-start border border-slate-300 text-slate-700">
                            {/* minus */}
                            <button
                                type="button"
                                onClick={() =>
                                    setForm({
                                        ...form,
                                        duration: Math.max(1, Number(form.duration) - 1),
                                    })
                                }
                                className="cursor-pointer bg-[#565449] px-3 py-2 text-white"
                            >
                                -
                            </button>

                            {/* Input number */}
                            <input
                                type="number"
                                min="1"
                                name="duration"
                                value={form.duration}
                                onChange={handleChange}
                                className="w-full px-3 py-2 text-sm focus:ring-0 focus:outline-none"
                            />

                            {/* plus */}
                            <button
                                type="button"
                                onClick={() =>
                                    setForm({
                                        ...form,
                                        duration: Number(form.duration) + 1,
                                    })
                                }
                                className="cursor-pointer bg-[#565449] px-3 py-2 text-white"
                            >
                                +
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">Tipe Pengiriman</label>
                        <select
                            name="shippingType"
                            value={form.shippingType}
                            onChange={handleChange}
                            className="mt-1 w-full rounded-none border border-slate-300 px-3 py-2 text-sm text-slate-700"
                        >
                            <option value="">-- Pilih --</option>
                            <option value="Next day">Next Day</option>
                            <option value="Same day">Same Day</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">Asal Pengiriman</label>
                        <select
                            name="city"
                            value={form.city}
                            onChange={handleChange}
                            className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm text-slate-700"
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

                    <button type="submit" className="w-full cursor-pointer bg-[#565449] py-2 font-medium text-white">
                        Cari
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ScheduleModal;
