<?php
// app/Http/Controllers/DocumentController.php

namespace App\Http\Controllers;

use App\Models\Reservation;
use App\Models\DemandePersonnalisee;
use App\Models\ReservationDocument;
use App\Models\DemandeDocument;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class DocumentController extends Controller
{
    // ============ RÉSERVATIONS STANDARD ============

    public function uploadReservationDocument(Request $request, $reservationId)
    {
        try {
            $reservation = Reservation::findOrFail($reservationId);

            if ($reservation->user_id !== auth()->id() && auth()->user()->role !== 'agent') {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            $validated = $request->validate([
                'document' => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120',
                'document_type' => 'required|string|in:passeport,photo,visa,certificat_medical,assurance'
            ]);

            $file = $request->file('document');
            $documentType = $validated['document_type'];

            $path = $file->store("documents/reservations/{$reservationId}/{$documentType}", 'public');

            $document = ReservationDocument::create([
                'reservation_id' => $reservation->id,
                'type' => $documentType,
                'original_name' => $file->getClientOriginalName(),
                'file_name' => $file->hashName(),
                'file_path' => $path,
                'file_type' => $file->getClientMimeType(),
                'file_size' => $file->getSize(),
                'status' => 'en_attente',
                'version' => $this->getNextReservationVersion($reservation->id, $documentType)
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Document uploadé avec succès',
                'data' => $document,
                'url' => $document->url
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur upload document réservation: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    // ============ DEMANDES PERSONNALISÉES ============

    public function uploadDemandeDocument(Request $request, $demandeId)
    {
        try {
            Log::info('Upload demande document - demandeId: ' . $demandeId);

            $demande = DemandePersonnalisee::findOrFail($demandeId);

            Log::info('Demande trouvée - user_id: ' . $demande->user_id . ', auth_id: ' . auth()->id());

            if ($demande->user_id !== auth()->id() && auth()->user()->role !== 'agent') {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            $validated = $request->validate([
                'document' => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120',
                'document_type' => 'required|string|in:passeport,photo,visa,certificat_medical,assurance'
            ]);

            $file = $request->file('document');
            $documentType = $validated['document_type'];

            // Créer un répertoire unique pour cette demande
            $path = $file->store("documents/demandes/{$demandeId}/{$documentType}", 'public');

            Log::info('Fichier sauvegardé: ' . $path);

            $document = DemandeDocument::create([
                'demande_id' => $demande->id,
                'type' => $documentType,
                'original_name' => $file->getClientOriginalName(),
                'file_name' => $file->hashName(),
                'file_path' => $path,
                'file_type' => $file->getClientMimeType(),
                'file_size' => $file->getSize(),
                'status' => 'en_attente',
                'version' => $this->getNextDemandeVersion($demande->id, $documentType)
            ]);

            Log::info('Document créé - ID: ' . $document->id);

            return response()->json([
                'success' => true,
                'message' => 'Document uploadé avec succès',
                'data' => $document,
                'url' => $document->url
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur upload document demande: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    // ============ MÉTHODES DE RÉCUPÉRATION ============

    public function getReservationDocuments($reservationId)
    {
        try {
            $reservation = Reservation::findOrFail($reservationId);

            if ($reservation->user_id !== auth()->id() && auth()->user()->role !== 'agent') {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            return response()->json([
                'success' => true,
                'data' => $reservation->documents
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    public function getReservationDocument($reservationId, $documentType)
    {
        try {
            $reservation = Reservation::findOrFail($reservationId);

            if ($reservation->user_id !== auth()->id() && auth()->user()->role !== 'agent') {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            $document = $reservation->documents()
                ->where('type', $documentType)
                ->latest()
                ->first();

            if (!$document) {
                return response()->json([
                    'success' => false,
                    'message' => 'Document non trouvé'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $document,
                'url' => $document->url
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    public function getDemandeDocuments($demandeId)
    {
        try {
            Log::info('getDemandeDocuments - demandeId: ' . $demandeId);

            $demande = DemandePersonnalisee::findOrFail($demandeId);

            if ($demande->user_id !== auth()->id() && auth()->user()->role !== 'agent') {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            $documents = $demande->documents;

            Log::info('Documents trouvés: ' . $documents->count());

            return response()->json([
                'success' => true,
                'data' => $documents
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur getDemandeDocuments: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    public function getDemandeDocument($demandeId, $documentType)
    {
        try {
            $demande = DemandePersonnalisee::findOrFail($demandeId);

            if ($demande->user_id !== auth()->id() && auth()->user()->role !== 'agent') {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            $document = $demande->documents()
                ->where('type', $documentType)
                ->latest()
                ->first();

            if (!$document) {
                return response()->json([
                    'success' => false,
                    'message' => 'Document non trouvé'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $document,
                'url' => $document->url
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    // ============ MÉTHODES DE TÉLÉCHARGEMENT ET OUVERTURE ============

    public function openReservationDocument($documentId)
    {
        try {
            $document = ReservationDocument::findOrFail($documentId);

            if ($document->reservation->user_id !== auth()->id() && auth()->user()->role !== 'agent') {
                return response()->json(['message' => 'Non autorisé'], 403);
            }

            if (!Storage::disk('public')->exists($document->file_path)) {
                return response()->json(['message' => 'Fichier non trouvé'], 404);
            }

            $file = Storage::disk('public')->get($document->file_path);
            $mimeType = Storage::disk('public')->mimeType($document->file_path);

            return response($file)
                ->header('Content-Type', $mimeType)
                ->header('Content-Disposition', 'inline; filename="' . $document->original_name . '"');

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    public function openDemandeDocument($documentId)
    {
        try {
            $document = DemandeDocument::findOrFail($documentId);

            if ($document->demande->user_id !== auth()->id() && auth()->user()->role !== 'agent') {
                return response()->json(['message' => 'Non autorisé'], 403);
            }

            if (!Storage::disk('public')->exists($document->file_path)) {
                return response()->json(['message' => 'Fichier non trouvé'], 404);
            }

            $file = Storage::disk('public')->get($document->file_path);
            $mimeType = Storage::disk('public')->mimeType($document->file_path);

            return response($file)
                ->header('Content-Type', $mimeType)
                ->header('Content-Disposition', 'inline; filename="' . $document->original_name . '"');

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    public function openDocument($documentId)
    {
        $doc = ReservationDocument::find($documentId);
        if ($doc) {
            return $this->openReservationDocument($documentId);
        }

        $doc = DemandeDocument::find($documentId);
        if ($doc) {
            return $this->openDemandeDocument($documentId);
        }

        return response()->json([
            'success' => false,
            'message' => 'Document non trouvé'
        ], 404);
    }

    public function downloadReservationDocument($documentId)
    {
        try {
            $document = ReservationDocument::findOrFail($documentId);

            if ($document->reservation->user_id !== auth()->id() && auth()->user()->role !== 'agent') {
                return response()->json(['message' => 'Non autorisé'], 403);
            }

            if (!Storage::disk('public')->exists($document->file_path)) {
                return response()->json(['message' => 'Fichier non trouvé'], 404);
            }

            return Storage::disk('public')->download($document->file_path, $document->original_name);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    public function downloadDemandeDocument($documentId)
    {
        try {
            $document = DemandeDocument::findOrFail($documentId);

            if ($document->demande->user_id !== auth()->id() && auth()->user()->role !== 'agent') {
                return response()->json(['message' => 'Non autorisé'], 403);
            }

            if (!Storage::disk('public')->exists($document->file_path)) {
                return response()->json(['message' => 'Fichier non trouvé'], 404);
            }

            return Storage::disk('public')->download($document->file_path, $document->original_name);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    public function downloadDocument($documentId)
    {
        $doc = ReservationDocument::find($documentId);
        if ($doc) {
            return $this->downloadReservationDocument($documentId);
        }

        $doc = DemandeDocument::find($documentId);
        if ($doc) {
            return $this->downloadDemandeDocument($documentId);
        }

        return response()->json([
            'success' => false,
            'message' => 'Document non trouvé'
        ], 404);
    }

    public function checkRequiredDocuments($reservationId)
    {
        try {
            $reservation = Reservation::findOrFail($reservationId);

            $requiredDocuments = ['passeport', 'photo'];
            $uploadedDocuments = $reservation->documents()->pluck('type')->toArray();

            $missing = array_diff($requiredDocuments, $uploadedDocuments);

            return response()->json([
                'success' => true,
                'all_uploaded' => empty($missing),
                'missing' => array_values($missing),
                'uploaded' => $uploadedDocuments
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    private function getNextReservationVersion($reservationId, $documentType)
    {
        $lastDocument = ReservationDocument::where('reservation_id', $reservationId)
            ->where('type', $documentType)
            ->latest()
            ->first();
        return $lastDocument ? $lastDocument->version + 1 : 1;
    }

    private function getNextDemandeVersion($demandeId, $documentType)
    {
        $lastDocument = DemandeDocument::where('demande_id', $demandeId)
            ->where('type', $documentType)
            ->latest()
            ->first();
        return $lastDocument ? $lastDocument->version + 1 : 1;
    }
}
