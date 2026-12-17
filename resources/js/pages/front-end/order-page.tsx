import FloatingWhatsapp from '@/components/front-end/floating-whatsapp';
import { AppSetting, Product } from '@/types/models';
import OrderForm from '../../components/front-end/order/order-form';

interface CreateOrderPageProps {
    setting: AppSetting;
    product: Product;
}

const CreateOrderPage = ({ setting, product }: CreateOrderPageProps) => {
    return (
        <div className="flex min-h-screen w-full items-start justify-center bg-[#FAF5F0] [color-scheme:light]">
            <OrderForm setting={setting} product={product} />
            <FloatingWhatsapp whatsapp_number={setting?.whatsapp_number} />
        </div>
    );
};

export default CreateOrderPage;
