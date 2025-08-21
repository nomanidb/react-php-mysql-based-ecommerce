<?php

require "database.php";

// Test category filtering
$category_id = isset($_GET['category']) ? intval($_GET['category']) : 1; // Default to category 1

echo "<h2>Testing Products API with Category Filter</h2>";
echo "<p>Testing category ID: " . $category_id . "</p>";

// Test the same query as products.php
$sql = "SELECT p.id, p.name, p.description, p.sku, p.images, p.price, p.quantity, p.discount, p.hot, 
               COALESCE(p.status, 'active') as status, c.name as category_name, sc.name as subcategory_name,
               p.category_id, p.subcategory_id
        FROM products p
        JOIN categories c ON p.category_id = c.id
        JOIN subcategories sc ON p.subcategory_id = sc.id
        WHERE (p.status IS NULL OR p.status = 'active') AND p.category_id = " . $category_id;

echo "<h3>SQL Query:</h3>";
echo "<pre>" . $sql . "</pre>";

$result = $conn->query($sql);

echo "<h3>Results:</h3>";
if ($result && $result->num_rows > 0) {
    echo "<p>Found " . $result->num_rows . " products in category " . $category_id . "</p>";
    echo "<table border='1' style='border-collapse: collapse; width: 100%;'>";
    echo "<tr><th>ID</th><th>Name</th><th>Category</th><th>Subcategory</th><th>Price</th><th>Status</th></tr>";
    
    while ($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $row['id'] . "</td>";
        echo "<td>" . $row['name'] . "</td>";
        echo "<td>" . $row['category_name'] . " (ID: " . $row['category_id'] . ")</td>";
        echo "<td>" . $row['subcategory_name'] . " (ID: " . $row['subcategory_id'] . ")</td>";
        echo "<td>৳" . $row['price'] . "</td>";
        echo "<td>" . $row['status'] . "</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<p>No products found in category " . $category_id . "</p>";
    if ($conn->error) {
        echo "<p>SQL Error: " . $conn->error . "</p>";
    }
}

// Show all categories for reference
echo "<h3>Available Categories:</h3>";
$cat_sql = "SELECT id, name FROM categories ORDER BY id";
$cat_result = $conn->query($cat_sql);

if ($cat_result && $cat_result->num_rows > 0) {
    echo "<ul>";
    while ($cat_row = $cat_result->fetch_assoc()) {
        echo "<li><a href='?category=" . $cat_row['id'] . "'>Category " . $cat_row['id'] . ": " . $cat_row['name'] . "</a></li>";
    }
    echo "</ul>";
}

$conn->close();
?>
