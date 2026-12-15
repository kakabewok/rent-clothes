<?php

namespace Database\Seeders;

use App\Models\Banner;
use App\Models\Type;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategoryBannerSeeder extends Seeder
{
    /**
     * Ensure the 4 default category types and banner cards exist in order:
     * 1. Wedding Guest, 2. Graduation, 3. Bridal, 4. Party.
     */
    public function run(): void
    {
        $categories = [
            'Wedding Guest',
            'Graduation',
            'Bridal',
            'Party',
        ];

        $existingBanners = Banner::orderBy('id')->get();

        foreach ($categories as $index => $name) {
            $type = Type::firstOrCreate(
                ['name' => $name],
                ['slug' => Str::slug($name)]
            );

            $banner = $existingBanners->get($index);

            if ($banner) {
                $banner->update([
                    'title' => $name,
                    'type_id' => $type->id,
                    'is_active' => true,
                ]);
            } else {
                Banner::create([
                    'title' => $name,
                    'type_id' => $type->id,
                    'is_active' => true,
                    'images' => [],
                ]);
            }
        }
    }
}
