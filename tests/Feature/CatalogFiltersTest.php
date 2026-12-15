<?php

use App\Models\AppSetting;
use App\Models\Branch;
use App\Models\Brand;
use App\Models\Color;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Size;
use App\Models\Type;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('returns brands, colors, and types sorted alphabetically A-Z to the catalog page', function () {
    $branch = Branch::factory()->create();
    AppSetting::create(['app_name' => 'Qatia Rent']);

    Brand::factory()->create(['name' => 'Zara']);
    Brand::factory()->create(['name' => 'Atelier']);
    Brand::factory()->create(['name' => 'Maison']);

    Color::factory()->create(['name' => 'Rose']);
    Color::factory()->create(['name' => 'Black']);
    Color::factory()->create(['name' => 'Ivory']);

    Type::factory()->create(['name' => 'Wedding Guest']);
    Type::factory()->create(['name' => 'Bridal']);
    Type::factory()->create(['name' => 'Party']);

    $useByDate = now()->addDays(2)->format('d-m-Y');

    $this->get("/?useByDate={$useByDate}&duration=1&city={$branch->id}&shippingType=Next+day")
        ->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page
            ->where('brands.0.name', 'Atelier')
            ->where('brands.1.name', 'Maison')
            ->where('brands.2.name', 'Zara')
            ->where('colors.0.name', 'Black')
            ->where('colors.1.name', 'Ivory')
            ->where('colors.2.name', 'Rose')
            ->where('types.0.name', 'Bridal')
            ->where('types.1.name', 'Party')
            ->where('types.2.name', 'Wedding Guest')
        );
});

it('supports multi-select OR filtering within brand, color, type, and size, and combines across attributes with availability', function () {
    $branch = Branch::factory()->create();
    AppSetting::create(['app_name' => 'Qatia Rent']);

    $brandA = Brand::factory()->create(['name' => 'Brand A']);
    $brandB = Brand::factory()->create(['name' => 'Brand B']);
    $brandC = Brand::factory()->create(['name' => 'Brand C']);

    $colorRed = Color::factory()->create(['name' => 'Red']);
    $colorBlue = Color::factory()->create(['name' => 'Blue']);
    $colorGreen = Color::factory()->create(['name' => 'Green']);

    $typeParty = Type::factory()->create(['name' => 'Party']);
    $typeGrad = Type::factory()->create(['name' => 'Graduation']);
    $typeBridal = Type::factory()->create(['name' => 'Bridal']);

    $useByDate = now()->addDays(4)->format('d-m-Y');
    $baseQuery = "useByDate={$useByDate}&duration=1&city={$branch->id}&shippingType=Next+day";

    // Matches Brand A, Color Red, Type Party, Size Fit S (available)
    $p1 = Product::factory()->create([
        'name' => 'Match One',
        'branch_id' => $branch->id,
        'brand_id' => $brandA->id,
        'color_id' => $colorRed->id,
    ]);
    $p1->types()->attach($typeParty->id);
    Size::create(['product_id' => $p1->id, 'size' => 'Fit S', 'quantity' => 2, 'availability' => true]);

    // Matches Brand B, Color Blue, Type Graduation, Size Fit M (available)
    $p2 = Product::factory()->create([
        'name' => 'Match Two',
        'branch_id' => $branch->id,
        'brand_id' => $brandB->id,
        'color_id' => $colorBlue->id,
    ]);
    $p2->types()->attach($typeGrad->id);
    Size::create(['product_id' => $p2->id, 'size' => 'Fit M', 'quantity' => 1, 'availability' => true]);

    // Matches Brand A, Color Red, Type Party, Size Fit S, but fully rented during the period
    $pRented = Product::factory()->create([
        'name' => 'Rented Out',
        'branch_id' => $branch->id,
        'brand_id' => $brandA->id,
        'color_id' => $colorRed->id,
    ]);
    $pRented->types()->attach($typeParty->id);
    $rentedSize = Size::create(['product_id' => $pRented->id, 'size' => 'Fit S', 'quantity' => 1, 'availability' => true]);
    $order = Order::factory()->create(['status' => 'process']);
    OrderItem::factory()->create([
        'order_id' => $order->id,
        'product_id' => $pRented->id,
        'size_id' => $rentedSize->id,
        'quantity' => 1,
        'use_by_date' => now()->addDays(4)->format('Y-m-d'),
        'estimated_delivery_date' => now()->addDays(2)->format('Y-m-d'),
        'estimated_return_date' => now()->addDays(5)->format('Y-m-d'),
    ]);

    // Non-matching attribute product
    $pOther = Product::factory()->create([
        'name' => 'Other Dress',
        'branch_id' => $branch->id,
        'brand_id' => $brandC->id,
        'color_id' => $colorGreen->id,
    ]);
    $pOther->types()->attach($typeBridal->id);
    Size::create(['product_id' => $pOther->id, 'size' => 'Fit XL', 'quantity' => 3, 'availability' => true]);

    // Multi-select Type OR check
    $this->get("/?{$baseQuery}&type={$typeParty->id},{$typeGrad->id}")
        ->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page->has('products.data', 3));

    // Combined multi-select Brand + Color + Type + Size + Available Only
    $combinedQuery = "{$baseQuery}&brand={$brandA->id},{$brandB->id}&color={$colorRed->id},{$colorBlue->id}&type={$typeParty->id},{$typeGrad->id}&size=Fit+S,Fit+M&available=true";

    $this->get("/?{$combinedQuery}")
        ->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page
            ->has('products.data', 2)
            ->where('products.data', fn ($items) => collect($items)->pluck('name')->sort()->values()->all() === ['Match One', 'Match Two'])
        );
});
