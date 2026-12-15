<?php

namespace Database\Seeders;

use App\Models\Banner;
use App\Models\Branch;
use App\Models\Brand;
use App\Models\Color;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\PriceDetail;
use App\Models\Product;
use App\Models\Size;
use App\Models\Type;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Admin',
            'email' => 'admin@gmail.com',
            'password' => bcrypt('rahasiabanget'),
        ]);

        // Master data
        Brand::factory(5)->create();
        Color::factory(10)->create();
        $types = Type::factory(5)->create();
        Branch::factory(3)->create();

        // Category Banners (max 4 default cards)
        $this->call(CategoryBannerSeeder::class);

        $products = Product::factory(10)->create();

        $products->each(function ($product) use ($types) {
            $randomTypes = $types->random(rand(1, 3))->pluck('id');
            $product->types()->attach($randomTypes);
        });

        Size::factory(3)
            ->recycle($products)
            ->create();

        PriceDetail::factory(10)
            ->recycle($products)
            ->create();

        $orders = Order::factory(5)->create();

        OrderItem::factory(2)
            ->recycle($orders)
            ->recycle($products)
            ->create();
    }
}
