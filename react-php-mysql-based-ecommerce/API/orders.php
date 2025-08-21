<?php
require "database.php";

// Enable error logging
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Check if the request method is POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {
// Read JSON data from the request body
$json_data = file_get_contents('php://input');
error_log("Orders API - Raw JSON data: " . $json_data);

// Decode JSON data into PHP associative arrays
$order_data = json_decode($json_data, true);
error_log("Orders API - Decoded data: " . print_r($order_data, true));

// Check if JSON decoding was successful
if ($order_data !== null) {
    // Extract data from the decoded JSON
    $cart = $order_data['cart'];
    $formData = $order_data['formData'];
    $grandTotal = $order_data['grandTotal'];
    
    error_log("Orders API - User ID: " . $formData['user_id']);
    error_log("Orders API - Grand Total: " . $grandTotal);
    error_log("Orders API - Cart items: " . count($cart));

    // Insert into orders table
    $user_id = $formData['user_id']; // Assuming user_id is 1 for now
    $discount = 0; // You can retrieve this value from the JSON if available
    $comment = ''; // You can retrieve this value from the JSON if available
    $payment = $formData['paymentMethod'];
    $trxid = $formData['trxid'];
    $status = 'pending'; // Initial status
    $created_at = date('Y-m-d H:i:s'); // Current date and time

    $insert_order_query = "INSERT INTO orders (user_id, total, discount, comment, payment, trxid, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
    $stmt = $conn->prepare($insert_order_query);
    $stmt->bind_param("idssssss", $user_id, $grandTotal, $discount, $comment, $payment, $trxid, $status, $created_at);
    
    if ($stmt->execute()) {
        // Get the order ID of the newly inserted order
        $order_id = $conn->insert_id;
        error_log("Orders API - Order created successfully with ID: " . $order_id);
    } else {
        error_log("Orders API - Failed to create order: " . $stmt->error);
        $response = array('status' => 'error', 'message' => 'Failed to create order');
        echo json_encode($response);
        exit;
    }

    // Insert into orderdetails table
    foreach ($cart as $item) {
        $product_id = $item['id'];
        $price = $item['price'];
        $quantity = $item['quantity'];
        $op = ''; // Assuming all items are added to the order

        $insert_order_detail_query = "INSERT INTO orderdetails (order_id, product_id, price, quantity, op, created_at) VALUES (?, ?, ?, ?, ?, ?)";
        $stmt = $conn->prepare($insert_order_detail_query);
        $stmt->bind_param("iiddss", $order_id, $product_id, $price, $quantity, $op, $created_at);
        $stmt->execute();
    }

    // Close statement
    $stmt->close();

    // Close connection
    $conn->close();
    // Return success response to React
    $response = array('status' => 'success');
    echo json_encode($response);
} else {
    // Return error response to React if JSON decoding failed
    $response = array('status' => 'error', 'message' => 'JSON decoding failed');
    echo json_encode($response);
}

}