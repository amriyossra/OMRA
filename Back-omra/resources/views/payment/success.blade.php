<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Paiement réussi</title>
    <style>
        body { font-family: Arial; text-align: center; margin-top: 50px; background: #f4f4f4; }
        .container { max-width: 500px; margin: auto; background: white; padding: 30px; border-radius: 12px; }
        h1 { color: #10b981; }
        .button { background: #0A5C36; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>✅ Paiement effectué avec succès !</h1>
        <p>Merci pour votre paiement. Votre réservation <strong>#{{ $reservation->code_reservation }}</strong> est maintenant réglée.</p>
        <a href="/pelerin-dashboard" class="button">Accéder à mon espace</a>
    </div>
</body>
</html>
