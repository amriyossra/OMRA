<?php

namespace App\Http\Controllers;

use App\Models\Reservation;
use Illuminate\Http\Request;
use Stripe\StripeClient;
use Illuminate\Support\Facades\Mail;
use App\Mail\PaymentLinkMail;
use Carbon\Carbon;
use App\Models\Notification;
use Illuminate\Support\Facades\Log;

class StripePaymentController extends Controller
{
    /**
     * 1. Demander un lien de paiement (appelé par le frontend)
     */
    public function requestPaymentLink($reservationId)
{
    try {
        $user = auth()->user();
        Log::info('🔐 Paiement demandé', ['reservation_id' => $reservationId, 'user_id' => $user->id]);

        $reservation = Reservation::with('pack')
            ->where('id', $reservationId)
            ->where('user_id', $user->id)
            ->firstOrFail();

        if ($reservation->statut !== 'confirmee') {
            return response()->json([
                'success' => false,
                'message' => 'La réservation n\'est pas encore confirmée.'
            ], 400);
        }

        if ($reservation->payment_status === 'completed') {
            return response()->json([
                'success' => false,
                'message' => 'Cette réservation a déjà été payée.'
            ], 400);
        }

        $montantRestant = $reservation->montant_restant;
        if ($montantRestant <= 0) {
            return response()->json([
                'success' => false,
                'message' => 'Aucun montant restant à payer.'
            ], 400);
        }

        $stripe = new StripeClient(env('STRIPE_SECRET'));

        // Créer la session Stripe avec devise supportée (ex: USD)
        $checkoutSession = $stripe->checkout->sessions->create([
            'success_url' => route('payment.success', ['reservation_id' => $reservation->id]),
            'cancel_url' => route('payment.cancel', ['reservation_id' => $reservation->id]),
            'customer_email' => $reservation->email,
            'payment_method_types' => ['card'],
            'line_items' => [[
                'price_data' => [
                    'currency' => 'usd',                           // <-- CHANGÉ (anciennement 'tnd')
                    'product_data' => [
                        'name' => 'Réservation Omra - ' . $reservation->code_reservation,
                        'description' => 'Pack : ' . ($reservation->pack->titre ?? 'Omra'),
                    ],
                    'unit_amount' => $montantRestant * 100,       // <-- CHANGÉ (1 USD = 100 cents)
                ],
                'quantity' => 1,
            ]],
            'mode' => 'payment',
            'metadata' => [
                'reservation_id' => $reservation->id,
                'reservation_code' => $reservation->code_reservation,
            ],
        ]);

        $reservation->stripe_session_id = $checkoutSession->id;
        $reservation->payment_link_expires_at = Carbon::now()->addHours(24);
        $reservation->save();

        Mail::to($reservation->email)->send(new PaymentLinkMail($reservation, $checkoutSession->url));

        Log::info('✅ Paiement demandé avec succès', ['reservation_id' => $reservationId, 'session_id' => $checkoutSession->id]);

        return response()->json([
            'success' => true,
            'message' => 'Un email de paiement vient de vous être envoyé.',
            'payment_url' => $checkoutSession->url,
        ]);

    } catch (\Exception $e) {
        Log::error('❌ Erreur lors de la demande de paiement', [
            'reservation_id' => $reservationId,
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString()
        ]);

        return response()->json([
            'success' => false,
            'message' => 'Une erreur est survenue lors de la préparation du paiement. Veuillez réessayer.',
            'error' => $e->getMessage()
        ], 500);
    }
}

    /**
     * 2. Redirection après succès du paiement
     */
    public function paymentSuccess(Request $request)
    {
        $reservation = Reservation::with('pack')->findOrFail($request->reservation_id);
        $stripe = new StripeClient(env('STRIPE_SECRET'));
        $session = $stripe->checkout->sessions->retrieve($reservation->stripe_session_id);

        if ($session->payment_status === 'paid') {
            $reservation->payment_status = 'completed';
            $reservation->payment_method = 'carte';
            $reservation->payment_details = json_encode($session->toArray());
            $reservation->statut_paiement = 'paye';
            $reservation->save();

            // === AJOUT : NOTIFICATION À L'AGENT ===
            if ($reservation->pack && $reservation->pack->user_id) {
                Notification::create([
                    'sender_id' => $reservation->user_id,
                    'sender_type' => 'user',
                    'receiver_id' => $reservation->pack->user_id,
                    'receiver_type' => 'agent',
                    'type' => 'paiement_recu',
                    'message' => "Paiement reçu pour la réservation #{$reservation->code_reservation} de {$reservation->prenom} {$reservation->nom}. Montant : " . number_format($reservation->montant_restant, 0) . " TND",
                    'metadata' => json_encode([
                        'reservation_id' => $reservation->id,
                        'reservation_code' => $reservation->code_reservation,
                        'amount' => $reservation->montant_restant,
                    ]),
                    'is_read' => false,
                ]);
            }

            return view('payment.success', compact('reservation'));
        }

        return view('payment.error', compact('reservation'));
    }

    /**
     * 3. Redirection après annulation du paiement
     */
    public function paymentCancel(Request $request)
    {
        $reservation = Reservation::findOrFail($request->reservation_id);
        return view('payment.cancel', compact('reservation'));
    }
}
