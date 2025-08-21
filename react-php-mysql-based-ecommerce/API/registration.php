<?php
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Max-Age: 1000");
header("Access-Control-Allow-Headers: X-Requested-With, Content-Type, Origin, Cache-Control, Pragma, Authorization, Accept, Accept-Encoding");
header("Access-Control-Allow-Methods: PUT, POST, GET, OPTIONS, DELETE");

$requestData = json_decode(file_get_contents('php://input'), true);

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $usernameInput = $requestData['username'] ?? '';
    $emailInput = $requestData['email'] ?? '';
    $passwordInput = $requestData['password'] ?? '';
    $roleInput = 3;

    if (empty($usernameInput) || empty($emailInput) || empty($passwordInput)) {
        echo json_encode(['message' => 'All fields are required']);
        exit();
    }

    $hashedPassword = password_hash($passwordInput, PASSWORD_DEFAULT);

    require_once 'database.php';

    if (!$conn) {
        echo json_encode(['message' => 'Database connection failed']);
        exit();
    }

    // Check if email already exists
    $checkStmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
    if (!$checkStmt) {
        echo json_encode(['message' => 'Prepare failed', 'error' => $conn->error]);
        $conn->close();
        exit();
    }
    $checkStmt->bind_param("s", $emailInput);
    $checkStmt->execute();
    $checkStmt->store_result();

    if ($checkStmt->num_rows > 0) {
        echo json_encode(['message' => 'Email already exists']);
        $checkStmt->close();
        $conn->close();
        exit();
    }
    $checkStmt->close();

    // Prepare and bind SQL statement
    $stmt = $conn->prepare("INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)");
    if (!$stmt) {
        echo json_encode(['message' => 'Prepare failed', 'error' => $conn->error]);
        $conn->close();
        exit();
    }
    $stmt->bind_param("sssi", $usernameInput, $emailInput, $hashedPassword, $roleInput);

    if ($stmt->execute()) {
        echo json_encode(['message' => 'Registration successfully !!!']);
    } else {
        echo json_encode(['message' => 'Error registering user', 'error' => $stmt->error]);
    }

    $stmt->close();
    $conn->close();
}
?>