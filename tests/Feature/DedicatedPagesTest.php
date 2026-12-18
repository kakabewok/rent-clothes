<?php

use App\Models\AppSetting;
use App\Models\Branch;
use App\Models\Brand;
use App\Models\Color;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\PriceDetail;
use App\Models\Product;
use App\Models\Size;
use App\Models\Type;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('renders the dedicated product detail page by product code with availability data', function () {
    $branch = Branch::factory()->create(['name' => 'Bandung']);
    $brand = Brand::factory()->create(['name' => 'Test Brand']);
    $color = Color::factory()->create(['name' => 'Ivory', 'hex_code' => '#FFFFF0']);
    $type = Type::factory()->create(['name' => 'Party']);

    AppSetting::create([
        'app_name' => 'Qatia Rent',
        'whatsapp_number' => '628123456789',
    ]);

    $product = Product::factory()->create([
        'code' => 'QT-PARTY-01',
        'name' => 'Ivory Silk Gown',
        'branch_id' => $branch->id,
        'brand_id' => $brand->id,
        'color_id' => $color->id,
    ]);
    $product->types()->attach($type->id);

    PriceDetail::create([
        'product_id' => $product->id,
        'rent_price' => 350000,
        'deposit' => 150000,
        'discount' => 10,
        'price_after_discount' => 315000,
        'additional_time_price' => 50000,
    ]);

    Size::create([
        'product_id' => $product->id,
        'size' => 'Fit M',
        'quantity' => 2,
        'availability' => true,
    ]);

    $useByDate = now()->addDays(5)->format('d-m-Y');

    $response = $this->get("/detail/{$product->code}?useByDate={$useByDate}&duration=2&city={$branch->id}&shippingType=Same+day");

    $response->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page
            ->component('front-end/product-detail-page')
            ->where('product.code', 'QT-PARTY-01')
            ->where('product.name', 'Ivory Silk Gown')
            ->where('product.stock_breakdown.0.size', 'Fit M')
            ->where('product.stock_breakdown.0.stock', 2)
            ->where('baseFilters.useByDate', $useByDate)
            ->where('baseFilters.duration', 2)
            ->where('baseFilters.shippingType', 'Same day')
        );
});

it('handles invalid product code gracefully on product detail page', function () {
    Branch::factory()->create();

    $response = $this->get('/detail/NON-EXISTENT-CODE');

    $response->assertStatus(404)
        ->assertInertia(fn (Assert $page) => $page
            ->component('front-end/product-detail-page')
            ->where('product', null)
        );
});

it('handles malformed schedule query params safely on product detail page', function () {
    $branch = Branch::factory()->create();
    $product = Product::factory()->create([
        'code' => 'QT-SAFE-01',
        'branch_id' => $branch->id,
    ]);

    $response = $this->get('/detail/QT-SAFE-01?useByDate=invalid-date&duration=0&shippingType=Invalid');

    $response->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page
            ->component('front-end/product-detail-page')
            ->where('product.code', 'QT-SAFE-01')
            ->where('baseFilters.duration', 1)
            ->where('baseFilters.shippingType', 'Next day')
        );
});

it('renders dedicated cara pemesanan and syarat ketentuan pages', function () {
    Branch::factory()->create();

    AppSetting::create([
        'app_name' => 'Qatia Rent',
        'instruction_image' => ['settings/info/order-1.jpg', 'settings/info/order-2.jpg'],
        'tnc_image' => ['settings/info/tnc-1.jpg'],
    ]);

    $this->get('/cara-pemesanan')
        ->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page
            ->component('front-end/how-to-order-page')
            ->has('appSetting.instruction_image', 2)
        );

    $this->get('/syarat-ketentuan')
        ->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page
            ->component('front-end/terms-and-conditions-page')
            ->has('appSetting.tnc_image', 1)
        );
});

it('returns complete Y-m-d booked_dates across month boundaries on product detail page', function () {
    $branch = Branch::factory()->create();
    AppSetting::create(['app_name' => 'Qatia Rent']);

    $product = Product::factory()->create([
        'code' => 'QT-CAL-01',
        'branch_id' => $branch->id,
    ]);
    $size = Size::create([
        'product_id' => $product->id,
        'size' => 'Fit M',
        'quantity' => 1,
        'availability' => true,
    ]);

    $order = Order::factory()->create(['status' => 'process']);
    OrderItem::factory()->create([
        'order_id' => $order->id,
        'product_id' => $product->id,
        'size_id' => $size->id,
        'quantity' => 1,
        'use_by_date' => '2026-12-31',
        'estimated_delivery_date' => '2026-12-29',
        'estimated_return_date' => '2027-01-02',
    ]);

    $this->get('/detail/QT-CAL-01?useByDate=31-12-2026&duration=1&city=' . $branch->id . '&shippingType=Next+day')
        ->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page
            ->where('product.booked_dates', [
                '2026-12-29',
                '2026-12-30',
                '2026-12-31',
                '2027-01-01',
                '2027-01-02',
            ])
        );
});
