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
                        className={`${
                            value && value.length > 0 ? 'border-2 !border-[#A27163]' : 'border-2 border-white'
                        } w-full cursor-pointer items-center justify-start overflow-x-auto rounded-none !bg-white px-2 text-sm whitespace-nowrap text-slate-800 shadow-none [scrollbar-width:none] hover:text-slate-800 md:mx-0 [&::-webkit-scrollbar]:hidden`}
                    >
                        <span>{buttonText}</span>
                    </Button>
                </DialogTrigger>
                <DialogContent className="max-w-[320px] !rounded-none md:max-w-[380px]">
                    <DialogHeader>
                        <DialogTitle>Choose {label}</DialogTitle>
                    </DialogHeader>

                    <div className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <Input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={searchPlaceholder}
                            className="rounded-none pr-8 pl-8 text-sm focus-visible:ring-[#A27163]"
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

                    <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((opt) => (
                                <label
                                    key={String(opt.id)}
                                    className="flex cursor-pointer items-center gap-2.5 rounded px-1 py-1 text-sm text-slate-700 hover:bg-slate-50"
                                >
                                    <Checkbox checked={tempValue.includes(opt.id)} onCheckedChange={() => toggleOption(opt.id)} />
                                    {opt.hex_code && (
                                        <span
                                            className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300"
                                            style={{ backgroundColor: opt.hex_code }}
                                        />
                                    )}
                                    <span className="truncate">{opt.name}</span>
                                </label>
                            ))
                        ) : (
                            <p className="py-4 text-center text-xs text-slate-500">Tidak ada pilihan yang cocok.</p>
                        )}
                    </div>

                    <div className="mt-1 flex items-center justify-between gap-2">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setTempValue([])}
                            disabled={tempValue.length === 0}
                            className="rounded-none px-2 text-xs text-slate-500 hover:text-slate-800"
                        >
                            Clear ({tempValue.length})
                        </Button>

                        <div className="flex gap-2">
                            <DialogClose asChild>
                                <Button type="button" variant="secondary" onClick={() => setTempValue(value)} className="rounded-none">
                                    Cancel
                                </Button>
                            </DialogClose>
                            <DialogClose asChild>
                                <Button type="button" onClick={applyFilter} className="rounded-none bg-[#A27163] text-white hover:bg-[#8d5a4d]">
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
