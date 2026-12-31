<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        $creator = User::firstOrNew(['email' => 'creator@flipplay.test']);
        $creator->forceFill([
            'name' => 'FlipPlay Creator',
            'password' => '11223344',
            'role' => 'creator',
        ])->save();
    }
}
