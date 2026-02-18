<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

$name = trim($data['name'] ?? '');
$phone = trim($data['phone'] ?? '');
$message = trim($data['message'] ?? '');
$device = trim($data['device'] ?? '');
$service = trim($data['service'] ?? '');

if ($name === '' || $phone === '' || $message === '') {
  http_response_code(400);
  exit;
}

$to = "poshtibanibartar9@gmail.com";
$subject = "فرم تماس جدید - Lenovo Repairer";

$body =
"نام: $name\n" .
"تلفن: $phone\n" .
"مدل دستگاه: $device\n" .
"نوع درخواست: $service\n\n" .
"پیام:\n$message";

$headers = "From: noreply@lenovo-repairer.ir\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

mail($to, $subject, $body, $headers);

echo json_encode(["ok" => true]);
