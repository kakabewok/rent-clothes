import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupTextarea } from '@/components/ui/input-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AppSetting, Product } from '@/types/models';
import { formatWhatsAppNumber } from '@/utils/format';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from '@inertiajs/react';
import axios from 'axios';
import { format, startOfDay } from 'date-fns';
import { id } from 'date-fns/locale';
import { ChevronRight, Eye, Loader2, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { toast, Toaster } from 'sonner';
import { route } from 'ziggy-js';
import { z } from 'zod';
import AppLogo from '../app-logo';
import OrderSummary from './order-summary';
import { ProductSelect } from './product-select';
import ProviderAutocomplete from './provider-auto-complete';

const EXPEDITION_OPTIONS = ['Self Pickup', 'Paxel', 'TIKI', 'GoSend'];

const SHIPPING_OPTIONS = [
    { value: 'Same day', label: 'Same Day' },
    { value: 'Next day', label: 'Next Day' },
];

const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const MAX_FILE_SIZE = 2048; // 2MB

// --- utils ---
const addDays = (date: Date, days: number) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

const subDays = (date: Date, days: number) => {
    const result = new Date(date);
    result.setDate(result.getDate() - days);
    return result;
};

// --- zod schema ---
const orderItemSchema = z.object({
    id: z.string().optional(),
    product_id: z.number().min(1, 'Produk wajib diisi.'),
    size_id: z.number().min(1, 'Ukuran wajib diisi.'),
    type: z.string().nullable().optional(),
    quantity: z.number().min(1, 'Minimal 1.'),
    rent_periode: z.number().min(1, 'Minimal 1 hari.'),
    shipping: z.string().min(1, 'Jenis pengiriman wajib diisi.'),
    product_name: z.string().optional(),
    size_label: z.string().optional(),

    use_by_date: z.date().min(startOfDay(addDays(new Date(), 1)), { message: 'Minimal digunakan untuk besok.' }),
    estimated_delivery_date: z.date().min(startOfDay(new Date()), { message: 'Minimal dikirim hari ini.' }),
    estimated_return_date: z.date().min(startOfDay(addDays(new Date(), 2)), { message: 'Minimal pengembalian lusa.' }),
});

const orderFormSchema = z.object({
    // --- REVISI 1 ---//
    // name: z.string().optional().or(z.literal('')),
    // phone_number: z
    //     .string()
    //     .regex(/^(\+62|0)\d{9,13}$/, 'Format nomor HP tidak valid. Contoh: 0812...')
    //     .optional()
    //     .or(z.literal('')),
    // address: z.string().optional().or(z.literal('')),
    expedition: z.string().optional().or(z.literal('')),
    account_number: z.string().optional().or(z.literal('')),
    account_holder: z.string().optional().or(z.literal('')),
    provider_name: z.string().optional().or(z.literal('')),

    recipient: z.string().optional().or(z.literal('')),
    // social_media: z.string().optional().or(z.literal('')),
    // --- REVISI 1 ---//

    // shipping info
    name: z.string().min(1, 'Nama wajib diisi.'),
    social_media: z.string().min(1, 'Instagram wajib diisi.'),
    phone_number: z.string().regex(/^(\+62|0)\d{9,13}$/, 'Nomor hp tidak valid.'),
    identity_image: z
        .union([
            z
                .instanceof(File)
                .refine((file) => ACCEPTED_IMAGE_TYPES.includes(file.type), {
                    message: ' Hanya menerima format jpg, jpeg, png atau webp.',
                })
                .refine((file) => file.size <= MAX_FILE_SIZE * 1024, {
                    message: ` Gambar lebih dari ${MAX_FILE_SIZE / 1000} kb.`,
                }),
            z.string(),
        ])
        .optional(),
    address: z.string().min(1, 'Alamat wajib diisi.'),
    // expedition: z.string().min(1, 'Jasa ekspedisi wajib diisi.'), --- REVISI 1

    // deposit return info
    // account_number: z.string().min(5, 'Nomor rekening/akun minimal 5 digit.'), --- REVISI 1
    // provider_name: z.string().min(1, 'Nama provider wajib diisi.'), --- REVISI 1

    // items
    items: z.array(orderItemSchema).min(1, 'Minimal 1 item.'),

    // order notes
    desc: z.string().max(500, 'Catatan maksimal 500 karakter.').optional().or(z.literal('')),
    agreement: z.boolean().optional(),
});

type OrderFormData = z.infer<typeof orderFormSchema>;

export type OrderItemData = z.infer<typeof orderItemSchema>;

interface OrderFormProps {
    setting: AppSetting;
    product: Product;
}

export default function OrderForm({ setting }: OrderFormProps) {
    // const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [availableProductsMap, setAvailableProductsMap] = useState<Record<number, Product[]>>({});

    const [loading, setLoading] = useState<boolean>(false);

    const form = useForm<OrderFormData>({
        resolver: zodResolver(orderFormSchema),
        defaultValues: {
            name: '',
            phone_number: '',
            identity_image: undefined,
            address: '',
            expedition: '',
            account_number: '',
            account_holder: '',
            provider_name: '',
            desc: '',
            social_media: '',
            recipient: '',
            items: [
                {
                    product_id: 0,
                    size_id: 0,
                    type: '',
                    quantity: 1,
                    rent_periode: 1,
                    shipping: SHIPPING_OPTIONS[1].value,
                    use_by_date: startOfDay(addDays(startOfDay(new Date()), 2)),
                    estimated_delivery_date: startOfDay(new Date()),
                    estimated_return_date: startOfDay(addDays(startOfDay(new Date()), 3)),
                },
            ],
        },
    });

    const { control, handleSubmit, watch, getValues, setValue } = form;
    const { fields, append, remove } = useFieldArray({
        control,
        name: 'items',
    });

    const items = watch('items');
    const isAgreed = watch('agreement');
    // temporary revisi 1
    // const firstItem = items?.[0];
    // const isItemFilled =
    //     firstItem &&
    //     firstItem.product_id &&
    //     firstItem.size_id &&
    //     firstItem.quantity &&
    //     firstItem.rent_periode &&
    //     firstItem.shipping &&
    //     firstItem.use_by_date &&
    //     watch('name') &&
    //     watch('phone_number') &&
    //     watch('address') &&
    //     watch('expedition') &&
    //     watch('provider_name') &&
    //     watch('account_number');

    const clearForm = (type: string) => {
        form.reset();
        setAvailableProductsMap({});
        // setPreviewImage(null);
        const fileInput = document.getElementById('identity_image') as HTMLInputElement | null;
        if (fileInput) fileInput.value = '';

        if (type == 'reset') {
            toast.info('Form berhasil direset.');
        }
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const createWhatsAppMessage = (payload: any): string => {
        // const message = encodeURIComponent(
        //     `Halo! \nAku udah isi form order, berikut detail pesanannya:\n\n` +
        //         `Nama: ${payload.name}\n` +
        //         `Nama Penerima: ${payload.recipient}\n` +
        //         `Instagram: ${payload.social_media}\n` +
        //         `No. HP: ${payload.phone_number}\n` +
        //         `Foto KTP: ${payload.identity_image ? `Sudah diupload` : `Belum diupload`}\n` +
        //         `Expedisi: ${payload.expedition}\n` +
        //         `Alamat: ${payload.address}\n` +
        //         `Catatan: ${payload.desc ?? '-'}\n` +
        //         `Daftar Item:\n\n` +
        //         payload.items
        //             .map(
        //                 (item: OrderItemData, i: number) =>
        //                     `${i + 1}. Produk: ${item.product_name}
        //                 \n Ukuran: ${item.size_label}
        //                 \n Tipe: ${item.type ?? '-'}
        //                 \n Jumlah: ${item.quantity}
        //                 \n Jenis Pengiriman: ${item.shipping}
        //                 \n Durasi Sewa: ${item.rent_periode} hari
        //                 \n Tanggal digunakan: ${format(item.use_by_date, 'EEEE, dd MMM yyyy', { locale: id })}
        //                 \n Tanggal Kirim: ${format(item.estimated_delivery_date, 'EEEE, dd MMM yyyy', { locale: id })}
        //                 \n Tanggal Kembali: ${format(item.estimated_return_date, 'EEEE, dd MMM yyyy', { locale: id })}`,
        //             )
        //             .join('\n\n') +
        //         `\n\nMohon konfirmasinya ya, terima kasih.`,
        // );

        const message = encodeURIComponent(
            `Halo! Aku udah isi form order, berikut detail pesanannya:\n\n` +
            `DATA DIRI\n` +
            `Nama: ${payload.name}\n` +
            `Nama Penerima: ${payload.recipient}\n` +
            `Instagram: ${payload.social_media}\n` +
            `No. HP: ${payload.phone_number}\n` +
            `Foto KTP: ${payload.identity_image ? 'Sudah diupload' : 'Belum diupload'}\n\n` +
            `Alamat: ${payload.address}\n\n` +
            `Expedisi: ${payload.expedition}\n\n` +
            `Catatan: ${payload.desc ?? '-'}\n\n` +
            payload.items
                .map(
                    (item: OrderItemData, i: number) =>
                        `ORDER ${i + 1}\n` +
                        `Produk: ${item.product_name}\n` +
                        `Tipe: ${item.type ?? '-'}\n` +
                        `Jumlah: ${item.quantity}\n` +
                        `Tanggal Kirim: ${format(item.estimated_delivery_date, 'EEEE, dd MMM yyyy', { locale: id })}\n` +
                        `Tanggal Pakai: ${format(item.use_by_date, 'EEEE, dd MMM yyyy', { locale: id })}\n` +
                        `Tanggal Kembali: ${format(item.estimated_return_date, 'EEEE, dd MMM yyyy', { locale: id })}`,
                )
                .join('\n\n') +
            `\n\nPENGEMBALIAN DEPOSIT\n` +
            `Nama Bank: ${payload.provider_name}\n` +
            `Nama Pemilik Akun: ${payload.account_holder}\n` +
            `No. Rekening: ${payload.account_number}\n\n` +
            `Mohon konfirmasinya ya, terima kasih.`,
        );

        return `https://wa.me/${formatWhatsAppNumber(setting.whatsapp_number ?? '628877935678')}?text=${message}`;
    };

    const onSubmit = (data: OrderFormData) => {
        if (!isAgreed) {
            toast.warning('Jangan lupa centang persetujuan dulu sebelum lanjut.');
            return;
        }

        setLoading(true);

        const computedItems = data.items.map((item) => {
            const delivery = item.use_by_date && item.shipping ? subDays(new Date(item.use_by_date), item.shipping === 'Same day' ? 1 : 2) : null;
            const returnDate = item.use_by_date && item.rent_periode ? addDays(new Date(item.use_by_date), item.rent_periode) : null;

            return {
                ...item,
                estimated_delivery_date: delivery ? format(delivery, 'yyyy-MM-dd') : '',
                estimated_return_date: returnDate ? format(returnDate, 'yyyy-MM-dd') : '',
                use_by_date: item.use_by_date ? format(new Date(item.use_by_date), 'yyyy-MM-dd') : '',
            };
        });

        const payload = {
            ...data,
            items: computedItems,
            agreement: data.agreement ? 1 : 0,
        };

        const formData = new FormData();

        Object.entries(payload).forEach(([key, value]) => {
            if (key === 'identity_image' && value instanceof File) {
                formData.append(key, value);
            } else if (key !== 'items') {
                formData.append(key, String(value ?? ''));
            }
        });

        payload.items.forEach((item, index) => {
            Object.entries(item).forEach(([field, val]) => {
                formData.append(`items[${index}][${field}]`, String(val ?? ''));
            });
        });

        router.post(route('order.store'), formData, {
            forceFormData: true,
            onSuccess: () => {
                toast.dismiss();
                setLoading(false);

                const whatsAppUrl = createWhatsAppMessage(payload);
                window.open(whatsAppUrl, '_blank');

                toast.success(<p className="text-sm font-semibold">Pesanan berhasil disimpan!</p>, {
                    description: (
                        <div className="mt-2 flex max-w-[90vw] flex-col gap-2">
                            <p className="text-xs">Jika tidak ter-redirect otomatis, klik tombol di bawah ini:</p>
                            <button
                                onClick={() => window.open(whatsAppUrl, '_blank')}
                                className="cursor-pointer rounded-sm bg-green-500 px-3 py-1.5 text-sm text-white transition-all duration-400 hover:bg-green-600"
                            >
                                Konfirmasi via WhatsApp
                            </button>
                        </div>
                    ),
                    duration: 60000,
                });

                clearForm('submit');
            },
            onError: (errors) => {
                toast.dismiss();
                setLoading(false);
                toast.error('Terjadi kesalahan, periksa kembali data.');
                console.error('Error:', errors);
            },
            onFinish: () => setLoading(false),
        });
    };

    const formatDateDMY = (date: Date) => {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    };

    const handleSearchProducts = async (item: OrderItemData, index: number) => {
        if (!item.use_by_date || !item.shipping || !item.rent_periode) {
            toast.error('Mohon isi dulu Tanggal digunakan, Lama Sewa dan Jenis Pengiriman.');
            return;
        }

        setLoading(true);
        try {
            const params = {
                useByDate: formatDateDMY(item.use_by_date),
                shippingType: item.shipping,
                duration: item.rent_periode,
            };

            const res = await axios.get('/api/products/available', { params });

            if (res.data.length === 0) {
                toast.warning('Tidak ada produk tersedia untuk jadwal tersebut.');
            }

            setAvailableProductsMap((prev) => ({
                ...prev,
                [index]: res.data,
            }));
        } catch (err) {
            console.error('Error retrieving products data:', err);
        } finally {
            setLoading(false);
        }
    };

    const getSelectedProduct = (item: OrderItemData, index: number) => {
        return availableProductsMap[index]?.find((p) => p.id === item.product_id);
    };

    const formatDate = (item: OrderItemData) => {
        const shipDate = item.shipping === 'Next day' ? subDays(item.use_by_date, 2) : subDays(item.use_by_date, 1);
        const formattedShipDate = format(shipDate, 'dd MMMM yyyy', { locale: id });

        const returnDate = addDays(item.use_by_date, item.rent_periode);
        const formattedReturnDate = format(returnDate, 'dd MMMM yyyy', { locale: id });

        const formattedUseByDate = format(item.use_by_date, 'dd MMMM yyyy', { locale: id });

        return {
            shipDate: formattedShipDate,
            returnDate: formattedReturnDate,
            useByDate: formattedUseByDate,
        };
    };

    const formatDateForInput = (d?: Date | null) => (d ? format(d, 'yyyy-MM-dd') : '');

    const updateItem = (index: number, data: Partial<OrderItemData>) => {
        const items = getValues('items');
        const updated = { ...items[index], ...data };
        setValue(`items.${index}`, updated);
    };

    return (
        <div className="font-dm-sans w-full max-w-[100vw] px-3 py-6 sm:px-4 md:w-xl md:py-10 lg:w-2xl">
            <Toaster richColors position="top-center" />
            <Card className="rounded-2xl border border-[#EAE0D7] bg-[#FDFBF9] text-[#2E2522] shadow-xs md:shadow-md">
                <CardHeader className="pb-2">
                    <CardTitle>
                        <AppLogo setting={setting} logoSize={150} />
                    </CardTitle>
                    <CardDescription className="font-display text-lg text-[#4A413D]">Lengkapi informasi pengiriman, deposit dan detail pesanan</CardDescription>
                </CardHeader>
                <form id="order-form-rhf" onSubmit={handleSubmit(onSubmit)}>
                    <CardContent className="space-y-4 md:my-4">
                        {/* ## shipping info                 */}
                        <h3 className="font-display border-b border-[#E5DAD0] pb-2 text-2xl font-medium text-[#2E2522] italic">Info Pengiriman</h3>
                        <FieldGroup className="grid grid-cols-1 gap-4">
                            {/* name */}
                            <Controller
                                name="name"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel className="text-sm font-medium text-[#2E2522]" htmlFor="name">
                                            Nama Sesuai KTP <span className="text-red-500">*</span>
                                        </FieldLabel>
                                        <Input
                                            {...field}
                                            id="name"
                                            placeholder="Yuri Chan"
                                            className="h-10.5 rounded-xl border border-[#E2D6CC] bg-white px-3.5 text-sm text-[#2E2522] shadow-none placeholder:text-[#B0A49C] focus-visible:border-[#8B5E4B] focus-visible:ring-1 focus-visible:ring-[#8B5E4B]"
                                        />
                                        {fieldState.invalid && <FieldError className="text-red-500" errors={[fieldState.error]} />}
                                    </Field>
                                )}
                            />
                            {/* recipient */}
                            <Controller
                                name="recipient"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel className="text-sm font-medium text-[#2E2522]" htmlFor="recipient">
                                            Nama Penerima
                                        </FieldLabel>
                                        <Input
                                            {...field}
                                            id="recipient"
                                            placeholder="Yuri Chan"
                                            className="h-10.5 rounded-xl border border-[#E2D6CC] bg-white px-3.5 text-sm text-[#2E2522] shadow-none placeholder:text-[#B0A49C] focus-visible:border-[#8B5E4B] focus-visible:ring-1 focus-visible:ring-[#8B5E4B]"
                                        />
                                        {fieldState.invalid && <FieldError className="text-red-500" errors={[fieldState.error]} />}
                                    </Field>
                                )}
                            />
                            {/* social media */}
                            <Controller
                                name="social_media"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel className="text-sm font-medium text-[#2E2522]" htmlFor="social_media">
                                            Instagram <span className="text-red-500">*</span>
                                        </FieldLabel>
                                        <Input
                                            {...field}
                                            id="social_media"
                                            placeholder="@yuri_chan"
                                            className="h-10.5 rounded-xl border border-[#E2D6CC] bg-white px-3.5 text-sm text-[#2E2522] shadow-none placeholder:text-[#B0A49C] focus-visible:border-[#8B5E4B] focus-visible:ring-1 focus-visible:ring-[#8B5E4B]"
                                        />
                                        {fieldState.invalid && <FieldError className="text-red-500" errors={[fieldState.error]} />}
                                    </Field>
                                )}
                            />
                            {/* phone */}
                            <Controller
                                name="phone_number"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel className="text-sm font-medium text-[#2E2522]" htmlFor="phone_number">
                                            No. HP/Whatsapp <span className="text-red-500">*</span>
                                        </FieldLabel>
                                        <Input
                                            {...field}
                                            id="phone_number"
                                            placeholder="08129827378"
                                            className="h-10.5 rounded-xl border border-[#E2D6CC] bg-white px-3.5 text-sm text-[#2E2522] shadow-none placeholder:text-[#B0A49C] focus-visible:border-[#8B5E4B] focus-visible:ring-1 focus-visible:ring-[#8B5E4B]"
                                        />
                                        {fieldState.invalid && <FieldError className="text-red-500" errors={[fieldState.error]} />}
                                    </Field>
                                )}
                            />
                            {/* expedition */}
                            <Controller
                                name="expedition"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel className="text-sm font-medium text-[#2E2522]" htmlFor="expedition">
                                            Ekspedisi
                                        </FieldLabel>
                                        <Select onValueChange={field.onChange} value={field.value} name={field.name}>
                                            <SelectTrigger
                                                id="expedition"
                                                className="h-10.5 cursor-pointer rounded-xl border border-[#E2D6CC] bg-white px-3.5 text-sm text-[#2E2522] shadow-none focus:border-[#8B5E4B] focus:ring-1 focus:ring-[#8B5E4B]"
                                            >
                                                <SelectValue placeholder="PAXEL" />
                                            </SelectTrigger>
                                            <SelectContent className="font-dm-sans cursor-pointer rounded-xl border-[#E2D6CC] bg-white text-sm text-[#2E2522] shadow-md">
                                                {EXPEDITION_OPTIONS.map((exp, i) => (
                                                    <SelectItem key={i} value={exp} className='cursor-pointer'>
                                                        {exp.toUpperCase()}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {fieldState.invalid && <FieldError className="text-red-500" errors={[fieldState.error]} />}
                                    </Field>
                                )}
                            />
                            {/* KTP */}
                            {/* <Controller
                                name="identity_image"
                                control={control}
                                render={({ field: { value, onChange, ...fieldProps }, fieldState }) => {
                                    const currentImageUrl =
                                        value instanceof File ? URL.createObjectURL(value) : typeof value === 'string' ? value : null;

                                    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            onChange(file);
                                            setPreviewImage(URL.createObjectURL(file));
                                        } else {
                                            onChange(undefined);
                                            setPreviewImage(null);
                                        }
                                    };

                                    const handleCancelImage = () => {
                                        onChange(undefined);
                                        setPreviewImage(null);

                                        const fileInput = document.getElementById('identity_image') as HTMLInputElement | null;
                                        if (fileInput) {
                                            fileInput.value = '';
                                        }
                                    };

                                    return (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel className="text-md font-semibold text-slate-700" htmlFor="identity_image">
                                                Upload foto KTP
                                            </FieldLabel>
                                            <Input
                                                {...fieldProps}
                                                id="identity_image"
                                                type="file"
                                                onChange={handleFileChange}
                                                accept={ACCEPTED_IMAGE_TYPES.join(',')}
                                                className="cursor-pointer rounded-none border border-slate-300 text-sm font-semibold shadow-none"
                                            />
                                            <FieldDescription className="text-xs text-slate-500">
                                                Maks. 2MB dalam format jpg/jpeg/png
                                                <br className="my-1" />
                                                🔒 Data kamu aman dan hanya digunakan untuk verifikasi.
                                            </FieldDescription>
                                            {fieldState.invalid && <FieldError className="text-red-500" errors={[fieldState.error]} />}

                                            {(previewImage || currentImageUrl) && (
                                                <div className="relative w-full max-w-sm rounded-none border border-slate-100 p-1">
                                                    <img
                                                        src={previewImage || currentImageUrl || ''}
                                                        alt="Preview KTP"
                                                        className="h-auto w-full object-cover"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={handleCancelImage}
                                                        className="absolute -top-2 -right-2 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-red-600 p-2 text-xl text-white transition duration-500 hover:bg-red-700"
                                                        aria-label="Batalkan Upload Gambar"
                                                    >
                                                        &times;
                                                    </button>
                                                </div>
                                            )}
                                        </Field>
                                    );
                                }}
                            /> */}
                        </FieldGroup>
                        {/* address */}
                        <Controller
                            name="address"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel className="text-sm font-medium text-[#2E2522]" htmlFor="address">
                                        Alamat Kirim Lengkap <span className="text-red-500">*</span>
                                    </FieldLabel>
                                    <InputGroup className="rounded-xl border border-[#E2D6CC] bg-white shadow-none focus-within:border-[#8B5E4B] focus-within:ring-1 focus-within:ring-[#8B5E4B]">
                                        <InputGroupTextarea
                                            {...field}
                                            id="address"
                                            placeholder="Jalan, Nomor Rumah, RT/RW, Kelurahan, Kecamatan, Kota..."
                                            rows={3}
                                            className="min-h-24 resize-none rounded-xl !bg-white px-3.5 py-2.5 text-sm text-[#2E2522] placeholder:text-[#B0A49C]"
                                        />
                                    </InputGroup>
                                    {fieldState.invalid && <FieldError className="text-red-500" errors={[fieldState.error]} />}
                                </Field>
                            )}
                        />

                        {/* ## items    */}
                        <h3 className="font-display mt-8 border-b border-[#E5DAD0] pb-2 text-2xl font-medium text-[#2E2522] italic">Item Pesanan</h3>
                        <div className="space-y-3 md:space-y-5">
                            {fields.map((field, index) => {
                                const item = items?.[index];
                                return (
                                    <Collapsible defaultOpen key={field.id} className="overflow-hidden rounded-2xl border border-[#E2D6CC] bg-[#FAF2EB]/60">
                                        <CollapsibleTrigger asChild>
                                            <div className="group flex cursor-pointer items-center justify-between p-3 md:p-4">
                                                <div className="flex items-center gap-2">
                                                    <button type="button" className="group flex items-center gap-2">
                                                        <ChevronRight className="h-4 w-4 text-[#8B5E4B] transition-transform group-data-[state=open]:rotate-90" />
                                                        <h4 className="font-display text-lg font-medium text-[#2E2522]">Item {index + 1}</h4>
                                                    </button>
                                                </div>

                                                {fields.length > 1 && (
                                                    <Button
                                                        type="button"
                                                        variant="destructive"
                                                        size="sm"
                                                        onClick={() => remove(index)}
                                                        className="cursor-pointer rounded-lg !bg-red-500 text-xs"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </CollapsibleTrigger>

                                        <CollapsibleContent className="space-y-6 border-t border-[#E5DAD0] bg-white p-4">
                                            <div key={field.id} className="space-y-4 rounded-xl border border-[#EAE0D7] bg-[#FDFBF9] p-4">
                                                <FieldGroup className="grid grid-cols-1 gap-4 min-w-0">
                                                    {/* Shipping */}
                                                    <Controller
                                                        name={`items.${index}.shipping`}
                                                        control={control}
                                                        render={({ field, fieldState }) => (
                                                            <Field data-invalid={fieldState.invalid}>
                                                                <FieldLabel className="text-sm font-medium text-[#2E2522]" htmlFor="shipping">
                                                                    Jenis Pengiriman <span className="text-red-500">*</span>
                                                                </FieldLabel>
                                                                <Select
                                                                    onValueChange={field.onChange}
                                                                    value={field.value ? field.value.toString() : undefined}
                                                                    name={field.name}
                                                                >
                                                                    <SelectTrigger
                                                                        id="shipping"
                                                                        className="h-10.5 cursor-pointer rounded-xl border border-[#E2D6CC] bg-white px-3.5 text-sm text-[#2E2522] shadow-none"
                                                                    >
                                                                        <SelectValue placeholder="Pilih Jenis Pengiriman" />
                                                                    </SelectTrigger>
                                                                    <SelectContent className="font-dm-sans rounded-xl border-[#E2D6CC] bg-white text-sm text-[#2E2522] shadow-md">
                                                                        {SHIPPING_OPTIONS.map((opt, i) => (
                                                                            <SelectItem key={i} value={opt.value} className='cursor-pointer'>
                                                                                {opt.label}
                                                                            </SelectItem>
                                                                        ))}
                                                                    </SelectContent>
                                                                </Select>
                                                                {fieldState.invalid && (
                                                                    <FieldError className="text-red-500" errors={[fieldState.error]} />
                                                                )}
                                                            </Field>
                                                        )}
                                                    />

                                                    {/* Use By Date */}
                                                    <Controller
                                                        name={`items.${index}.use_by_date`}
                                                        control={control}
                                                        render={({ field, fieldState }) => (
                                                            <Field data-invalid={fieldState.invalid} className="min-w-0">
                                                                <FieldLabel className="text-sm font-medium text-[#2E2522]" htmlFor="use_by_date">
                                                                    Tanggal digunakan <span className="text-red-500">*</span>
                                                                </FieldLabel>
                                                                <Input
                                                                    type="date"
                                                                    id="use_by_date"
                                                                    value={formatDateForInput(field.value as Date | undefined)}
                                                                    onChange={(e) =>
                                                                        field.onChange(e.target.value ? new Date(e.target.value) : undefined)
                                                                    }
                                                                    className="h-10.5 cursor-pointer rounded-xl border border-[#E2D6CC] bg-white px-3.5 text-sm text-[#2E2522] shadow-none focus-visible:border-[#8B5E4B] focus-visible:ring-1 focus-visible:ring-[#8B5E4B]"
                                                                />
                                                                {fieldState.invalid && (
                                                                    <FieldError className="text-red-500" errors={[fieldState.error]} />
                                                                )}
                                                            </Field>
                                                        )}
                                                    />

                                                    {/* Rent Periode */}
                                                    <Controller
                                                        name={`items.${index}.rent_periode`}
                                                        control={control}
                                                        render={({ field: itemField, fieldState }) => (
                                                            <Field data-invalid={fieldState.invalid} className="col-span-1">
                                                                <FieldLabel className="text-sm font-medium text-[#2E2522]" htmlFor="rent_periode">
                                                                    Lama Sewa (Hari) <span className="text-red-500">*</span>
                                                                </FieldLabel>
                                                                <Input
                                                                    id="rent_periode"
                                                                    type="number"
                                                                    min={1}
                                                                    onChange={(e) => itemField.onChange(e.target.valueAsNumber)}
                                                                    value={itemField.value}
                                                                    className="h-10.5 cursor-pointer rounded-xl border border-[#E2D6CC] bg-white px-3.5 text-sm text-[#2E2522] shadow-none focus-visible:border-[#8B5E4B] focus-visible:ring-1 focus-visible:ring-[#8B5E4B]"
                                                                />
                                                                {fieldState.invalid && (
                                                                    <FieldError className="text-red-500" errors={[fieldState.error]} />
                                                                )}
                                                            </Field>
                                                        )}
                                                    />

                                                    {/* estimated delivery & return date */}
                                                    {/* <div className="col-span-full w-full">
                                                        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2"> */}
                                                    <div className="col-span-full w-full min-w-0">
                                                        <div className="grid w-full min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
                                                            {/* estimated_delivery_date */}
                                                            <Controller
                                                                name={`items.${index}.estimated_delivery_date`}
                                                                control={control}
                                                                render={({ fieldState }) => {
                                                                    const estimatedDelivery =
                                                                        item.use_by_date && item.shipping
                                                                            ? subDays(item.use_by_date, item.shipping === 'Same day' ? 1 : 2)
                                                                            : null;

                                                                    return (
                                                                        <Field data-invalid={fieldState.invalid} className="min-w-0">
                                                                            <FieldLabel
                                                                                className="text-sm font-medium text-[#2E2522]"
                                                                                htmlFor="estimated_delivery_date"
                                                                            >
                                                                                Estimasi Pengiriman
                                                                            </FieldLabel>
                                                                            <Input
                                                                                type="date"
                                                                                id="estimated_delivery_date"
                                                                                value={
                                                                                    estimatedDelivery
                                                                                        ? formatDateForInput(estimatedDelivery as Date | undefined) // format yyyy-MM-dd
                                                                                        : ''
                                                                                }
                                                                                readOnly
                                                                                className="h-10.5 cursor-not-allowed rounded-xl border border-[#E2D6CC] bg-[#F5EFEA] px-3.5 text-sm text-[#5C534E] shadow-none"
                                                                            />
                                                                            {fieldState.invalid && (
                                                                                <FieldError className="text-red-500" errors={[fieldState.error]} />
                                                                            )}
                                                                        </Field>
                                                                    );
                                                                }}
                                                            />

                                                            {/* estimated_return_date */}
                                                            <Controller
                                                                name={`items.${index}.estimated_return_date`}
                                                                control={control}
                                                                render={({ fieldState }) => {
                                                                    const estimatedReturn =
                                                                        item.use_by_date && item.rent_periode
                                                                            ? addDays(item.use_by_date, item.rent_periode)
                                                                            : null;

                                                                    return (
                                                                        <Field data-invalid={fieldState.invalid} className="min-w-0">
                                                                            <FieldLabel
                                                                                className="text-sm font-medium text-[#2E2522]"
                                                                                htmlFor="estimated_return_date"
                                                                            >
                                                                                Estimasi Pengembalian
                                                                            </FieldLabel>
                                                                            <Input
                                                                                type="date"
                                                                                id="estimated_return_date"
                                                                                value={
                                                                                    estimatedReturn
                                                                                        ? formatDateForInput(estimatedReturn as Date | undefined)
                                                                                        : ''
                                                                                }
                                                                                readOnly
                                                                                className="h-10.5 cursor-not-allowed rounded-xl border border-[#E2D6CC] bg-[#F5EFEA] px-3.5 text-sm text-[#5C534E] shadow-none"
                                                                            />
                                                                            {fieldState.invalid && (
                                                                                <FieldError className="text-red-500" errors={[fieldState.error]} />
                                                                            )}
                                                                        </Field>
                                                                    );
                                                                }}
                                                            />
                                                        </div>
                                                    </div>

                                                    <Button
                                                        type="button"
                                                        onClick={() => handleSearchProducts(item, index)}
                                                        disabled={loading}
                                                        className="col-span-full h-10.5 cursor-pointer rounded-xl bg-[#545245] text-sm font-medium text-white shadow-none transition-colors hover:bg-[#434136]"
                                                    >
                                                        {loading ? (
                                                            <span>Mencari...</span>
                                                        ) : (
                                                            <div className="flex items-center justify-center gap-2.5">
                                                                <Eye className="h-4.5 w-4.5" /> <span>Pilih Koleksi</span>
                                                            </div>
                                                        )}
                                                    </Button>

                                                    {availableProductsMap[index]?.length > 0 && item.shipping && loading === false && (
                                                        <div className="col-span-full">
                                                            <div
                                                                className="rounded-xl border-l-4 border-[#8B5E4B] bg-[#FAF2EB] px-4 py-3 text-xs text-[#4A413D] shadow-none md:text-sm"
                                                                role="alert"
                                                            >
                                                                <div className="flex">
                                                                    <div>
                                                                        Menampilkan dress yang dapat dikirim pada{' '}
                                                                        <span className="font-semibold">{formatDate(item).shipDate}</span> dipakai
                                                                        pada <span className="font-semibold">{formatDate(item).useByDate}</span> dan
                                                                        perlu dikembalikan pada{' '}
                                                                        <span className="font-semibold">{formatDate(item).returnDate}</span>.
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </FieldGroup>

                                                {availableProductsMap[index]?.length > 0 && (
                                                    <FieldGroup className="grid grid-cols-1 gap-4">
                                                        {/* Product */}
                                                        <Controller
                                                            name={`items.${index}.product_id`}
                                                            control={control}
                                                            render={({ field, fieldState }) => (
                                                                <Field data-invalid={fieldState.invalid}>
                                                                    <ProductSelect
                                                                        value={field.value}
                                                                        onChange={(val) => {
                                                                            field.onChange(val);
                                                                            const selected = availableProductsMap[index]?.find((p) => p.id === val);
                                                                            if (selected) {
                                                                                updateItem(index, {
                                                                                    product_name: selected.name,
                                                                                });
                                                                            }
                                                                        }}
                                                                        availableProducts={availableProductsMap[index] ?? []}
                                                                        loading={loading}
                                                                    />
                                                                    {fieldState.invalid && (
                                                                        <FieldError className="text-red-500" errors={[fieldState.error]} />
                                                                    )}
                                                                    {availableProductsMap[index]?.length > 0 && (
                                                                        <FieldDescription className="text-xs">
                                                                            {availableProductsMap[index]?.length} Product Tersedia
                                                                        </FieldDescription>
                                                                    )}
                                                                </Field>
                                                            )}
                                                        />
                                                        {/* Size  */}
                                                        <Controller
                                                            name={`items.${index}.size_id`}
                                                            control={control}
                                                            render={({ field: itemField, fieldState }) => (
                                                                <Field data-invalid={fieldState.invalid}>
                                                                    <FieldLabel htmlFor="ukuran" className="text-sm font-medium text-[#2E2522]">
                                                                        Ukuran <span className="text-red-500">*</span>
                                                                    </FieldLabel>
                                                                    <Select
                                                                        onValueChange={(val) => {
                                                                            itemField.onChange(Number(val));

                                                                            const selectedProduct = getSelectedProduct(item, index);
                                                                            const selectedSize = selectedProduct?.sizes?.find(
                                                                                (s) => s.id === Number(val),
                                                                            );
                                                                            if (selectedSize) {
                                                                                updateItem(index, {
                                                                                    size_label: selectedSize.size,
                                                                                });
                                                                            }
                                                                        }}
                                                                        value={itemField.value ? itemField.value.toString() : undefined}
                                                                        name={itemField.name}
                                                                        disabled={!item?.product_id}
                                                                    >
                                                                        <SelectTrigger
                                                                            id="ukuran"
                                                                            className="h-10.5 cursor-pointer rounded-xl border border-[#E2D6CC] bg-white px-3.5 text-sm text-[#2E2522] shadow-none"
                                                                        >
                                                                            <SelectValue placeholder="Pilih Ukuran" />
                                                                        </SelectTrigger>
                                                                        <SelectContent className="font-dm-sans rounded-xl border-[#E2D6CC] bg-white text-sm text-[#2E2522] shadow-md">
                                                                            {getSelectedProduct(item, index) ? (
                                                                                getSelectedProduct(item, index)?.sizes?.map((size) => (
                                                                                    <SelectItem key={size.id} value={size.id.toString()}>
                                                                                        {size.size}
                                                                                    </SelectItem>
                                                                                ))
                                                                            ) : (
                                                                                <SelectItem disabled value={'0'} className="text-slate-700">
                                                                                    Tidak ada ukuran tersedia
                                                                                </SelectItem>
                                                                            )}
                                                                        </SelectContent>
                                                                    </Select>
                                                                    {fieldState.invalid && (
                                                                        <FieldError className="text-red-500" errors={[fieldState.error]} />
                                                                    )}
                                                                </Field>
                                                            )}
                                                        />
                                                        {/* Type */}
                                                        <Controller
                                                            name={`items.${index}.type`}
                                                            control={control}
                                                            render={({ field, fieldState }) => (
                                                                <Field data-invalid={fieldState.invalid}>
                                                                    <FieldLabel className="text-sm font-medium text-[#2E2522]" htmlFor="type">
                                                                        Tipe
                                                                    </FieldLabel>
                                                                    <Select
                                                                        onValueChange={field.onChange}
                                                                        value={field.value ? field.value.toString() : undefined}
                                                                        name={field.name}
                                                                    >
                                                                        <SelectTrigger
                                                                            id="type"
                                                                            className="h-10.5 cursor-pointer rounded-xl border border-[#E2D6CC] bg-white px-3.5 text-sm text-[#2E2522] shadow-none"
                                                                        >
                                                                            <SelectValue placeholder="Pilih Tipe" />
                                                                        </SelectTrigger>
                                                                        <SelectContent className="font-dm-sans rounded-xl border-[#E2D6CC] bg-white text-sm text-[#2E2522] shadow-md">
                                                                            <SelectItem value="-">Pilih Tipe</SelectItem>
                                                                            <SelectItem value="Hijab">Hijab</SelectItem>
                                                                            <SelectItem value="Non Hijab">Non Hijab</SelectItem>
                                                                        </SelectContent>
                                                                    </Select>
                                                                    {fieldState.invalid && (
                                                                        <FieldError className="text-red-500" errors={[fieldState.error]} />
                                                                    )}
                                                                </Field>
                                                            )}
                                                        />
                                                        {/* Quantity */}
                                                        <Controller
                                                            name={`items.${index}.quantity`}
                                                            control={control}
                                                            render={({ field: itemField, fieldState }) => {
                                                                const selectedProduct = getSelectedProduct(item, index);
                                                                const selectedSize = selectedProduct?.sizes?.find((s) => s.id === item?.size_id);
                                                                const maxQty = selectedSize?.quantity;

                                                                return (
                                                                    <Field data-invalid={fieldState.invalid}>
                                                                        <FieldLabel
                                                                            htmlFor={`qty-${index}`}
                                                                            className="text-sm font-medium text-[#2E2522]"
                                                                        >
                                                                            Jumlah <span className="text-red-500">*</span>
                                                                        </FieldLabel>
                                                                        <Input
                                                                            className="h-10.5 cursor-pointer rounded-xl border border-[#E2D6CC] bg-white px-3.5 text-sm text-[#2E2522] shadow-none focus-visible:border-[#8B5E4B] focus-visible:ring-1 focus-visible:ring-[#8B5E4B]"
                                                                            id={`qty-${index}`}
                                                                            type="number"
                                                                            min={1}
                                                                            disabled={!item?.size_id}
                                                                            max={maxQty ?? undefined}
                                                                            onChange={(e) => itemField.onChange(e.target.valueAsNumber)}
                                                                            value={itemField.value ?? 1}
                                                                        />
                                                                        {item?.product_id != 0 && item?.size_id != 0 && (
                                                                            <FieldDescription className="text-xs">
                                                                                Jumlah maksimal untuk ukuran terpilih adalah{' '}
                                                                                <span className="font-semibold">{maxQty}</span>
                                                                            </FieldDescription>
                                                                        )}
                                                                        {fieldState.invalid && (
                                                                            <FieldError className="text-red-500" errors={[fieldState.error]} />
                                                                        )}
                                                                    </Field>
                                                                );
                                                            }}
                                                        />
                                                    </FieldGroup>
                                                )}
                                            </div>
                                        </CollapsibleContent>
                                    </Collapsible>
                                );
                            })}
                        </div>

                        {/* button add item */}
                        {
                            availableProductsMap[0]?.length > 0 && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() =>
                                        append({
                                            product_id: 0,
                                            size_id: 0,
                                            type: '',
                                            quantity: 1,
                                            rent_periode: 1,
                                            shipping: SHIPPING_OPTIONS[1].value,
                                            use_by_date: startOfDay(addDays(startOfDay(new Date()), 2)),
                                            estimated_delivery_date: startOfDay(new Date()),
                                            estimated_return_date: startOfDay(addDays(startOfDay(new Date()), 3)),
                                        })
                                    }
                                    className="mt-4 h-10.5 w-full cursor-pointer rounded-xl border border-dashed border-[#B9AAA0] !bg-white text-sm font-medium text-[#2E2522] transition duration-300 hover:!bg-[#FAF2EB] hover:text-[#2E2522]"
                                >
                                    <Plus className="h-4 w-4" /> Tambah Item
                                </Button>
                            )
                        }
                        {/* button add item */}

                        {/* ## items    */}

                        {/* ## return info            */}
                        <h3 className="font-display mt-8 border-b border-[#E5DAD0] pb-2 text-2xl font-medium text-[#2E2522] italic">Pengembalian Deposit</h3>
                        <FieldGroup className="grid grid-cols-1 gap-4">
                            {/* Provider */}
                            {/* <Controller
                                name="provider_name"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel className="text-md font-semibold text-slate-700" htmlFor="provider_name">
                                            Bank/Provider
                                        </FieldLabel>
                                        <Select onValueChange={field.onChange} value={field.value} name={field.name}>
                                            <SelectTrigger id="provider_name" className="rounded-none border border-slate-300 shadow-none">
                                                <SelectValue placeholder="Pilih Bank/Provider" />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-none text-sm shadow-none">
                                                {PROVIDER_OPTIONS.map((prov, i) => (
                                                    <SelectItem key={i} value={prov}>
                                                        {prov.toUpperCase()}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {fieldState.invalid && <FieldError className="text-red-500" errors={[fieldState.error]} />}
                                    </Field>
                                )}
                            /> */}
                            <Controller
                                name="provider_name"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel className="text-sm font-medium text-[#2E2522]">Bank/Provider</FieldLabel>
                                        <ProviderAutocomplete value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
                                    </Field>
                                )}
                            />

                            {/* Account Holder */}
                            <Controller
                                name="account_holder"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel className="text-sm font-medium text-[#2E2522]" htmlFor="account_holder">
                                            Nama Pemilik Rekening/E-Wallet
                                        </FieldLabel>
                                        <Input
                                            {...field}
                                            id="account_holder"
                                            placeholder="Coyuri"
                                            className="h-10.5 rounded-xl border border-[#E2D6CC] bg-white px-3.5 text-sm text-[#2E2522] shadow-none placeholder:text-[#B0A49C] focus-visible:border-[#8B5E4B] focus-visible:ring-1 focus-visible:ring-[#8B5E4B]"
                                        />
                                        {fieldState.invalid && <FieldError className="text-red-500" errors={[fieldState.error]} />}
                                    </Field>
                                )}
                            />

                            {/* Account Number */}
                            <Controller
                                name="account_number"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel className="text-sm font-medium text-[#2E2522]" htmlFor="account_number">
                                            No. Rekening/E-Wallet
                                        </FieldLabel>
                                        <Input
                                            {...field}
                                            id="account_number"
                                            placeholder="23942477773"
                                            className="h-10.5 rounded-xl border border-[#E2D6CC] bg-white px-3.5 text-sm text-[#2E2522] shadow-none placeholder:text-[#B0A49C] focus-visible:border-[#8B5E4B] focus-visible:ring-1 focus-visible:ring-[#8B5E4B]"
                                        />
                                        {fieldState.invalid && <FieldError className="text-red-500" errors={[fieldState.error]} />}
                                    </Field>
                                )}
                            />
                        </FieldGroup>

                        {/* notes */}
                        <Controller
                            name="desc"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="desc" className="mt-3 text-sm leading-none font-medium text-[#2E2522] italic">
                                        Catatan
                                    </FieldLabel>
                                    <InputGroup className="rounded-xl border border-[#E2D6CC] bg-white shadow-none focus-within:border-[#8B5E4B] focus-within:ring-1 focus-within:ring-[#8B5E4B]">
                                        <InputGroupTextarea {...field} id="desc" rows={3} className="min-h-24 resize-none rounded-xl !bg-white px-3.5 py-2.5 text-sm text-[#2E2522]" />
                                    </InputGroup>
                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                            )}
                        />

                        {/* temporary */}
                        {/* {isItemFilled ? (
                            <OrderSummary fields={fields} watch={watch} getSelectedProduct={getSelectedProduct} addDays={addDays} subDays={subDays} />
                        ) : (
                            <p className="mt-8 text-center text-xs text-slate-700 italic">
                                Lengkapi data penyewaan terlebih dahulu untuk melihat ringkasan pesanan.
                            </p>
                        )} */}
                        <OrderSummary fields={fields} watch={watch} getSelectedProduct={getSelectedProduct} addDays={addDays} subDays={subDays} />

                        <Controller
                            name="agreement"
                            control={control}
                            render={({ field }) => (
                                <div className="mt-8 flex items-start space-x-3">
                                    <div className="relative mt-0.5 shrink-0">
                                        <input
                                            id="agreement"
                                            type="checkbox"
                                            checked={field.value || false}
                                            onChange={(e) => field.onChange(e.target.checked)}
                                            className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-[#CBBFB4] bg-white transition-colors checked:border-[#7D5748] checked:bg-[#7D5748]"
                                        />
                                        <span className="pointer-events-none absolute top-0 left-0 hidden h-5 w-5 items-center justify-center peer-checked:flex">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="white"
                                                strokeWidth="3"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                className="h-3.5 w-3.5"
                                            >
                                                <path d="M5 13l4 4L19 7" />
                                            </svg>
                                        </span>
                                    </div>

                                    <label htmlFor="agreement" className="cursor-pointer text-sm leading-snug text-[#3D3430]">
                                        Saya setuju dengan syarat dan ketentuan serta memastikan data di atas sudah benar
                                    </label>
                                </div>
                            )}
                        />
                    </CardContent>

                    <CardFooter className="mt-4 w-full flex-col gap-3 md:flex-row">
                        <Button
                            type="button"
                            onClick={() => clearForm('reset')}
                            className="h-11 w-full flex-1 cursor-pointer rounded-xl border-none bg-[#A9A197] text-sm font-semibold text-white transition-colors hover:bg-[#968E84]"
                        >
                            Reset Formulir
                        </Button>
                        <Button
                            type="submit"
                            form="order-form-rhf"
                            className="h-11 w-full flex-1 cursor-pointer rounded-xl bg-[#7D5748] text-sm font-semibold text-white transition-colors hover:bg-[#6A483B]"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="h-5 w-5 animate-spin text-white" /> <span>Memproses...</span>
                                </>
                            ) : (
                                'Proses Pesanan'
                            )}
                        </Button>
                    </CardFooter>
                </form>
            </Card >
        </div >
    );
}
