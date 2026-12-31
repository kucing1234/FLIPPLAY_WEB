<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use PHPOpenSourceSaver\JWTAuth\JWTGuard;
use Tests\TestCase;

class Modul5AuthCreatorTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_login_me_logout_and_role_cannot_be_overridden(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'Regular User',
            'email' => 'user@example.test',
            'password' => 'password123',
            'role' => 'creator',
        ])
            ->assertCreated()
            ->assertJsonPath('user.role', 'user');

        $this->postJson('/api/auth/login', [
            'email' => 'user@example.test',
            'password' => 'wrong-password',
        ])->assertUnauthorized();

        $login = $this->postJson('/api/auth/login', [
            'email' => 'user@example.test',
            'password' => 'password123',
        ])->assertOk();

        $token = $login->json('token');

        $this->withToken($token)
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.role', 'user');

        $this->withToken($token)
            ->postJson('/api/auth/logout')
            ->assertOk();

        $this->withToken($token)
            ->getJson('/api/auth/me')
            ->assertUnauthorized();

        $this->getJson('/api/auth/me')
            ->assertUnauthorized();
    }

    public function test_creator_routes_reject_guest_and_regular_user(): void
    {
        $this->getJson('/api/creator/media')->assertUnauthorized();

        $user = User::create([
            'name' => 'User',
            'email' => 'regular@example.test',
            'password' => 'password123',
        ]);
        $user->forceFill(['role' => 'user'])->save();

        /** @var JWTGuard $guard */
        $guard = Auth::guard('api');
        $token = $guard->login($user);

        $this->withToken($token)
            ->getJson('/api/creator/media')
            ->assertForbidden()
            ->assertJsonPath('message', 'Forbidden');
    }

    public function test_creator_can_create_update_and_delete_media_with_thumbnail(): void
    {
        Storage::fake('public');

        $creator = User::create([
            'name' => 'Creator',
            'email' => 'creator@example.test',
            'password' => 'password123',
        ]);
        $creator->forceFill(['role' => 'creator'])->save();

        /** @var JWTGuard $guard */
        $guard = Auth::guard('api');
        $token = $guard->login($creator);
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=');

        $create = $this->withToken($token)->post('/api/creator/media', [
            'title' => 'Creator Upload',
            'type' => 'anime',
            'genre' => 'Fantasy',
            'year' => 2026,
            'rating' => 9,
            'episodes' => 12,
            'studio' => 'Test Studio',
            'thumbnail' => UploadedFile::fake()->createWithContent('old.png', $png),
        ], ['Accept' => 'application/json'])
            ->assertCreated();

        $mediaId = $create->json('data.id');
        $oldPath = $create->json('data.thumbnail');

        $this->assertTrue(Storage::disk('public')->exists($oldPath));
        $create->assertJsonStructure(['data' => ['thumbnail', 'thumbnail_url']]);

        $this->withToken($token)
            ->getJson("/api/creator/media/{$mediaId}")
            ->assertOk();

        $update = $this->withToken($token)->post("/api/creator/media/{$mediaId}", [
            '_method' => 'PATCH',
            'rating' => 9.8,
            'thumbnail' => UploadedFile::fake()->createWithContent('new.png', $png),
        ], ['Accept' => 'application/json'])
            ->assertOk();

        $this->assertFalse(Storage::disk('public')->exists($oldPath));
        $this->assertTrue(Storage::disk('public')->exists($update->json('data.thumbnail')));

        $this->withToken($token)
            ->deleteJson("/api/creator/media/{$mediaId}")
            ->assertOk();

        $this->assertDatabaseMissing('media', ['id' => $mediaId]);
    }

    public function test_creator_upload_rejects_non_image(): void
    {
        Storage::fake('public');

        $creator = User::create([
            'name' => 'Creator',
            'email' => 'creator@example.test',
            'password' => 'password123',
        ]);
        $creator->forceFill(['role' => 'creator'])->save();

        /** @var JWTGuard $guard */
        $guard = Auth::guard('api');
        $token = $guard->login($creator);

        $this->withToken($token)->post('/api/creator/media', [
            'title' => 'Invalid Thumbnail',
            'type' => 'manga',
            'genre' => 'Action',
            'year' => 2026,
            'rating' => 8,
            'author' => 'Test Author',
            'thumbnail' => UploadedFile::fake()->create('payload.pdf', 100, 'application/pdf'),
        ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['thumbnail']);
    }
}
