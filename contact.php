<?php
// Junk Removal King contact / appointment form handler.
// Receives the static site's contact form (see contact.js) and emails it.
header('Content-Type: application/json; charset=utf-8');

function respond($ok, $message, $status = 200) {
    http_response_code($status);
    echo json_encode(['message' => $message]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Method not allowed.', 405);
}

$name    = trim($_POST['your-name'] ?? '');
$email   = trim($_POST['your-email'] ?? '');
$service = trim($_POST['your-services'] ?? '');
$message = trim($_POST['your-message'] ?? '');

if ($name === '' || $email === '' || $service === '') {
    respond(false, 'Please fill in your name, email, and the service you need.', 422);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Please enter a valid email address.', 422);
}
// Strip anything that could inject extra mail headers.
$name    = str_replace(["\r", "\n"], ' ', substr($name, 0, 200));
$service = str_replace(["\r", "\n"], ' ', substr($service, 0, 200));
$message = substr($message, 0, 5000);

$to = 'junkfreequote@gmail.com';
$subject = 'New appointment request - Junk Removal King';
$body = "Name: $name\n"
      . "Email: $email\n"
      . "Service: $service\n\n"
      . "Message:\n" . ($message !== '' ? $message : '(none)') . "\n"
      . "\nSubmitted from junkremovalking.com\n";
$headers = [
    'From: Junk Removal King Website <no-reply@junkremovalking.com>',
    'Reply-To: ' . $email,
    'Content-Type: text/plain; charset=utf-8',
];

if (mail($to, $subject, $body, implode("\r\n", $headers))) {
    respond(true, 'Thank you! Your message has been sent. We will get back to you shortly.');
}
respond(false, 'Your message could not be sent. Please try again or call us.', 500);
