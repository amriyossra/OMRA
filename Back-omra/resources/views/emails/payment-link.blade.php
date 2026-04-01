<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Paiement de votre réservation</title>
    <style>
        body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: auto; background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .button { background: #0A5C36; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
        .footer { font-size: 12px; color: #888; margin-top: 20px; border-top: 1px solid #eee; padding-top: 10px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Bonjour {{ $reservation->prenom }} {{ $reservation->nom }},</h1>
        <p>Votre réservation <strong>#{{ $reservation->code_reservation }}</strong> a été confirmée.</p>
        <p>Montant restant à payer : <strong>{{ number_format($reservation->montant_restant, 0) }} TND</strong></p>
        <p>Pour finaliser votre réservation, cliquez sur le bouton ci-dessous :</p>
        <p><a href="{{ $paymentLink }}" class="button">Payer maintenant</a></p>
        <p>Ce lien est valable 24 heures.</p>
        <div class="footer">
            OmraTravel – Votre partenaire de confiance
        </div>
    </div>
</body>
</html>
