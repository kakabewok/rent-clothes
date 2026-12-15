<?php

use App\Filament\Resources\Banners\BannerResource;
use App\Models\AppSetting;
use App\Models\Banner;
use App\Models\Branch;
use App\Models\Product;
use App\Models\Type;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('limits active category banners passed to home page to at most 4 and includes type relation', function () {
    $branch = Branch::factory()->create();
    AppSetting::create(['app_name' => 'Qatia Rent']);

    $types = Type::factory()->count(5)->create();
    foreach ($types as $index => $type) {
        Banner::factory()->create([
            'title' => "Card {$index}",
            'type_id' => $type->id,
            'is_active' => true,
            'images' => ["banners/card-{$index}.jpg"],
        ]);
    }

    $useByDate = now()->addDays(2)->format('d-m-Y');

    $this->get("/?useByDate={$useByDate}&duration=1&city={$branch->id}&shippingType=Next+day")
        ->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page
            ->component('front-end/home-page')
            ->has('banners', 4)
            ->where('banners.0.type.id', $types[0]->id)
        );
});

it('shows all products when no type filter is selected and filters when a category banner type is selected', function () {
    $branch = Branch::factory()->create();
    AppSetting::create(['app_name' => 'Qatia Rent']);

    $party = Type::factory()->create(['name' => 'Party']);
    $graduation = Type::factory()->create(['name' => 'Graduation']);

    $partyProduct = Product::factory()->create(['branch_id' => $branch->id, 'name' => 'Party Gown']);
    $partyProduct->types()->attach($party->id);

    $gradProduct = Product::factory()->create(['branch_id' => $branch->id, 'name' => 'Grad Kebaya']);
    $gradProduct->types()->attach($graduation->id);

    $useByDate = now()->addDays(2)->format('d-m-Y');
    $baseQuery = "useByDate={$useByDate}&duration=1&city={$branch->id}&shippingType=Next+day";

    $this->get("/?{$baseQuery}")
        ->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page
            ->has('products.data', 2)
        );

    $this->get("/?{$baseQuery}&type={$party->id}")
        ->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page
            ->has('products.data', 1)
            ->where('products.data.0.name', 'Party Gown')
        );
});

it('enforces a maximum of 4 category banner cards in BannerResource', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    Banner::factory()->count(3)->create();
    expect(BannerResource::canCreate())->toBeTrue();

    Banner::factory()->create();
    expect(BannerResource::canCreate())->toBeFalse();

    $this->get(BannerResource::getUrl('index'))->assertStatus(200);
    $this->get(BannerResource::getUrl('create'))->assertStatus(403);
});

it('seeds the 4 default category banner cards in order', function () {
    $this->seed(\Database\Seeders\CategoryBannerSeeder::class);

    expect(Banner::orderBy('id')->pluck('title')->toArray())->toBe([
        'Wedding Guest',
        'Graduation',
        'Bridal',
        'Party',
    ]);
});
