<?php

require "database.php";

echo "<h2>Order Testing & Debugging</h2>";

// Get user_id from URL parameter
$user_id = isset($_GET['user_id']) ? intval($_GET['user_id']) : 1;

echo "<p>Testing for User ID: " . $user_id . "</p>";

// Test 1: Check if orders table exists and show structure
echo "<h3>1. Orders Table Structure:</h3>";
$structure_sql = "DESCRIBE orders";
$result = $conn->query($structure_sql);
if ($result) {
    echo "<table border='1' style='border-collapse: collapse;'>";
    echo "<tr><th>Field</th><th>Type</th><th>Null</th><th>Key</th><th>Default</th><th>Extra</th></tr>";
    while ($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $row['Field'] . "</td>";
        echo "<td>" . $row['Type'] . "</td>";
        echo "<td>" . $row['Null'] . "</td>";
        echo "<td>" . $row['Key'] . "</td>";
        echo "<td>" . $row['Default'] . "</td>";
        echo "<td>" . $row['Extra'] . "</td>";
        echo "</tr>";
    }
    echo "</table>";
}

// Test 2: Show all orders in database
echo "<h3>2. All Orders in Database:</h3>";
$all_orders_sql = "SELECT * FROM orders ORDER BY created_at DESC LIMIT 10";
$result = $conn->query($all_orders_sql);
if ($result && $result->num_rows > 0) {
    echo "<p>Found " . $result->num_rows . " orders</p>";
    echo "<table border='1' style='border-collapse: collapse; width: 100%;'>";
    echo "<tr><th>ID</th><th>User ID</th><th>Total</th><th>Payment</th><th>Status</th><th>Created At</th></tr>";
    while ($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $row['id'] . "</td>";
        echo "<td>" . $row['user_id'] . "</td>";
        echo "<td>৳" . $row['total'] . "</td>";
        echo "<td>" . $row['payment'] . "</td>";
        echo "<td>" . $row['status'] . "</td>";
        echo "<td>" . $row['created_at'] . "</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<p>No orders found in database</p>";
}

// Test 3: Orders for specific user
echo "<h3>3. Orders for User ID " . $user_id . ":</h3>";
$user_orders_sql = "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC";
$stmt = $conn->prepare($user_orders_sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result && $result->num_rows > 0) {
    echo "<p>Found " . $result->num_rows . " orders for user " . $user_id . "</p>";
    echo "<table border='1' style='border-collapse: collapse; width: 100%;'>";
    echo "<tr><th>ID</th><th>Total</th><th>Payment</th><th>Status</th><th>Created At</th></tr>";
    while ($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $row['id'] . "</td>";
        echo "<td>৳" . $row['total'] . "</td>";
        echo "<td>" . $row['payment'] . "</td>";
        echo "<td>" . $row['status'] . "</td>";
        echo "<td>" . $row['created_at'] . "</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<p>No orders found for user " . $user_id . "</p>";
}

// Test 4: Test the same query as getmyorders.php
echo "<h3>4. Testing GetMyOrders Query:</h3>";
$getmyorders_sql = "SELECT o.*, od.id AS orderdetail_id, od.product_id, od.price, od.quantity, od.op, od.created_at AS orderdetail_created_at
        FROM orders o
        LEFT JOIN orderdetails od ON o.id = od.order_id
        WHERE o.user_id = ?
        ORDER BY o.created_at DESC";

$stmt = $conn->prepare($getmyorders_sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

echo "<p>Query: " . $getmyorders_sql . "</p>";
echo "<p>User ID: " . $user_id . "</p>";
echo "<p>Rows found: " . $result->num_rows . "</p>";

if ($result && $result->num_rows > 0) {
    echo "<table border='1' style='border-collapse: collapse; width: 100%;'>";
    echo "<tr><th>Order ID</th><th>User ID</th><th>Total</th><th>Status</th><th>Product ID</th><th>Quantity</th><th>Price</th></tr>";
    while ($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $row['id'] . "</td>";
        echo "<td>" . $row['user_id'] . "</td>";
        echo "<td>৳" . $row['total'] . "</td>";
        echo "<td>" . $row['status'] . "</td>";
        echo "<td>" . $row['product_id'] . "</td>";
        echo "<td>" . $row['quantity'] . "</td>";
        echo "<td>৳" . $row['price'] . "</td>";
        echo "</tr>";
    }
    echo "</table>";
}

// Test different user IDs
echo "<h3>5. Test Different User IDs:</h3>";
for ($test_user_id = 1; $test_user_id <= 5; $test_user_id++) {
    $test_sql = "SELECT COUNT(*) as order_count FROM orders WHERE user_id = ?";
    $stmt = $conn->prepare($test_sql);
    $stmt->bind_param("i", $test_user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $row = $result->fetch_assoc();
    echo "<p><a href='?user_id=" . $test_user_id . "'>User " . $test_user_id . ": " . $row['order_count'] . " orders</a></p>";
}

$conn->close();
?>
