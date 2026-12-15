import Hero from '@/components/front-end/hero';
import NoteBox from '@/components/front-end/note-box';
import ProductFilter from '@/components/front-end/product-filter';
import ProductList from '@/components/front-end/product-list';
import FrontEndLayout from '@/layouts/front-end-layout';
import { AppSetting, Banner, Branch, Brand, Color, Filter, PaginatedProducts, Type } from '@/types/models';

interface HomePageProps {
    products: PaginatedProducts;
    banners: Banner[];
    branchs: Branch[];
    brands: Brand[];
    colors: Color[];
    types: Type[];
    appSetting: AppSetting | null;
    showModal: boolean;
    baseFilters: Filter;
}

function HomePage({ branchs, products, banners, appSetting, showModal, baseFilters, brands, colors, types }: HomePageProps) {
    return (
        <FrontEndLayout appSetting={appSetting} branchs={branchs} baseFilters={baseFilters} forceScheduleModal={showModal}>
            <Hero banners={banners} />
            <ProductFilter baseFilters={baseFilters} brands={brands} colors={colors} types={types} />
            <NoteBox branchs={branchs} />
            <ProductList products={products} baseFilters={baseFilters} types={types} banners={banners} />
        </FrontEndLayout>
    );
}

export default HomePage;
