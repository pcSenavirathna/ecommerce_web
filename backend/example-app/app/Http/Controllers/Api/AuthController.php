<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Schema;
use Carbon\Carbon;

class AuthController extends Controller
{
    /**
     * Register a new user
     */
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'contact_number' => 'required|string|max:20',
            'home_address' => 'required|string|max:1000',
            'password' => 'required|string|min:8|confirmed',
            'role' => 'sometimes|in:user,admin', // Optional role field
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'role' => $request->role ?? 'user', // Default to 'user' if not specified
                'contact_number' => $request->contact_number,
                'home_address' => $request->home_address,
                'password' => Hash::make($request->password),
            ]);

            // Create token with 3-hour expiration if expires_at column exists
            if (Schema::hasColumn('personal_access_tokens', 'expires_at')) {
                $token = $user->createToken('auth_token', ['*'], Carbon::now()->addHours(3))->plainTextToken;
            } else {
                $token = $user->createToken('auth_token')->plainTextToken;
            }

            return response()->json([
                'success' => true,
                'message' => 'User registered successfully',
                'token' => $token,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'contact_number' => $user->contact_number,
                    'home_address' => $user->home_address,
                    'created_at' => $user->created_at,
                ]
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Registration failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Login user
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors()
            ], 422);
        }

        if (!Auth::attempt($request->only('email', 'password'))) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid login credentials'
            ], 401);
        }

        $user = Auth::user();
        
        // Delete any existing tokens for this user to prevent multiple active sessions
        $user->tokens()->delete();
        
        // Create new token with 3-hour expiration if expires_at column exists
        if (Schema::hasColumn('personal_access_tokens', 'expires_at')) {
            $token = $user->createToken('auth_token', ['*'], Carbon::now()->addHours(3))->plainTextToken;
            $expiresAt = Carbon::now()->addHours(3)->toISOString();
        } else {
            $token = $user->createToken('auth_token')->plainTextToken;
            $expiresAt = null;
        }

        return response()->json([
            'success' => true,
            'message' => 'Login successful',
            'token' => $token,
            'expires_at' => $expiresAt,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'contact_number' => $user->contact_number,
                'home_address' => $user->home_address,
                'created_at' => $user->created_at,
            ]
        ]);
    }

    /**
     * Get authenticated user
     */
    public function user(Request $request)
    {
        $user = $request->user();
        $token = $request->user()->currentAccessToken();
        
        // Check if token is expired (only if expires_at column exists)
        if ($token && Schema::hasColumn('personal_access_tokens', 'expires_at') && 
            $token->expires_at && Carbon::now()->isAfter($token->expires_at)) {
            $token->delete();
            return response()->json([
                'success' => false,
                'message' => 'Token expired'
            ], 401);
        }

        return response()->json([
            'success' => true,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'contact_number' => $user->contact_number,
                'home_address' => $user->home_address,
                'created_at' => $user->created_at,
            ],
            'token_expires_at' => ($token && Schema::hasColumn('personal_access_tokens', 'expires_at')) 
                ? $token->expires_at : null
        ]);
    }

    /**
     * Logout user
     */
    public function logout(Request $request)
    {
        try {
            // Delete current access token
            $request->user()->currentAccessToken()->delete();

            return response()->json([
                'success' => true,
                'message' => 'Logged out successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Logout failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Logout from all devices
     */
    public function logoutAll(Request $request)
    {
        try {
            // Delete all tokens for the user
            $request->user()->tokens()->delete();

            return response()->json([
                'success' => true,
                'message' => 'Logged out from all devices successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Logout failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Check token validity
     */
    public function checkToken(Request $request)
    {
        $token = $request->user()->currentAccessToken();
        
        // Only check expiration if expires_at column exists
        if ($token && Schema::hasColumn('personal_access_tokens', 'expires_at') && 
            $token->expires_at && Carbon::now()->isAfter($token->expires_at)) {
            $token->delete();
            return response()->json([
                'success' => false,
                'message' => 'Token expired'
            ], 401);
        }

        return response()->json([
            'success' => true,
            'message' => 'Token is valid',
            'expires_at' => ($token && Schema::hasColumn('personal_access_tokens', 'expires_at')) 
                ? $token->expires_at : null
        ]);
    }

    /**
     * Get all users (Admin only)
     */
    public function getAllUsers(Request $request)
    {
        // Check if user is admin
        if (!$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        try {
            $users = User::select('id', 'name', 'email', 'role', 'contact_number', 'home_address', 'created_at')
                         ->orderBy('created_at', 'desc')
                         ->get();

            return response()->json([
                'success' => true,
                'users' => $users
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch users',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update user role (Admin only)
     */
    public function updateUserRole(Request $request, $userId)
    {
        // Check if user is admin
        if (!$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'role' => 'required|in:user,admin',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $user = User::findOrFail($userId);
            $user->role = $request->role;
            $user->save();

            return response()->json([
                'success' => true,
                'message' => 'User role updated successfully',
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update user role',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}