<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'noprizal@unida.com'],
            [
                'name' => 'Noprizal',
                'password' => Hash::make('yurichancancie123@'),
                'email_verified_at' => now(),
            ]
        );
    }
}