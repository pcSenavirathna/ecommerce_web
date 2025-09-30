<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Product;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        // Create admin user
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => Hash::make('password123'),
            'role' => 'admin',
            'contact_number' => '1234567890',
            'home_address' => '123 Admin Street, Admin City',
        ]);

        // Create sample customers
        User::create([
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'password' => Hash::make('password123'),
            'role' => 'user',
            'contact_number' => '9876543210',
            'home_address' => '456 Customer Street, Customer City',
        ]);

        User::create([
            'name' => 'Jane Smith',
            'email' => 'jane@example.com',
            'password' => Hash::make('password123'),
            'role' => 'user',
            'contact_number' => '5555555555',
            'home_address' => '789 User Avenue, User Town',
        ]);

        // Create sample products
        Product::create([
            'name' => 'Laptop Computer',
            'sku' => 'LAP001',
            'price' => 999.99,
            'quantity' => 10,
            'description' => 'High-performance laptop computer for professionals',
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Wireless Mouse',
            'sku' => 'MOU001',
            'price' => 29.99,
            'quantity' => 50,
            'description' => 'Ergonomic wireless mouse with long battery life',
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Mechanical Keyboard',
            'sku' => 'KEY001',
            'price' => 149.99,
            'quantity' => 25,
            'description' => 'RGB mechanical keyboard with premium switches',
            'is_active' => true,
        ]);
    }
}