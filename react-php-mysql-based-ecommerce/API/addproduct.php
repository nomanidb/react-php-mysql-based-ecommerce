<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

require "database.php";

// Check if the request method is POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    // Validate required fields
    $required_fields = ['category_id', 'subcategory_id', 'name', 'description', 'sku', 'price', 'quantity', 'discount', 'hot'];
    foreach ($required_fields as $field) {
        if (!isset($_POST[$field]) || empty($_POST[$field])) {
            echo json_encode(["status" => false, "message" => "Missing required field: " . $field]);
            exit();
        }
    }

    // Check if image file is uploaded
    if (!isset($_FILES["images"]) || $_FILES["images"]["error"] != UPLOAD_ERR_OK) {
        echo json_encode(["status" => false, "message" => "Image file is required and must be uploaded successfully."]);
        exit();
    }

    // Set parameters from the POST data
    $category_id = intval($_POST["category_id"]);
    $subcategory_id = intval($_POST["subcategory_id"]);
    $name = trim($_POST["name"]);
    $description = trim($_POST["description"]);
    $sku = trim($_POST["sku"]);
    $price = floatval($_POST["price"]);
    $quantity = intval($_POST["quantity"]);
    $discount = floatval($_POST["discount"]);
    $hot = trim($_POST["hot"]);

    // Validate data types and ranges
    if ($category_id <= 0 || $subcategory_id <= 0) {
        echo json_encode(["status" => false, "message" => "Invalid category or subcategory ID."]);
        exit();
    }

    if ($price <= 0) {
        echo json_encode(["status" => false, "message" => "Price must be greater than 0."]);
        exit();
    }

    if ($quantity < 0) {
        echo json_encode(["status" => false, "message" => "Quantity cannot be negative."]);
        exit();
    }

    // Handle file upload
    $targetDir = "productimages/";
    
    // Create directory if it doesn't exist
    if (!file_exists($targetDir)) {
        mkdir($targetDir, 0755, true);
    }
    
    // Validate file type
    $allowed_types = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    $file_type = $_FILES["images"]["type"];
    
    if (!in_array($file_type, $allowed_types)) {
        echo json_encode(["status" => false, "message" => "Invalid file type. Only JPEG, PNG, and GIF files are allowed."]);
        exit();
    }

    // Generate unique filename to prevent conflicts
    $file_extension = pathinfo($_FILES["images"]["name"], PATHINFO_EXTENSION);
    $unique_filename = uniqid() . '_' . time() . '.' . $file_extension;
    $targetFile = $targetDir . $unique_filename;
    
    if (move_uploaded_file($_FILES["images"]["tmp_name"], $targetFile)) {
        $images = $targetFile;
    } else {
        echo json_encode(["status" => false, "message" => "Failed to upload image."]);
        exit();
    }

    // Prepare and bind SQL statement
    $stmt = $conn->prepare("INSERT INTO products (category_id, subcategory_id, name, description, sku, images, price, quantity, discount, hot) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    
    if (!$stmt) {
        echo json_encode(["status" => false, "message" => "Database prepare error: " . $conn->error]);
        exit();
    }

    $stmt->bind_param("iissssdiis", $category_id, $subcategory_id, $name, $description, $sku, $images, $price, $quantity, $discount, $hot);

    // Execute SQL statement
    if ($stmt->execute()) {
        echo json_encode(["status" => true, "message" => "Product added successfully."]);
    } else {
        // Delete uploaded file if database insert fails
        if (file_exists($targetFile)) {
            unlink($targetFile);
        }
        echo json_encode(["status" => false, "message" => "Database error: " . $stmt->error]);
    }

    // Close statement and database connection
    $stmt->close();
    $conn->close();
} else {
    // Invalid request method
    http_response_code(405);
    echo json_encode(["status" => false, "message" => "Invalid request method. Only POST is allowed."]);
}
?>
