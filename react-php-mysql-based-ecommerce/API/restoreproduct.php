<?php
require "database.php";

// Initialize response array
$response = array();

// Check if the request method is POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $_POST = json_decode(file_get_contents("php://input"),true);
    // Check if the 'id' parameter is set in the POST data
    if (isset($_POST["id"])) {
        $id = $_POST["id"];

        // Check connection
        if ($conn->connect_error) {
            $response['error'] = "Connection failed: " . $conn->connect_error;
        } else {
            try {
                // Check if status column exists, if not add it
                $check_column = $conn->query("SHOW COLUMNS FROM products LIKE 'status'");
                if ($check_column->num_rows == 0) {
                    $conn->query("ALTER TABLE products ADD COLUMN status ENUM('active', 'inactive') DEFAULT 'active'");
                }
                
                // Restore product by setting status to active
                $restore_stmt = $conn->prepare("UPDATE products SET status = 'active' WHERE id = ?");
                $restore_stmt->bind_param("i", $id);
                
                if ($restore_stmt->execute()) {
                    if ($restore_stmt->affected_rows > 0) {
                        $response['status'] = true;
                        $response['message'] = "Product restored successfully.";
                    } else {
                        $response['status'] = false;
                        $response['message'] = "Product not found or already active.";
                    }
                } else {
                    $response['status'] = false;
                    $response['message'] = "Error restoring product: " . $restore_stmt->error;
                }
                
                $restore_stmt->close();

            } catch (\Throwable $th) {
                $response['status'] = false;
                $response['message'] = "Error restoring product: " . $th->getMessage();
            }

            // Close database connection
            $conn->close();
        }
    } else {
        $response['status'] = false;
        $response['message'] = "Product ID is not provided.";
    }
} else {
    $response['status'] = false;
    $response['message'] = "Invalid request method.";
}

// Output response as JSON
header('Content-Type: application/json');
echo json_encode($response);
?>
