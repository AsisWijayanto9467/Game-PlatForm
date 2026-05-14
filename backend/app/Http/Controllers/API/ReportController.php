<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Game;
use App\Models\GameVersion;
use App\Models\Score;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function index()
    {
        try {
            // Summary statistics
            $totalGames = Game::count();
            $totalUsers = User::count();
            $totalScores = Score::count();
            $totalVersions = GameVersion::count();

            // Average scores per game
            $avgScoresPerGame = $totalGames > 0 ? round($totalScores / $totalGames, 2) : 0;

            // Games with most scores (Top 10)
            $popularGames = Game::withCount([
                'gameVersion as score_count' => function ($q) {
                    $q->join('scores', 'scores.game_version_id', '=', 'game_versions.id');
                }
            ])
            ->with(['user:id,username'])
            ->orderByDesc('score_count')
            ->limit(10)
            ->get()
            ->map(function ($game) {
                return [
                    'title' => $game->title,
                    'slug' => $game->slug,
                    'author' => $game->user->username,
                    'score_count' => $game->score_count
                ];
            });

            // Users with most scores (Top 10)
            $activeUsers = User::withCount('score')
                ->orderByDesc('score_count')
                ->limit(10)
                ->get()
                ->map(function ($user) {
                    return [
                        'username' => $user->username,
                        'score_count' => $user->score_count,
                        'created_at' => $user->created_at->toISOString()
                    ];
                });

            // Games by version count
            $gamesByVersion = Game::withCount('gameVersion')
                ->with(['user:id,username'])
                ->orderByDesc('game_version_count')
                ->get()
                ->map(function ($game) {
                    $latestVersion = $game->gameVersion()
                        ->latest('created_at')
                        ->first();

                    return [
                        'title' => $game->title,
                        'slug' => $game->slug,
                        'author' => $game->user->username,
                        'description' => $game->description,
                        'version_count' => $game->game_version_count,
                        'latest_version' => $latestVersion ? $latestVersion->version : 0,
                        'created_at' => $game->created_at->toISOString()
                    ];
                });

            // Recent scores (Last 50)
            $recentScores = Score::with(['user:id,username', 'gameVersion.game:id,title,slug'])
                ->orderByDesc('created_at')
                ->limit(50)
                ->get()
                ->map(function ($score) {
                    return [
                        'username' => $score->user->username,
                        'game_title' => $score->gameVersion->game->title,
                        'game_slug' => $score->gameVersion->game->slug,
                        'version' => $score->gameVersion->version,
                        'score' => $score->score,
                        'created_at' => $score->created_at->toISOString()
                    ];
                });

            // High scores per game (Top score for each game)
            $highScores = DB::table('scores')
                ->join('game_versions', 'scores.game_version_id', '=', 'game_versions.id')
                ->join('games', 'game_versions.game_id', '=', 'games.id')
                ->join('users', 'scores.user_id', '=', 'users.id')
                ->select(
                    'games.title as game_title',
                    'games.slug as game_slug',
                    'users.username',
                    DB::raw('MAX(scores.score) as high_score'),
                    DB::raw('game_versions.version as game_version')
                )
                ->groupBy('games.id', 'games.title', 'games.slug', 'users.id', 'users.username', 'game_versions.version')
                ->orderByDesc('high_score')
                ->limit(20)
                ->get()
                ->map(function ($row) {
                    return [
                        'game_title' => $row->game_title,
                        'game_slug' => $row->game_slug,
                        'username' => $row->username,
                        'high_score' => $row->high_score,
                        'version' => $row->game_version
                    ];
                });

            return response()->json([
                'status' => 'success',
                'data' => [
                    'summary' => [
                        'total_games' => $totalGames,
                        'total_users' => $totalUsers,
                        'total_scores' => $totalScores,
                        'total_versions' => $totalVersions,
                        'avg_scores_per_game' => $avgScoresPerGame
                    ],
                    'popular_games' => $popularGames,
                    'active_users' => $activeUsers,
                    'games_by_version' => $gamesByVersion,
                    'recent_scores' => $recentScores,
                    'high_scores' => $highScores
                ]
            ], 200);

        } catch (\Throwable $th) {
            return response()->json([
                "status" => "error",
                "message" => "Failed to generate report",
                "debug" => config("app.debug") ? $th->getMessage() : null
            ], 500);
        }
    }

    // Export report data (for PDF generation)
    public function export()
    {
        try {
            // Get all games with details
            $games = Game::with(['user:id,username'])
                ->withCount([
                    'gameVersion as version_count',
                    'gameVersion as score_count' => function ($q) {
                        $q->join('scores', 'scores.game_version_id', '=', 'game_versions.id');
                    }
                ])
                ->get()
                ->map(function ($game) {
                    return [
                        'title' => $game->title,
                        'author' => $game->user->username,
                        'description' => $game->description,
                        'version_count' => $game->version_count,
                        'score_count' => $game->score_count,
                        'created_at' => $game->created_at->toISOString()
                    ];
                });

            return response()->json([
                'status' => 'success',
                'data' => [
                    'games' => $games,
                    'total_games' => $games->count(),
                    'generated_at' => now()->toISOString()
                ]
            ], 200);

        } catch (\Throwable $th) {
            return response()->json([
                "status" => "error",
                "message" => "Failed to export report",
                "debug" => config("app.debug") ? $th->getMessage() : null
            ], 500);
        }
    }
}
