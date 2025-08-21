<?php

require "database.php";

// Check if status column exists, if not add it
$check_column = $conn->query("SHOW COLUMNS FROM products LIKE 'status'");
if ($check_column->num_rows == 0) {
    $conn->query("ALTER TABLE products ADD COLUMN status ENUM('active', 'inactive') DEFAULT 'active'");
}

// Get filter parameter (optional) - for admin, default to 'all' to see everything
$status_filter = isset($_GET['status']) ? $_GET['status'] : 'all'; // all, active, inactive

// SQL query to fetch products with categories and subcategories
$sql = "SELECT p.id, p.name, p.description, p.sku, p.images, p.price, p.quantity, p.discount, p.hot, 
               COALESCE(p.status, 'active') as status, c.name as category_name, sc.name as subcategory_name
        FROM products p
        JOIN categories c ON p.category_id = c.id
        JOIN subcategories sc ON p.subcategory_id = sc.id";

// Add status filter if specified
if ($status_filter === 'active') {
    $sql .= " WHERE (p.status IS NULL OR p.status = 'active')";
} elseif ($status_filter === 'inactive') {
    $sql .= " WHERE p.status = 'inactive'";
}

// Order by status (active first) then by id
$sql .= " ORDER BY COALESCE(p.status, 'active') ASC, p.id DESC";

$result = $conn->query($sql);

// Initialize an array to store the products
$products = array();

// Fetch each product and store it in the array
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $row['images'] = API.$row['images'];
        $products[] = $row;
    }
}

// Return the products as JSON
header('Content-Type: application/json');
echo json_encode($products);

// Close the database connection
$conn->close();
?>
