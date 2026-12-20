import { Branch, Filter } from '@/types/models';
import { addDays, format, isValid, parse, subDays } from 'date-fns';
import { id } from 'date-fns/locale';
import { CalendarDays, MapPin } from 'lucide-react';

const NoteBox = ({ branchs }: { branchs: Branch[] }) => {
    const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');

    const filter: Filter = {
        useByDate: params.get('useByDate') || '',
        duration: Number(params.get('duration') || 0),
        city: params.get('city') || '',
        shippingType: params.get('shippingType') || 'Next day',
    };

    const parsed = parse(filter.useByDate, 'dd-MM-yyyy', new Date());
    const useDate = isValid(parsed) ? parsed : new Date();
    const shipDate = filter.shippingType === 'Next day' ? subDays(useDate, 2) : subDays(useDate, 1);
    const returnDate = addDays(useDate, filter.duration);

    const formatDate = (date: Date) => format(date, 'dd MMMM yyyy', { locale: id });

    const branchName = branchs.find((b) => b.id.toString() === filter.city)?.name || 'Bandung';

    return (
        <section aria-label="Jadwal Sewa" className="my-3 w-full px-4 md:my-3.5 md:px-12 lg:px-16">
            <div className="mx-auto w-full rounded-2xl border border-[#EBE2DA] bg-white px-4 py-4 shadow-xs md:px-6 md:py-5">
                <div className="flex flex-col gap-2 md:gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-5">
                    {/* Header: Calendar icon + Rental Schedule */}
                    <div className="flex items-center gap-3.5 lg:shrink-0">
                        <CalendarDays className="h-7 w-7 shrink-0 text-[#8B5E4B] md:h-8 md:w-8" strokeWidth={1.6} />
                        <div className="border-l border-[#D9C7B8] pl-3.5">
                            <h3 className="font-display text-lg md:text-xl leading-tight font-medium text-[#2A221E] italic lg:text-2xl">
                                Rental Schedule
                            </h3>
                            <p className="font-dm-sans mt-0.5 text-[11px] text-[#5C534E] md:text-[13px]">
                                Menampilkan dress yang dapat dikirim pada jadwal berikut:
                            </p>
                        </div>
                    </div>

                    {/* Dates: Delivery / Usage / Return */}
                    <div className="font-dm-sans grid grid-cols-3 divide-x divide-[#E5D8CE] border-y border-[#EFE7E0] py-3 text-center lg:flex-1 lg:border-x lg:border-y-0 lg:px-4 lg:py-0">
                        <div className="px-1 sm:px-3">
                            <p className="text-[11px] text-[#6B625D] sm:text-xs">Delivery</p>
                            <p className="mt-0.5 text-[11px] font-semibold text-[#2A221E] sm:text-sm">{formatDate(shipDate)}</p>
                        </div>
                        <div className="px-1 sm:px-3">
                            <p className="text-[11px] text-[#6B625D] sm:text-xs">Usage</p>
                            <p className="mt-0.5 text-[11px] font-semibold text-[#2A221E] sm:text-sm">{formatDate(useDate)}</p>
                        </div>
                        <div className="px-1 sm:px-3">
                            <p className="text-[11px] text-[#6B625D] sm:text-xs">Return</p>
                            <p className="mt-0.5 text-[11px] font-semibold text-[#2A221E] sm:text-sm">{formatDate(returnDate)}</p>
                        </div>
                    </div>

                    {/* Branch / Area */}
                    <div className="font-dm-sans flex items-center justify-center gap-1.5 text-xs text-[#4A413D] sm:text-sm lg:shrink-0 lg:justify-start">
                        <MapPin className="h-4 w-4 shrink-0 text-[#8B5E4B]" strokeWidth={1.8} />
                        <span>
                            Pengiriman dari area <span className="font-semibold text-[#2A221E]">{branchName}</span>
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default NoteBox;
