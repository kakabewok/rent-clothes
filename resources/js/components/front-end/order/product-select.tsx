import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { FieldLabel } from '@/components/ui/field';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { getMediaUrl } from '@/lib/media';
import { cn } from '@/lib/utils';
import { Product } from '@/types/models';
import { Check, ChevronsUpDown } from 'lucide-react';
import * as React from 'react';

interface ProductSelectProps {
    value?: number;
    onChange: (value: number | undefined) => void;
    availableProducts: Product[];
    loading?: boolean;
    placeholder?: string;
    label?: string;
}

export function ProductSelect({
    value,
    onChange,
    availableProducts,
    loading = false,
    placeholder = 'Pilih Produk',
    label = 'Produk',
}: ProductSelectProps) {
    const [open, setOpen] = React.useState<boolean>(false);

    const selectedProduct = availableProducts.find((p) => p.id === value);

    return (
        <div className="font-dm-sans w-full space-y-1">
            <FieldLabel className="text-sm font-medium text-[#2E2522]">
                {label} <span className="text-red-500">*</span>
            </FieldLabel>

            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className="mt-1.5 h-10.5 w-full justify-between overflow-x-auto rounded-xl !border !border-[#E2D6CC] !bg-white px-3.5 text-sm font-normal text-[#2E2522] shadow-none hover:!border-[#8B5E4B] hover:!bg-white hover:!text-[#2E2522] focus-visible:!ring-1 focus-visible:!ring-[#8B5E4B] active:!bg-white dark:!border-[#E2D6CC] dark:!bg-white dark:text-[#2E2522] dark:hover:!bg-white dark:hover:!text-[#2E2522]"
                    >
                        {selectedProduct ? (
                            <span>
                                {selectedProduct.name} - {selectedProduct.brand?.name} ({selectedProduct.code ?? '-'})
                            </span>
                        ) : (
                            <span className="text-[#B0A49C]">{placeholder}</span>
                        )}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>

                <PopoverContent className="mt-1 w-[var(--radix-popover-trigger-width)] rounded-xl border-[#E2D6CC] bg-white p-0 text-[#2E2522] shadow-lg [color-scheme:light]">
                    <Command>
                        <CommandInput placeholder="Cari produk..." className='font-dm-sans' />
                        <CommandList>
                            <CommandEmpty>{loading ? 'Memuat produk...' : 'Tidak ada produk tersedia'}</CommandEmpty>

                            {!loading && availableProducts.length > 0 && (
                                <CommandGroup>
                                    {availableProducts.map((p) => (
                                        <CommandItem
                                            key={p.id}
                                            value={p.name}
                                            onSelect={() => {
                                                onChange(p.id);
                                                setOpen(false);
                                            }}
                                            className="flex items-center gap-3 py-2 cursor-pointer"
                                        >
                                            {/* cover image */}
                                            <img
                                                src={getMediaUrl(p.cover_image, 240)}
                                                alt={p.name}
                                                loading="lazy"
                                                decoding="async"
                                                className="h-27 w-15 rounded-none border border-slate-100 object-cover"
                                            />

                                            {/* Info */}
                                            <div className="flex flex-col font-dm-sans">
                                                <span className="text-sm font-medium text-gray-900 dark:text-white">{p.name}</span>
                                                <span className="text-xs text-slate-500 dark:text-slate-400">{p.code ?? '-'}</span>
                                                <span className="text-xs text-slate-800 dark:text-white">{p.brand?.name ?? '-'}</span>
                                            </div>

                                            {/* Check Icon */}
                                            <Check
                                                className={cn(
                                                    'ml-auto h-4 w-4 md:h-6 md:w-6 text-primary dark:text-white font-bold',
                                                    value === p.id ? 'opacity-100' : 'opacity-0',
                                                )}
                                            />
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            )}
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
    );
}
