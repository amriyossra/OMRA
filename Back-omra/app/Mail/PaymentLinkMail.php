<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class PaymentLinkMail extends Mailable
{
    use Queueable, SerializesModels;

    public $reservation;
    public $paymentLink;

    public function __construct($reservation, $paymentLink)
    {
        $this->reservation = $reservation;
        $this->paymentLink = $paymentLink;
    }

    public function build()
    {
        return $this->subject('Paiement de votre réservation Omra')
                    ->view('emails.payment-link');
    }
}
