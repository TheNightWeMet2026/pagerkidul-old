<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\VillageProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class PostController extends Controller
{
    public function index(Request $request): View|JsonResponse
    {
        $profile = VillageProfile::first();
        $q = trim((string) $request->query('q', ''));
        $category = strtolower(trim((string) $request->query('category', 'all')));
        $sort = $request->query('sort') === 'asc' ? 'asc' : 'desc';

        $query = Post::query()->where('is_published', true);

        if ($category !== '' && $category !== 'all') {
            $query->where('category', $category);
        }

        if ($q !== '') {
            $query->where(function ($sub) use ($q) {
                $like = '%' . $q . '%';
                $sub->where('title', 'like', $like)
                    ->orWhere('excerpt', 'like', $like)
                    ->orWhere('body', 'like', $like);
            });
        }

        $posts = $query
            ->orderBy('published_at', $sort)
            ->orderBy('created_at', $sort)
            ->get();

        if ($request->expectsJson() || $request->boolean('json')) {
            return response()->json([
                'count' => $posts->count(),
                'query' => $q,
                'category' => $category,
                'sort' => $sort,
                'data' => $posts->map(fn (Post $post) => [
                    'id' => $post->id,
                    'slug' => $post->slug,
                    'title' => $post->title,
                    'category' => $post->category,
                    'excerpt' => $post->excerpt,
                    'body' => $post->body,
                    'cover_image' => $post->cover_image
                        ? (str_starts_with($post->cover_image, 'assets/')
                            ? asset($post->cover_image)
                            : asset('storage/' . $post->cover_image))
                        : asset('assets/images/desa.jpg'),
                    'published_date' => ($post->published_at ?? $post->created_at)?->translatedFormat('d F Y') ?? '',
                ]),
            ]);
        }

        return view('posts.index', compact('profile', 'posts', 'q', 'category', 'sort'));
    }
}
