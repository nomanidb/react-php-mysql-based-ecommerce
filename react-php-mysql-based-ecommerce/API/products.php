<?php

require "database.php";

// Check if status column exists, if not add it
$check_column = $conn->query("SHOW COLUMNS FROM products LIKE 'status'");
if ($check_column->num_rows == 0) {
    $conn->query("ALTER TABLE products ADD COLUMN status ENUM('active', 'inactive') DEFAULT 'active'");
}

// Get filter parameters
$status_filter = isset($_GET['status']) ? $_GET['status'] : 'active'; // all, active, inactive
$category_filter = isset($_GET['category']) ? intval($_GET['category']) : null;
$subcategory_filter = isset($_GET['subcategory']) ? intval($_GET['subcategory']) : null;

// Debug: Log the filter parameters
error_log("Products API - Status Filter: " . $status_filter);
error_log("Products API - Category Filter: " . ($category_filter ? $category_filter : 'null'));
error_log("Products API - Subcategory Filter: " . ($subcategory_filter ? $subcategory_filter : 'null'));

// SQL query to fetch products with categories and subcategories
$sql = "SELECT p.id, p.name, p.description, p.sku, p.images, p.price, p.quantity, p.discount, p.hot, 
               COALESCE(p.status, 'active') as status, c.name as category_name, sc.name as subcategory_name,
               p.category_id, p.subcategory_id
        FROM products p
        JOIN categories c ON p.category_id = c.id
        JOIN subcategories sc ON p.subcategory_id = sc.id";

// Build WHERE clause
$where_conditions = [];

// Add status filter
if ($status_filter === 'active') {
    $where_conditions[] = "(p.status IS NULL OR p.status = 'active')";
} elseif ($status_filter === 'inactive') {
    $where_conditions[] = "p.status = 'inactive'";
}

// Add category filter
if ($category_filter) {
    $where_conditions[] = "p.category_id = " . $category_filter;
}

// Add subcategory filter
if ($subcategory_filter) {
    $where_conditions[] = "p.subcategory_id = " . $subcategory_filter;
}

// Apply WHERE clause if conditions exist
if (!empty($where_conditions)) {
    $sql .= " WHERE " . implode(" AND ", $where_conditions);
}

// Debug: Log the final SQL query
error_log("Products API - Final SQL Query: " . $sql);

$result = $conn->query($sql);

// Debug: Log query result
if ($result) {
    error_log("Products API - Query executed successfully. Rows found: " . $result->num_rows);
} else {
    error_log("Products API - Query failed: " . $conn->error);
}

// Initialize an array to store the products
$products = array();

// Fetch each product and store it in the array
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $row['images'] = API.$row['images'];
        $products[] = $row;
    }
}

// Debug: Add debug info to response if requested
if (isset($_GET['debug']) && $_GET['debug'] == '1') {
    $debug_info = [
        'debug' => true,
        'filters' => [
            'status' => $status_filter,
            'category' => $category_filter,
            'subcategory' => $subcategory_filter
        ],
        'sql_query' => $sql,
        'total_products' => count($products),
        'products' => $products
    ];
    header('Content-Type: application/json');
    echo json_encode($debug_info, JSON_PRETTY_PRINT);
} else {
    // Return the products as JSON
    header('Content-Type: application/json');
    echo json_encode($products);
}

// Close the database connection
$conn->close();