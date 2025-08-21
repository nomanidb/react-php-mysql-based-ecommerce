<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Max-Age: 1000");
header("Access-Control-Allow-Headers: X-Requested-With, Content-Type, Origin, Cache-Control, Pragma, Authorization, Accept, Accept-Encoding");
header("Access-Control-Allow-Methods: PUT, POST, GET, OPTIONS, DELETE");

// Dynamic API URL configuration
$protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'] ?? 'localhost';
define("API", $protocol . "://" . $host . "/React/react-php-mysql-based-ecommerce/react-php-mysql-based-ecommerce/API/");

// Database configuration
$db_host = "localhost";
$db_user = "root";
$db_pass = "";
$db_name = "web1ecomm";

$conn = new mysqli($db_host, $db_user, $db_pass, $db_name);
//error handling
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}