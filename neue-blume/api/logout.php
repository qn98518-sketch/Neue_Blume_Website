<?php
require 'config.php';

$_SESSION = [];        // xóa dữ liệu trong phiên
session_destroy();     // hủy phiên

send_json(['ok' => true]);