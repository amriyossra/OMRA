<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ChatController extends Controller
{
    public function chat(Request $request)
    {
        try {
            $messages = $request->input('messages');
            $groqApiKey = env('GROQ_API_KEY');

            if (!$groqApiKey) {
                return response()->json(['error' => 'Clé API non configurée'], 500);
            }

            // Préparer les messages
            $formattedMessages = [
                [
                    'role' => 'system',
                    'content' => "Tu es l'assistant virtuel d'une agence de voyage Omra. Tu aides les pèlerins avec leurs questions sur les packs Omra, les réservations, les documents nécessaires (passeport, visa), les hôtels à Makkah et Médine, et tout ce qui concerne le voyage spirituel. Réponds toujours en français, sois poli, professionnel et bienveillant."
                ]
            ];
            
            foreach ($messages as $msg) {
                $formattedMessages[] = [
                    'role' => $msg['role'],
                    'content' => $msg['content']
                ];
            }

            // ✅ MODÈLE CORRECT (testé et fonctionnel)
            $model = 'llama-3.3-70b-versatile';

            $response = Http::timeout(30)->withHeaders([
                'Authorization' => 'Bearer ' . $groqApiKey,
                'Content-Type' => 'application/json',
            ])->post('https://api.groq.com/openai/v1/chat/completions', [
                'model' => $model,
                'messages' => $formattedMessages,
                'temperature' => 0.7,
                'max_tokens' => 1024,
            ]);

            if (!$response->successful()) {
                Log::error('Erreur API Groq', [
                    'status' => $response->status(),
                    'body' => $response->body()
                ]);
                
                return response()->json([
                    'error' => 'Erreur du service Groq'
                ], $response->status());
            }

            $data = $response->json();
            
            return response()->json([
                'choices' => [
                    [
                        'message' => [
                            'content' => $data['choices'][0]['message']['content']
                        ]
                    ]
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Exception: ' . $e->getMessage());
            return response()->json([
                'error' => 'Erreur serveur'
            ], 500);
        }
    }
}