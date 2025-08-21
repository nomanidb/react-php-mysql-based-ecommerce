<?php
require "database.php";

// Initialize response array
$response = array();

// Check if the request method is GET
if ($_SERVER["REQUEST_METHOD"] == "GET") {
    // Get search query parameter
    $searchQuery = isset($_GET['q']) ? trim($_GET['q']) : '';
    $category = isset($_GET['category']) ? trim($_GET['category']) : '';
    $limit = isset($_GET['limit']) ? intval($_GET['limit']) : 20;
    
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
            
            // Base SQL query - only show active products
            $sql = "SELECT p.id, p.name, p.description, p.sku, p.images, p.price, p.quantity, p.discount, p.hot, 
                           COALESCE(p.status, 'active') as status, c.name as category_name, sc.name as subcategory_name
                    FROM products p
                    JOIN categories c ON p.category_id = c.id
                    JOIN subcategories sc ON p.subcategory_id = sc.id
                    WHERE (p.status IS NULL OR p.status = 'active')";
            
            $params = array();
            $types = "";
            
            // Add search conditions if query provided
            if (!empty($searchQuery)) {
                $sql .= " AND (p.name LIKE ? OR p.description LIKE ? OR p.sku LIKE ? OR c.name LIKE ? OR sc.name LIKE ?)";
                $searchTerm = "%{$searchQuery}%";
                $params = array_merge($params, [$searchTerm, $searchTerm, $searchTerm, $searchTerm, $searchTerm]);
                $types .= "sssss";
            }
            
            // Add category filter if provided
            if (!empty($category)) {
                $sql .= " AND c.name = ?";
                $params[] = $category;
                $types .= "s";
            }
            
            // Add ordering and limit
            $sql .= " ORDER BY p.hot DESC, p.id DESC LIMIT ?";
            $params[] = $limit;
            $types .= "i";
            
            // Prepare and execute statement
            $stmt = $conn->prepare($sql);
            if (!empty($params)) {
                $stmt->bind_param($types, ...$params);
            }
            
            $stmt->execute();
            $result = $stmt->get_result();
            
            // Initialize array to store products
            $products = array();
            
            // Fetch products
            if ($result->num_rows > 0) {
                while ($row = $result->fetch_assoc()) {
                    $row['images'] = API . $row['images'];
                    $products[] = $row;
                }
            }
            
            $response['status'] = true;
            $response['products'] = $products;
            $response['count'] = count($products);
            $response['query'] = $searchQuery;
            
            $stmt->close();
            
        } catch (\Throwable $th) {
            $response['status'] = false;
            $response['message'] = "Error searching products: " . $th->getMessage();
        }
        
        // Close database connection
        $conn->close();
    }
} else {
    $response['status'] = false;
    $response['message'] = "Invalid request method.";
}

// Output response as JSON
header('Content-Type: application/json');
echo json_encode($response);
?>
