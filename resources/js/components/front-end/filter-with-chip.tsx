import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Search, X } from 'lucide-react';
import * as React from 'react';

export interface FilterOption<T extends string | number> {
    id: T;
    name: string;
    hex_code?: string | null;
}

interface FilterWithChipProps<T extends string | number> {
    label: string;
    options: FilterOption<T>[];
    value: T[];
    onChange: (val: T[]) => void;
    searchPlaceholder?: string;
}

export default function FilterWithChip<T extends string | number>({
    label,
    options,
    value,
    onChange,
    searchPlaceholder = 'Cari...',
}: FilterWithChipProps<T>) {
    const [open, setOpen] = React.useState<boolean>(false);
    const [tempValue, setTempValue] = React.useState<T[]>(value);
    const [searchQuery, setSearchQuery] = React.useState<string>('');

    React.useEffect(() => {
        setTempValue(value ?? []);
    }, [value]);

    const handleOpenChange = (isOpen: boolean) => {
        setOpen(isOpen);
        if (isOpen) {
            setTempValue(value ?? []);
            setSearchQuery('');
        }
    };

    const toggleOption = (id: T) => {
        setTempValue((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]));
    };

    const applyFilter = () => {
        onChange(tempValue);
    };

    const sortedOptions = React.useMemo(
        () => [...options].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })),
        [options],
    );

    const filteredOptions = React.useMemo(() => {
        const keyword = searchQuery.trim().toLowerCase();
        if (!keyword) return sortedOptions;
        return sortedOptions.filter((opt) => opt.name.toLowerCase().includes(keyword));
    }, [sortedOptions, searchQuery]);

    const buttonText = React.useMemo(() => {
        if (!value || value.length === 0) {
            return label;
        }

        const selectedNames = value
            .map((id) => sortedOptions.find((opt) => opt.id === id)?.name)
            .filter((name): name is string => Boolean(name));

        if (selectedNames.length === 0) {
            return label;
        }

        if (selectedNames.length <= 2) {
            return selectedNames.join(', ');
        }

        const remainingCount = selectedNames.length - 2;
        return `${selectedNames.slice(0, 2).join(', ')} +${remainingCount}`;
    }, [value, sortedOptions, label]);

    return (
        <div>
            <Dialog open={open} onOpenChange={handleOpenChange}>
                <DialogTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        className={`${value && value.length > 0
                            ? '!border-[#A27163] dark:!border-[#A27163]'
                            : '!border-[#E6D9CE] dark:!border-[#E6D9CE]'
                            } font-dm-sans h-10 w-full cursor-pointer items-center justify-start overflow-x-auto rounded-xl border !bg-white px-3 text-sm font-normal whitespace-nowrap text-[#2E2522] shadow-none [scrollbar-width:none] hover:!bg-white hover:text-[#2E2522] dark:!bg-white dark:text-[#2E2522] dark:hover:!bg-white dark:hover:text-[#2E2522] [&::-webkit-scrollbar]:hidden text-[13px]`}
                    >
                        <span>{buttonText}</span>
                    </Button>
                </DialogTrigger>
                <DialogContent className="font-dm-sans max-w-[340px] !rounded-2xl border border-[#E5DDD3] bg-[#FDFBF9] p-5 text-[#2E2522] shadow-xl [color-scheme:light] md:max-w-[400px] dark:border-[#E5DDD3] dark:bg-[#FDFBF9] dark:text-[#2E2522]">
                    <DialogHeader className="border-b border-[#EFE7DF] pb-3 text-left">
                        <DialogTitle className="font-display text-lg md:text-xl font-medium text-[#2E2522]">Choose {label}</DialogTitle>
                    </DialogHeader>

                    <div className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8B5E4B]" />
                        <Input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={searchPlaceholder}
                            className="h-9.5 rounded-xl border border-[#DDD1C6] bg-white pr-8 pl-9 text-sm text-[#2E2522] shadow-none placeholder:text-[#9A8E86] focus-visible:border-[#A27163] focus-visible:ring-1 focus-visible:ring-[#A27163] dark:border-[#DDD1C6] dark:bg-white dark:text-[#2E2522]"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                aria-label="Clear search"
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    <div className="max-h-60 space-y-1 overflow-y-auto rounded-xl border border-[#EFE7DF] bg-[#FAF2EB]/50 p-1.5">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((opt) => {
                                const isChecked = tempValue.includes(opt.id);

                                return (
                                    <label
                                        key={String(opt.id)}
                                        className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${isChecked ? 'bg-[#FAF2EB] font-medium text-[#2E2522]' : 'text-[#4A413D] hover:bg-white'
                                            }`}
                                    >
                                        <Checkbox
                                            checked={isChecked}
                                            onCheckedChange={() => toggleOption(opt.id)}
                                            className="border-[#CBBFB4] bg-white data-[state=checked]:border-[#8B5E4B] data-[state=checked]:bg-[#8B5E4B] data-[state=checked]:text-white dark:border-[#CBBFB4] dark:bg-white dark:data-[state=checked]:border-[#8B5E4B] dark:data-[state=checked]:bg-[#8B5E4B]"
                                        />
                                        {opt.hex_code && (
                                            <span
                                                className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300"
                                                style={{ backgroundColor: opt.hex_code }}
                                            />
                                        )}
                                        <span className="truncate">{opt.name}</span>
                                    </label>
                                );
                            })
                        ) : (
                            <p className="py-6 text-center text-xs text-slate-500">Tidak ada pilihan yang cocok.</p>
                        )}
                    </div>

                    <div className="mt-1 flex items-center justify-between gap-2 border-t border-[#EFE7DF] pt-3">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setTempValue([])}
                            disabled={tempValue.length === 0}
                            className="cursor-pointer rounded-lg px-2.5 text-xs font-medium text-[#6B625D] hover:bg-[#FAF2EB] hover:text-[#2E2522] disabled:opacity-40 dark:text-[#6B625D] dark:hover:bg-[#FAF2EB] dark:hover:text-[#2E2522]"
                        >
                            Clear ({tempValue.length})
                        </Button>

                        <div className="flex gap-2">
                            <DialogClose asChild>
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => setTempValue(value)}
                                    className="cursor-pointer rounded-xl border border-[#DDD1C6] bg-white text-[#4A413D] hover:bg-[#FAF2EB] dark:border-[#DDD1C6] dark:bg-white dark:text-[#4A413D] dark:hover:bg-[#FAF2EB]"
                                >
                                    Cancel
                                </Button>
                            </DialogClose>
                            <DialogClose asChild>
                                <Button
                                    type="button"
                                    onClick={applyFilter}
                                    className="cursor-pointer rounded-xl bg-[#7D5748] text-white hover:bg-[#6A483B] dark:bg-[#7D5748] dark:hover:bg-[#6A483B]"
                                >
                                    Done
                                </Button>
                            </DialogClose>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
