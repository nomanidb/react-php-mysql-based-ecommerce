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
        $delete_type = isset($_POST["delete_type"]) ? $_POST["delete_type"] : "soft"; // soft or hard

        // Check connection
        if ($conn->connect_error) {
            $response['error'] = "Connection failed: " . $conn->connect_error;
        } else {
            try {
                // Check if product exists in orderdetails
                $check_stmt = $conn->prepare("SELECT COUNT(*) as count FROM orderdetails WHERE product_id = ?");
                $check_stmt->bind_param("i", $id);
                $check_stmt->execute();
                $result = $check_stmt->get_result();
                $row = $result->fetch_assoc();
                $order_count = $row['count'];
                $check_stmt->close();

                if ($delete_type === "hard" && $order_count > 0) {
                    // Hard delete with cascade - delete related orderdetails first
                    $conn->begin_transaction();
                    
                    // Delete from orderdetails first
                    $delete_orders_stmt = $conn->prepare("DELETE FROM orderdetails WHERE product_id = ?");
                    $delete_orders_stmt->bind_param("i", $id);
                    $delete_orders_stmt->execute();
                    $delete_orders_stmt->close();
                    
                    // Then delete the product
                    $delete_product_stmt = $conn->prepare("DELETE FROM products WHERE id = ?");
                    $delete_product_stmt->bind_param("i", $id);
                    $delete_product_stmt->execute();
                    $delete_product_stmt->close();
                    
                    $conn->commit();
                    $response['status'] = true;
                    $response['message'] = "Product and related order details deleted successfully.";
                    $response['warning'] = "This product was in $order_count order(s). All related order details have been removed.";
                    
                } else if ($delete_type === "soft" || $order_count > 0) {
                    // Soft delete - mark as inactive instead of deleting
                    // First check if 'status' column exists, if not add it
                    $check_column = $conn->query("SHOW COLUMNS FROM products LIKE 'status'");
                    if ($check_column->num_rows == 0) {
                        $conn->query("ALTER TABLE products ADD COLUMN status ENUM('active', 'inactive') DEFAULT 'active'");
                    }
                    
                    $soft_delete_stmt = $conn->prepare("UPDATE products SET status = 'inactive' WHERE id = ?");
                    $soft_delete_stmt->bind_param("i", $id);
                    $soft_delete_stmt->execute();
                    $soft_delete_stmt->close();
                    
                    $response['status'] = true;
                    $response['message'] = "Product marked as inactive successfully.";
                    if ($order_count > 0) {
                        $response['info'] = "Product was in $order_count order(s), so it was deactivated instead of deleted to preserve order history.";
                    }
                    
                } else {
                    // Regular delete - no orders exist
                    $delete_stmt = $conn->prepare("DELETE FROM products WHERE id = ?");
                    $delete_stmt->bind_param("i", $id);
                    $delete_stmt->execute();
                    $delete_stmt->close();
                    
                    $response['status'] = true;
                    $response['message'] = "Product deleted successfully.";
                }

            } catch (\Throwable $th) {
                if (isset($conn) && $conn->connect_errno === 0) {
                    $conn->rollback();
                }
                $response['status'] = false;
                $response['message'] = "Error deleting product: " . $th->getMessage();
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
