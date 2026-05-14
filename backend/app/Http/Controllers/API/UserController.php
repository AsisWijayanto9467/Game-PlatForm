<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
   public function show(Request $request, $username)
    {
        try {
            $user = User::where('username', $username)->first();

            if (!$user) {
                return response()->json([
                    'status'  => 'not-found',
                    'message' => 'User not found'
                ], 404);
            }

            // Helper function to safely convert to ISO string
            $toIso = function ($date) {
                if (!$date) return null;
                if ($date instanceof \Carbon\Carbon) {
                    return $date->toISOString();
                }
                return Carbon::parse($date)->toISOString();
            };

            // Authored Games (sorted by latest upload, most recent first)
            $authoredGames = \App\Models\Game::where('created_by', $user->id)
                ->whereHas('gameVersion')
                ->get()
                ->map(function ($game) use ($toIso) {
                    $latestVersion = $game->gameVersion()
                        ->latest('created_at')
                        ->first();

                    $scoreCount = DB::table('scores')
                        ->join('game_versions', 'scores.game_version_id', '=', 'game_versions.id')
                        ->where('game_versions.game_id', $game->id)
                        ->count();

                    $thumbnailPath = "/games/{$game->slug}/{$latestVersion->version}/thumbnail.png";
                    $thumbnail = file_exists(public_path($thumbnailPath)) ? $thumbnailPath : null;

                    return [
                        'slug'            => $game->slug,
                        'title'           => $game->title,
                        'description'     => $game->description,
                        'thumbnail'       => $thumbnail,
                        'scoreCount'      => $scoreCount,
                        'uploadTimestamp' => $toIso($latestVersion->created_at)
                    ];
                })
                ->sortByDesc('uploadTimestamp')
                ->values()
                ->all();

            // Highscores (highest score per game, sorted by game title A-Z)
            $highscores = DB::table('scores')
                ->join('game_versions', 'scores.game_version_id', '=', 'game_versions.id')
                ->join('games', 'game_versions.game_id', '=', 'games.id')
                ->where('scores.user_id', $user->id)
                ->select(
                    'games.slug',
                    'games.title',
                    DB::raw('MAX(scores.score) as highscore'),
                    DB::raw('MAX(scores.created_at) as timestamp')
                )
                ->groupBy('games.id', 'games.slug', 'games.title')
                ->orderBy('games.title', 'asc')
                ->get()
                ->map(function ($row) use ($toIso) {
                    return [
                        'game' => [
                            'slug'  => $row->slug,
                            'title' => $row->title
                        ],
                        'score'     => (int) $row->highscore,
                        'timestamp' => $toIso($row->timestamp)
                    ];
                })
                ->all();

            return response()->json([
                'username'      => $user->username,
                'registered_at' => $toIso($user->created_at),
                'last_login_at' => $user->last_login_at ? $toIso($user->last_login_at) : null,
                'authoredGames' => $authoredGames,
                'highscores'    => $highscores
            ], 200);

        } catch (\Throwable $th) {
            return response()->json([
                "status"  => "error",
                "message" => "Failed to get user profile",
                "debug"   => config('app.debug') ? $th->getMessage() : null
            ], 500);
        }
    }
}
