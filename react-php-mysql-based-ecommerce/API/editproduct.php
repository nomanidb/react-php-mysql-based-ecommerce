<?php
require "database.php";

// Initialize response array
$response = array();

// Check if the request method is POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $_POST = json_decode(file_get_contents("php://input"), true);
    
    // Check if required parameters are set
    if (isset($_POST["id"])) {
        $id = $_POST["id"];
        
        // Check connection
        if ($conn->connect_error) {
            $response['error'] = "Connection failed: " . $conn->connect_error;
        } else {
            try {
                // Build update query dynamically based on provided fields
                $updateFields = array();
                $types = "";
                $values = array();
                
                // Check each possible field and add to update if provided
                if (isset($_POST["name"]) && !empty($_POST["name"])) {
                    $updateFields[] = "name = ?";
                    $types .= "s";
                    $values[] = $_POST["name"];
                }
                
                if (isset($_POST["description"]) && !empty($_POST["description"])) {
                    $updateFields[] = "description = ?";
                    $types .= "s";
                    $values[] = $_POST["description"];
                }
                
                if (isset($_POST["price"]) && !empty($_POST["price"])) {
                    $updateFields[] = "price = ?";
                    $types .= "d";
                    $values[] = floatval($_POST["price"]);
                }
                
                if (isset($_POST["quantity"]) && !empty($_POST["quantity"])) {
                    $updateFields[] = "quantity = ?";
                    $types .= "i";
                    $values[] = intval($_POST["quantity"]);
                }
                
                if (isset($_POST["discount"]) && $_POST["discount"] !== "") {
                    $updateFields[] = "discount = ?";
                    $types .= "d";
                    $values[] = floatval($_POST["discount"]);
                }
                
                if (isset($_POST["category_id"]) && !empty($_POST["category_id"])) {
                    $updateFields[] = "category_id = ?";
                    $types .= "i";
                    $values[] = intval($_POST["category_id"]);
                }
                
                if (isset($_POST["subcategory_id"]) && !empty($_POST["subcategory_id"])) {
                    $updateFields[] = "subcategory_id = ?";
                    $types .= "i";
                    $values[] = intval($_POST["subcategory_id"]);
                }
                
                if (isset($_POST["sku"]) && !empty($_POST["sku"])) {
                    $updateFields[] = "sku = ?";
                    $types .= "s";
                    $values[] = $_POST["sku"];
                }
                
                if (isset($_POST["hot"])) {
                    $updateFields[] = "hot = ?";
                    $types .= "i";
                    $values[] = intval($_POST["hot"]);
                }
                
                // If no fields to update
                if (empty($updateFields)) {
                    $response['status'] = false;
                    $response['message'] = "No fields provided to update.";
                } else {
                    // Add ID to the end for WHERE clause
                    $types .= "i";
                    $values[] = $id;
                    
                    // Prepare SQL statement
                    $sql = "UPDATE products SET " . implode(", ", $updateFields) . " WHERE id = ?";
                    $stmt = $conn->prepare($sql);
                    
                    // Bind parameters
                    $stmt->bind_param($types, ...$values);
                    
                    // Execute statement
                    if ($stmt->execute()) {
                        if ($stmt->affected_rows > 0) {
                            $response['status'] = true;
                            $response['message'] = "Product updated successfully.";
                        } else {
                            $response['status'] = false;
                            $response['message'] = "No changes made or product not found.";
                        }
                    } else {
                        $response['status'] = false;
                        $response['message'] = "Error updating product: " . $stmt->error;
                    }
                    
                    $stmt->close();
                }
                
            } catch (\Throwable $th) {
                $response['status'] = false;
                $response['message'] = "Error updating product: " . $th->getMessage();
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
