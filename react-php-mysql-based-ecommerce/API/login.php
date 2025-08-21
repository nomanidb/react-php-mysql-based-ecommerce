<?php
require "database.php";

// Get the request data
$requestData = json_decode(file_get_contents('php://input'), true);

// Check if request data is valid
if (!$requestData || !isset($requestData['email']) || !isset($requestData['password'])) {
    $response = [
        'status' => false,
        'message' => 'Invalid request data. Email and password are required.',
        'user' => null,
    ];
    header('Content-Type: application/json');
    echo json_encode($response);
    exit;
}

// Access the email and password values
$email = $requestData['email'];
$password = $requestData['password'];

// Perform your login logic here using prepared statements to prevent SQL injection
$stmt = $conn->prepare("SELECT * FROM users WHERE email = ? LIMIT 1");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();
    if(password_verify($password, $row['password'])) {
        // Return a JSON response
        $response = [
            'status' => true,
            'message' => 'Login successful',
            'user' => [
                'id' => $row['id'],
                'username' => $row['username'],
                'email' => $row['email'],
                'role' => $row['role'],
                // Include any other user data you want to return
            ],
        ];
        
        header('Content-Type: application/json');
        echo json_encode($response);
    } else {
        $response = [
            'status' => false,
            'message' => 'Invalid email or password',
            'user' => null,
        ];
        
        header('Content-Type: application/json');
        echo json_encode($response);
    }
} else {
    $response = [
        'status' => false,
        'message' => 'Invalid email or password',
        'user' => null,
    ];
    
    header('Content-Type: application/json');
    echo json_encode($response);
}

$stmt->close();

