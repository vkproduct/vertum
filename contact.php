<?php
/**
 * Vertum Tech — Contact Form Mail Handler
 * Sends inquiries directly to vertumtech@gmail.com
 */

declare(strict_types=1);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.html#contact');
    exit;
}

// Honeypot anti-spam check
if (!empty($_POST['_honey'])) {
    header('Location: index.html?sent=1#contact');
    exit;
}

$recipient = 'vertumtech@gmail.com';

$name     = trim(strip_tags((string) ($_POST['name'] ?? '')));
$email    = filter_var(trim((string) ($_POST['email'] ?? '')), FILTER_VALIDATE_EMAIL);
$platform = trim(strip_tags((string) ($_POST['platform'] ?? 'Not specified')));
$product  = trim(strip_tags((string) ($_POST['product'] ?? 'General Inquiry')));
$message  = trim(strip_tags((string) ($_POST['message'] ?? '')));

if ($name === '' || $email === false || $message === '') {
    header('Location: index.html?error=1#contact');
    exit;
}

// Prevent header injection
$safeName = str_replace(["\r", "\n"], '', $name);
$subject  = "[Vertum Tech] New inquiry: {$product} ({$platform})";

$body  = "New contact form submission from the Vertum Tech website:\n\n";
$body .= "Name: {$safeName}\n";
$body .= "Email: {$email}\n";
$body .= "Platform: {$platform}\n";
$body .= "Plugin / Topic: {$product}\n\n";
$body .= "Message:\n{$message}\n";

$headers  = "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "From: Vertum Tech Website <no-reply@vertumtech.com>\r\n";
$headers .= "Reply-To: {$safeName} <{$email}>\r\n";

@mail($recipient, $subject, $body, $headers);

header('Location: index.html?sent=1#contact');
exit;
