<?php
require "database.php";

// Initialize response array
$response = array();

// Check if the request method is GET
if ($_SERVER["REQUEST_METHOD"] == "GET") {
    // Check if the 'id' parameter is set in the GET data
    if (isset($_GET["id"])) {
        $id = $_GET["id"];
        
        // Check connection
        if ($conn->connect_error) {
            $response['error'] = "Connection failed: " . $conn->connect_error;
        } else {
            try {
                // Prepare SQL statement to get product with category and subcategory info
                $stmt = $conn->prepare("
                    SELECT p.*, c.name as category_name, sc.name as subcategory_name,
                           COALESCE(p.status, 'active') as status
                    FROM products p
                    LEFT JOIN categories c ON p.category_id = c.id
                    LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
                    WHERE p.id = ?
                ");
                $stmt->bind_param("i", $id);
                
                // Execute statement
                if ($stmt->execute()) {
                    $result = $stmt->get_result();
                    
                    if ($result->num_rows > 0) {
                        $product = $result->fetch_assoc();
                        $product['images'] = API . $product['images'];
                        
                        $response['status'] = true;
                        $response['product'] = $product;
                    } else {
                        $response['status'] = false;
                        $response['message'] = "Product not found.";
                    }
                } else {
                    $response['status'] = false;
                    $response['message'] = "Error fetching product: " . $stmt->error;
                }
                
                $stmt->close();
                
            } catch (\Throwable $th) {
                $response['status'] = false;
                $response['message'] = "Error fetching product: " . $th->getMessage();
            }
            
            // Close database connection
            $conn->close();
        }
    } else {
        $response['status'] = false;
        $response['message'] = "Product ID is required.";
    }
} else {
    $response['status'] = false;
    $response['message'] = "Invalid request method.";
}

// Output response as JSON
header('Content-Type: application/json');
echo json_encode($response);
?>
