import { useState } from 'react';

const PROVIDER_OPTIONS = [
    'BCA',
    'Mandiri',
    'BNI',
    'BRI',
    'CIMB Niaga',
    'Permata',
    'Danamon',
    'Gopay',
    'OVO',
    'DANA',
    'ShopeePay',
    'Bank Jago',
    'Bank BJB',
    'Bank Mega',
    'BSI',
    'Bank ANZ Indonesia',
    'Bank Muamalat',
    'Citibank Indonesia',
    'HSBC Indonesia',
    'Maybank Indonesia',
    'OCBC NISP',
    'Panin Bank',
    'UOB Indonesia',
    'SeaBank',
    'Jenius',
    'LinkAja',
    'Commonwealth Bank Indonesia',
    'Sinarmas Bank',
    'Blu',
    'Allo Bank',
    'Neo Commerce Bank',
    'Bank Banten',
    'Bank BSG',
    'Bank Bengkulu',
    'Bank BJB Syariah',
    'Bank BPD Bali',
    'Bank Aceh',
];

type ProviderAutocompleteProps = {
    value?: string;
    onChange: (value: string) => void;
    error?: string;
};

function ProviderAutocomplete({ value, onChange, error }: ProviderAutocompleteProps) {
    const [isOpen, setIsOpen] = useState<boolean>(false);

    const filteredProviders = PROVIDER_OPTIONS.filter((prov) => prov.toLowerCase().includes((value ?? '').toLowerCase()));

    return (
        <div className="relative">
            <input
                type="text"
                value={value ?? ''}
                placeholder="Ketuk bank/provider"
                className="font-dm-sans h-10.5 w-full rounded-xl border border-[#E2D6CC] bg-white px-3.5 py-2 text-sm text-[#2E2522] placeholder:text-[#B0A49C] focus:border-[#8B5E4B] focus:ring-1 focus:ring-[#8B5E4B] focus:outline-none"
                autoComplete="off"
                onFocus={() => setIsOpen(true)}
                onBlur={() => setTimeout(() => setIsOpen(false), 100)}
                onChange={(e) => {
                    onChange(e.target.value);
                    setIsOpen(true);
                }}
            />

            {isOpen && filteredProviders.length > 0 && (
                <ul className="font-dm-sans absolute z-20 mt-1.5 max-h-48 w-full overflow-auto rounded-xl border border-[#E2D6CC] bg-white text-sm text-[#2E2522] shadow-md">
                    {filteredProviders.map((prov) => (
                        <li
                            key={prov}
                            className="cursor-pointer px-3.5 py-2 hover:bg-[#FAF2EB]"
                            onMouseDown={() => {
                                onChange(prov);
                                setIsOpen(false);
                            }}
                        >
                            {prov.toUpperCase()}
                        </li>
                    ))}
                </ul>
            )}

            {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
        </div>
    );
}

export default ProviderAutocomplete;
